/**
 * Retrieval metrics (spec 04 §3), computed live in-browser so the A/B panel is
 * measured, not asserted. All pure functions over a ranked list of retrieved chunk
 * ids and the set of known-relevant ids for a query.
 */

/** Fraction of relevant chunks that appear in the top-k. */
export function recallAtK(retrieved: string[], relevant: Set<string>, k: number): number {
  if (relevant.size === 0) return 0
  const topK = retrieved.slice(0, k)
  let hits = 0
  for (const id of topK) if (relevant.has(id)) hits++
  return hits / relevant.size
}

/** Fraction of the top-k that are relevant (a.k.a. citation precision when k = shown). */
export function precisionAtK(retrieved: string[], relevant: Set<string>, k: number): number {
  if (k <= 0) return 0
  const topK = retrieved.slice(0, k)
  if (topK.length === 0) return 0
  let hits = 0
  for (const id of topK) if (relevant.has(id)) hits++
  return hits / topK.length
}

/** Mean reciprocal rank: 1 / rank of the first relevant chunk (0 if none). */
export function reciprocalRank(retrieved: string[], relevant: Set<string>): number {
  for (let i = 0; i < retrieved.length; i++) {
    if (relevant.has(retrieved[i] as string)) return 1 / (i + 1)
  }
  return 0
}

/** Mean of per-query reciprocal ranks. */
export function mrr(perQuery: { retrieved: string[]; relevant: Set<string> }[]): number {
  if (perQuery.length === 0) return 0
  let sum = 0
  for (const q of perQuery) sum += reciprocalRank(q.retrieved, q.relevant)
  return sum / perQuery.length
}

/**
 * nDCG@k with graded relevance (spec 04 §3, BeIR-style template). `grades` maps a
 * chunk id to its relevance grade (absent = 0). Uses the 2^rel - 1 gain formulation.
 */
export function ndcgAtK(retrieved: string[], grades: Map<string, number>, k: number): number {
  const dcg = (gains: number[]): number => {
    let sum = 0
    for (let i = 0; i < gains.length; i++) sum += (gains[i] as number) / Math.log2(i + 2)
    return sum
  }
  const gain = (rel: number): number => 2 ** rel - 1

  const actual = retrieved.slice(0, k).map((id) => gain(grades.get(id) ?? 0))
  const ideal = [...grades.values()]
    .map(gain)
    .sort((a, b) => b - a)
    .slice(0, k)

  const idcg = dcg(ideal)
  return idcg === 0 ? 0 : dcg(actual) / idcg
}
