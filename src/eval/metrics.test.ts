import { describe, it, expect } from 'vitest'
import { recallAtK, precisionAtK, reciprocalRank, mrr, ndcgAtK } from './metrics'

const retrieved = ['a', 'b', 'c', 'd', 'e']

describe('recallAtK', () => {
  it('is the fraction of relevant chunks found in top-k', () => {
    const relevant = new Set(['a', 'd', 'z']) // z never retrieved
    expect(recallAtK(retrieved, relevant, 3)).toBeCloseTo(1 / 3) // only "a" in top-3
    expect(recallAtK(retrieved, relevant, 5)).toBeCloseTo(2 / 3) // "a" and "d"
  })
  it('is 0 when there are no relevant chunks', () => {
    expect(recallAtK(retrieved, new Set(), 5)).toBe(0)
  })
})

describe('precisionAtK', () => {
  it('is the fraction of top-k that are relevant', () => {
    const relevant = new Set(['a', 'b'])
    expect(precisionAtK(retrieved, relevant, 2)).toBeCloseTo(1)
    expect(precisionAtK(retrieved, relevant, 4)).toBeCloseTo(0.5)
  })
})

describe('reciprocalRank / mrr', () => {
  it('is 1/rank of the first relevant hit', () => {
    expect(reciprocalRank(retrieved, new Set(['c']))).toBeCloseTo(1 / 3)
    expect(reciprocalRank(retrieved, new Set(['z']))).toBe(0)
  })
  it('averages reciprocal ranks across queries', () => {
    const got = mrr([
      { retrieved, relevant: new Set(['a']) }, // 1
      { retrieved, relevant: new Set(['c']) }, // 1/3
    ])
    expect(got).toBeCloseTo((1 + 1 / 3) / 2)
  })
})

describe('ndcgAtK', () => {
  it('is 1 when the ranking is already ideal', () => {
    const grades = new Map([
      ['a', 3],
      ['b', 2],
      ['c', 1],
    ])
    expect(ndcgAtK(['a', 'b', 'c'], grades, 3)).toBeCloseTo(1)
  })
  it('drops when a low-grade item is ranked above a high-grade one', () => {
    const grades = new Map([
      ['a', 3],
      ['b', 2],
      ['c', 1],
    ])
    const swapped = ndcgAtK(['c', 'b', 'a'], grades, 3)
    expect(swapped).toBeGreaterThan(0)
    expect(swapped).toBeLessThan(1)
  })
  it('is 0 when nothing is graded', () => {
    expect(ndcgAtK(['a', 'b'], new Map(), 5)).toBe(0)
  })
})
