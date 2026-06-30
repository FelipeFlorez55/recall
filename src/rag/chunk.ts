import type { Chunk } from './types'

/**
 * Recursive-ish fixed-size chunking (spec 02 §2).
 *
 * Packs whole paragraphs greedily up to a token budget; a paragraph that alone
 * exceeds the budget is split on word boundaries. Char offsets into the source
 * are preserved so the UI can highlight the exact span. Token counts are
 * approximated as `chars / 4` — a standard, honest heuristic, not a real
 * tokenizer (we don't ship one just for sizing).
 */

export interface ChunkOptions {
  /** Approximate token budget per chunk. Default 512 (spec 02). */
  maxTokens?: number
}

/** Approximate token count for a string (chars / 4, rounded up). */
export function approxTokens(text: string): number {
  const trimmed = text.trim()
  return trimmed.length === 0 ? 0 : Math.ceil(trimmed.length / 4)
}

interface Span {
  start: number
  end: number
}

/** Paragraph spans (offsets into `text`), split on blank lines. */
function paragraphSpans(text: string): Span[] {
  const spans: Span[] = []
  const re = /\n[ \t]*\n/g
  let cursor = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    if (m.index > cursor) spans.push({ start: cursor, end: m.index })
    cursor = m.index + m[0].length
  }
  if (cursor < text.length) spans.push({ start: cursor, end: text.length })
  return spans.filter((s) => text.slice(s.start, s.end).trim().length > 0)
}

/** Word spans within [start, end) of `text`. */
function wordSpans(text: string, start: number, end: number): Span[] {
  const slice = text.slice(start, end)
  const spans: Span[] = []
  const re = /\S+/g
  let m: RegExpExecArray | null
  while ((m = re.exec(slice)) !== null) {
    spans.push({ start: start + m.index, end: start + m.index + m[0].length })
  }
  return spans
}

/** Split a single over-budget paragraph into word-window spans within budget. */
function splitParagraph(text: string, para: Span, maxTokens: number): Span[] {
  const words = wordSpans(text, para.start, para.end)
  const out: Span[] = []
  let winStart: number | null = null
  let winEnd = para.start
  for (const w of words) {
    const tentativeEnd = w.end
    const candidate = winStart === null ? w.start : winStart
    if (winStart !== null && approxTokens(text.slice(candidate, tentativeEnd)) > maxTokens) {
      out.push({ start: winStart, end: winEnd })
      winStart = w.start
    } else if (winStart === null) {
      winStart = w.start
    }
    winEnd = w.end
  }
  if (winStart !== null) out.push({ start: winStart, end: winEnd })
  return out
}

/**
 * Chunk a single document into ordered, offset-tracked chunks.
 *
 * @param doc  `{ id, text }` of the source document.
 * @param opts chunking options.
 */
export function chunkDoc(
  doc: { id: string; text: string },
  opts: ChunkOptions = {},
): Chunk[] {
  const maxTokens = opts.maxTokens ?? 512
  const paras = paragraphSpans(doc.text)

  // Expand any over-budget paragraph into smaller word-window spans first.
  const units: Span[] = []
  for (const p of paras) {
    if (approxTokens(doc.text.slice(p.start, p.end)) > maxTokens) {
      units.push(...splitParagraph(doc.text, p, maxTokens))
    } else {
      units.push(p)
    }
  }

  // Greedily pack units up to the budget, keeping source order and offsets.
  const chunks: Chunk[] = []
  let bufStart: number | null = null
  let bufEnd = 0
  const flush = () => {
    if (bufStart === null) return
    const start = bufStart
    const end = bufEnd
    chunks.push({
      id: `${doc.id}#${chunks.length}`,
      docId: doc.id,
      text: doc.text.slice(start, end),
      start,
      end,
    })
    bufStart = null
  }

  for (const u of units) {
    if (bufStart === null) {
      bufStart = u.start
      bufEnd = u.end
      continue
    }
    if (approxTokens(doc.text.slice(bufStart, u.end)) > maxTokens) {
      flush()
      bufStart = u.start
      bufEnd = u.end
    } else {
      bufEnd = u.end
    }
  }
  flush()
  return chunks
}
