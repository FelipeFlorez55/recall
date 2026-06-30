import type { Scored } from './types'

/**
 * Brute-force in-memory dense retrieval (spec 02 §4). At hundreds-to-low-thousands
 * of chunks this is sub-100 ms and needs no HNSW or vector DB. Vectors are assumed
 * L2-normalized at build time, so cosine similarity reduces to a dot product; the
 * fallback path normalizes on the fly if they aren't.
 */

/** L2-normalize a vector (returns a new array). */
export function normalize(v: readonly number[]): number[] {
  let sum = 0
  for (const x of v) sum += x * x
  const norm = Math.sqrt(sum)
  if (norm === 0) return v.slice()
  return v.map((x) => x / norm)
}

/** Cosine similarity of two equal-length vectors. */
export function cosineSim(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length) {
    throw new Error(`cosineSim: dimension mismatch (${a.length} vs ${b.length})`)
  }
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i++) {
    const ai = a[i] as number
    const bi = b[i] as number
    dot += ai * bi
    na += ai * ai
    nb += bi * bi
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb)
  return denom === 0 ? 0 : dot / denom
}

export class CosineIndex {
  private readonly ids: string[] = []
  private readonly vectors: number[][] = []

  /** @param entries normalized embedding per chunk id. */
  constructor(entries: { id: string; vector: number[] }[]) {
    for (const e of entries) {
      this.ids.push(e.id)
      this.vectors.push(e.vector)
    }
  }

  /** Return the top-k most similar chunk ids to `queryVector`, highest first. */
  search(queryVector: readonly number[], topK: number): Scored[] {
    const results: Scored[] = []
    for (let i = 0; i < this.vectors.length; i++) {
      const vec = this.vectors[i] as number[]
      results.push({ id: this.ids[i] as string, score: cosineSim(queryVector, vec) })
    }
    results.sort((a, b) => b.score - a.score)
    return results.slice(0, topK)
  }
}
