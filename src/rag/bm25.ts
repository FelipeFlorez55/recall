import type { Scored } from './types'

/**
 * In-house Okapi BM25 sparse retrieval (spec 03 §2). Implemented here rather than
 * pulled from a dependency so the sparse layer stays transparent — and because no
 * small JS BM25 had a verified benchmark at research time. Catches exact phrases
 * and code identifiers that dense retrieval misses.
 */

export interface Bm25Options {
  /** Term-frequency saturation. Default 1.5. */
  k1?: number
  /** Length normalization. Default 0.75. */
  b?: number
}

/** Tokenize for BM25: lowercase alphanumerics + underscore, keeping identifiers intact. */
export function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9_]+/g) ?? []
}

interface Doc {
  id: string
  length: number
  /** term -> frequency within this doc. */
  tf: Map<string, number>
}

export class Bm25Index {
  private readonly k1: number
  private readonly b: number
  private readonly docs: Doc[] = []
  /** term -> number of docs containing it. */
  private readonly df = new Map<string, number>()
  private avgdl = 0

  constructor(docs: { id: string; text: string }[], opts: Bm25Options = {}) {
    this.k1 = opts.k1 ?? 1.5
    this.b = opts.b ?? 0.75

    let totalLen = 0
    for (const d of docs) {
      const tokens = tokenize(d.text)
      const tf = new Map<string, number>()
      for (const tok of tokens) tf.set(tok, (tf.get(tok) ?? 0) + 1)
      for (const term of tf.keys()) this.df.set(term, (this.df.get(term) ?? 0) + 1)
      this.docs.push({ id: d.id, length: tokens.length, tf })
      totalLen += tokens.length
    }
    this.avgdl = docs.length > 0 ? totalLen / docs.length : 0
  }

  /** Smoothed IDF (BM25 probabilistic form, floored at 0). */
  private idf(term: string): number {
    const n = this.docs.length
    const df = this.df.get(term) ?? 0
    return Math.max(0, Math.log(1 + (n - df + 0.5) / (df + 0.5)))
  }

  /** Score every doc against the query; return the top-k, highest first. */
  search(query: string, topK: number): Scored[] {
    const terms = tokenize(query)
    const results: Scored[] = []
    for (const doc of this.docs) {
      let score = 0
      for (const term of terms) {
        const f = doc.tf.get(term)
        if (!f) continue
        const idf = this.idf(term)
        const denom = f + this.k1 * (1 - this.b + (this.b * doc.length) / this.avgdl)
        score += idf * ((f * (this.k1 + 1)) / denom)
      }
      if (score > 0) results.push({ id: doc.id, score })
    }
    results.sort((a, b) => b.score - a.score)
    return results.slice(0, topK)
  }
}
