import { describe, it, expect } from 'vitest'
import { chunkDoc, approxTokens } from './chunk'

describe('approxTokens', () => {
  it('is zero for empty/whitespace', () => {
    expect(approxTokens('')).toBe(0)
    expect(approxTokens('   \n ')).toBe(0)
  })
  it('approximates chars / 4', () => {
    expect(approxTokens('abcd')).toBe(1)
    expect(approxTokens('abcdefgh')).toBe(2)
  })
})

describe('chunkDoc', () => {
  it('keeps small docs as a single chunk with full-span offsets', () => {
    const text = 'A short paragraph.\n\nAnother short one.'
    const chunks = chunkDoc({ id: 'doc1', text }, { maxTokens: 512 })
    expect(chunks).toHaveLength(1)
    const c = chunks[0]!
    expect(c.id).toBe('doc1#0')
    expect(c.docId).toBe('doc1')
    expect(text.slice(c.start, c.end)).toBe(c.text)
  })

  it('splits across paragraphs when over budget', () => {
    const para = 'word '.repeat(40).trim() // ~200 chars ≈ 50 tokens
    const text = `${para}\n\n${para}\n\n${para}`
    const chunks = chunkDoc({ id: 'd', text }, { maxTokens: 60 })
    expect(chunks.length).toBeGreaterThan(1)
    // every chunk stays within (a small tolerance of) budget
    for (const c of chunks) expect(approxTokens(c.text)).toBeLessThanOrEqual(70)
  })

  it('splits a single over-budget paragraph on word boundaries', () => {
    const text = 'alpha '.repeat(100).trim() // one long paragraph, no blank lines
    const chunks = chunkDoc({ id: 'big', text }, { maxTokens: 40 })
    expect(chunks.length).toBeGreaterThan(1)
    for (const c of chunks) expect(approxTokens(c.text)).toBeLessThanOrEqual(48)
  })

  it('produces unique, ordered ids and recoverable offsets', () => {
    const text = `${'x '.repeat(50)}\n\n${'y '.repeat(50)}\n\n${'z '.repeat(50)}`
    const chunks = chunkDoc({ id: 'doc', text }, { maxTokens: 30 })
    const ids = chunks.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const c of chunks) expect(text.slice(c.start, c.end)).toBe(c.text)
  })
})
