import { describe, it, expect } from 'vitest'
import { Bm25Index, tokenize } from './bm25'

describe('tokenize', () => {
  it('lowercases and keeps identifiers with underscores/digits', () => {
    expect(tokenize('Use getLang_v2() now!')).toEqual(['use', 'getlang_v2', 'now'])
  })
})

describe('Bm25Index', () => {
  const docs = [
    { id: 'a', text: 'the quick brown fox jumps over the lazy dog' },
    { id: 'b', text: 'a fast brown dog runs in the park' },
    { id: 'c', text: 'completely unrelated text about astronomy and stars' },
  ]

  it('ranks the doc with more query-term matches first', () => {
    const idx = new Bm25Index(docs)
    const res = idx.search('brown dog', 3)
    expect(res[0]!.id).toBe('b') // has both "brown" and "dog", shorter doc
    expect(res.map((r) => r.id)).toContain('a')
  })

  it('omits docs with zero matches', () => {
    const idx = new Bm25Index(docs)
    const res = idx.search('astronomy', 10)
    expect(res).toHaveLength(1)
    expect(res[0]!.id).toBe('c')
  })

  it('catches an exact identifier a fuzzy match would miss', () => {
    const idx = new Bm25Index([
      { id: 'x', text: 'call the createRouter function to set up routing' },
      { id: 'y', text: 'general notes about navigation and links' },
    ])
    const res = idx.search('createRouter', 2)
    expect(res[0]!.id).toBe('x')
  })

  it('respects topK', () => {
    const idx = new Bm25Index(docs)
    expect(idx.search('the brown dog', 1)).toHaveLength(1)
  })
})
