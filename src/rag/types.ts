/** A unit of source text retrieved and cited. */
export interface Chunk {
  /** Stable id, unique across the corpus (e.g. `${docId}#${ordinal}`). */
  id: string
  /** Source document id. */
  docId: string
  /** The chunk text. */
  text: string
  /** Heading trail for citation context, e.g. ["Guides", "Routing"]. */
  headingPath?: string[]
  /** Char offset of the chunk start in the source doc (for highlighting). */
  start: number
  /** Char offset of the chunk end (exclusive) in the source doc. */
  end: number
}

/** An id with a relevance/similarity score. The ranked-list lingua franca. */
export interface Scored {
  id: string
  score: number
}

/** A chunk paired with the score that surfaced it. */
export type ScoredChunk = Chunk & { score: number }

/** Named pipeline configurations the A/B panel selects between (spec 03). */
export type PipelineConfig = 'naive' | 'hybrid' | 'hybrid+rerank'
