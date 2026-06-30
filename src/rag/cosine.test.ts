import { describe, it, expect } from 'vitest'
import { CosineIndex, cosineSim, normalize } from './cosine'

describe('cosineSim', () => {
  it('is 1 for identical direction, 0 for orthogonal', () => {
    expect(cosineSim([1, 0], [2, 0])).toBeCloseTo(1)
    expect(cosineSim([1, 0], [0, 1])).toBeCloseTo(0)
  })
  it('is -1 for opposite vectors', () => {
    expect(cosineSim([1, 1], [-1, -1])).toBeCloseTo(-1)
  })
  it('throws on dimension mismatch', () => {
    expect(() => cosineSim([1, 2], [1, 2, 3])).toThrow(/dimension/)
  })
  it('returns 0 against a zero vector', () => {
    expect(cosineSim([0, 0], [1, 1])).toBe(0)
  })
})

describe('normalize', () => {
  it('produces a unit vector', () => {
    const n = normalize([3, 4])
    expect(n[0]).toBeCloseTo(0.6)
    expect(n[1]).toBeCloseTo(0.8)
  })
})

describe('CosineIndex', () => {
  const idx = new CosineIndex([
    { id: 'up', vector: [0, 1] },
    { id: 'right', vector: [1, 0] },
    { id: 'diag', vector: [1, 1] },
  ])

  it('ranks by similarity to the query vector', () => {
    const res = idx.search([0, 1], 3)
    expect(res[0]!.id).toBe('up')
    expect(res[1]!.id).toBe('diag') // 45° beats orthogonal
    expect(res[2]!.id).toBe('right')
  })

  it('respects topK', () => {
    expect(idx.search([1, 0], 1)).toHaveLength(1)
  })
})
