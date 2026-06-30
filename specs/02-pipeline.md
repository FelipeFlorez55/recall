# Spec 02 — Chunking, embeddings & dense retrieval

- **Type:** project · **Status:** draft · **Last updated:** 2026-06-30
- **Related:** specs/03-retrieval.md, specs/06-model-runtime.md, src/rag/

## 1. Goal

The dense half of the pipeline: split docs into chunks, embed them, and retrieve by cosine
similarity — each stage a pure, typed, unit-tested function in `src/rag/`.

## 2. Chunking (`src/rag/chunk.ts`)

- **Default:** recursive / fixed **~512 tokens** with sensible boundaries (headings,
  paragraphs). Research: recursive-512 was a strong baseline; overlap showed little measurable
  benefit — start with **no/low overlap**, make it a tunable.
- **Contrast (toggle):** **late chunking** on a long-doc subset — encode the whole doc with a
  long-context model, then mean-pool per-chunk spans so each chunk carries doc context.
  Present as a *tradeoff*, not a free win (gains are real but modest/inconsistent: large on
  long docs, ~zero on short).
- Visualize chunk boundaries over the source text.

## 3. Embeddings (`src/rag/embed.ts` + `src/model/`)

- **Default model:** `gte-small` (384-dim, ~30 MB, ~20–30 ms/query, 512-token max).
- **Quality mode (toggle):** `EmbeddingGemma-300m` (768-dim, MRL→256/128, <200 MB). Note:
  **activations don't support fp16 → use q8 on WASM** (no WebGPU fp16 path).
- `feature-extraction` pipeline via Transformers.js; mean-pool + L2-normalize.
- Embeddings stored as a typed-array matrix (Float32 in memory; int8 on disk if precomputed).

## 4. Dense retrieve (`src/rag/index.ts`)

- **Brute-force in-memory cosine** over the matrix. At this corpus scale it's sub-100 ms and
  needs no HNSW/vector DB. Return top-k with scores.
- Optional: cache vectors in **IndexedDB** for instant reloads (don't re-download/re-embed).

## 5. Acceptance criteria

- [ ] Each stage is a pure function with typed I/O and unit tests (`*.test.ts`).
- [ ] Cosine top-k returns correct, score-ordered results on a fixture corpus.
- [ ] Embedding model swap (gte-small ↔ EmbeddingGemma) is config, not code surgery.
- [ ] Chunk boundaries are inspectable in the UI.

## 6. Open questions

- Late chunking needs a long-context embedder; which one runs acceptably in-browser?
- Overlap default (0 vs small) — settle with a quick measurement on the chosen corpus.
