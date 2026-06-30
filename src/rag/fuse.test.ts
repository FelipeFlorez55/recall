import { describe, it, expect } from 'vitest'
import { rrfFuse } from './fuse'

describe('rrfFuse', () => {
  it('rewards items ranked high across multiple lists', () => {
    const dense = [
      { id: 'a', score: 0.9 },
      { id: 'b', score: 0.8 },
      { id: 'c', score: 0.1 },
    ]
    const sparse = [
      { id: 'b', score: 12 },
      { id: 'a', score: 7 },
      { id: 'd', score: 3 },
    ]
    const fused = rrfFuse([dense, sparse], { k: 60 })
    // a (ranks 0,1) and b (ranks 1,0) bubble to the top over c/d (single-list)
    expect(fused.slice(0, 2).map((r) => r.id).sort()).toEqual(['a', 'b'])
  })

  it('uses ranks not scores, so scale differences do not matter', () => {
    const big = [
      { id: 'x', score: 1000 },
      { id: 'y', score: 999 },
    ]
    const small = [
      { id: 'y', score: 0.002 },
      { id: 'x', score: 0.001 },
    ]
    const fused = rrfFuse([big, small])
    // x: 1/60 + 1/61, y: 1/61 + 1/60 — tie; both present, x listed first on insertion order
    expect(fused.map((r) => r.id).sort()).toEqual(['x', 'y'])
    expect(fused[0]!.score).toBeCloseTo(fused[1]!.score)
  })

  it('deduplicates ids across lists', () => {
    const fused = rrfFuse([
      [{ id: 'a', score: 1 }],
      [{ id: 'a', score: 1 }],
    ])
    expect(fused).toHaveLength(1)
    expect(fused[0]!.score).toBeCloseTo(2 / 60)
  })
})
