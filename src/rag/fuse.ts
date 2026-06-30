import type { Scored } from './types'

/**
 * Reciprocal Rank Fusion (spec 03 §3): combine multiple ranked lists into one by
 * summing 1 / (k + rank) across lists. Rank is positional (0-based) within each
 * input list, so the inputs must already be sorted best-first. Robust to the wildly
 * different score scales of dense cosine and BM25 — it only uses ranks, not scores.
 */

export interface RrfOptions {
  /** Rank damping constant. Default 60 (the canonical value). */
  k?: number
}

/**
 * @param lists ranked lists (each best-first) to fuse.
 * @param opts  RRF options.
 * @returns one fused list, highest RRF score first.
 */
export function rrfFuse(lists: Scored[][], opts: RrfOptions = {}): Scored[] {
  const k = opts.k ?? 60
  const fused = new Map<string, number>()
  for (const list of lists) {
    for (let rank = 0; rank < list.length; rank++) {
      const item = list[rank] as Scored
      fused.set(item.id, (fused.get(item.id) ?? 0) + 1 / (k + rank))
    }
  }
  return [...fused.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score)
}
