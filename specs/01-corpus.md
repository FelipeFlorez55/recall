# Spec 01 — Corpus

- **Type:** project · **Status:** draft · **Last updated:** 2026-06-30
- **Related:** specs/02-pipeline.md, scripts/

## 1. Goal

A **fixed, version-pinned corpus of technical documentation**, prepared at build time into
chunks (+ optionally precomputed embeddings) shipped as static JSON, so the demo has no
network dependency beyond model weights.

## 2. Constraints

- **Size:** hundreds-to-low-thousands of chunks (keeps brute-force cosine sub-100 ms and
  total download small).
- **License:** must permit redistribution of indexed text; attribute the source.
- **Quality:** real technical prose with verifiable answers, so the golden eval set (spec 04)
  has unambiguous relevant chunks and citation precision is meaningful.

## 3. Candidate corpora (decide one)

1. **Astro + Tailwind CSS docs** — narrative hook: "ask the docs that built this site."
   MIT-licensed docs, clean markdown, code-heavy (good for the BM25-catches-identifiers story).
2. **A curated AI-engineering set** — a handful of canonical posts/papers (RAG, evals,
   reranking). On-brand for the audience; watch licensing.
3. **A single long technical handbook** — best for the late-chunking contrast (long docs).

**Leaning:** option 1 (Astro/Tailwind docs) for the meta-narrative + clean license + code
identifiers that make hybrid search shine. Confirm before indexing.

## 4. Build-time prep (`scripts/`)

- Fetch/pin the source at a specific version/commit (record it).
- Chunk per spec 02; emit `corpus.json` (chunk text + metadata: docId, heading path, source
  URL, char/token offsets for highlighting).
- Optionally precompute embeddings → `vectors.bin`/`vectors.json` (int8-quantized to cut
  payload ~75%; see research). Record model + dim used.
- Output goes to `public/` (served as-is, browser-cached).

## 5. Acceptance criteria

- [ ] Corpus source + version pinned and attributed in the repo.
- [ ] `corpus.json` carries enough metadata to render citations + highlight matched spans.
- [ ] Total corpus payload (text + optional vectors) documented in the case study.

## 6. Open questions

- Final corpus choice (§3).
- Ship precomputed vectors vs embed live on first load (cross-ref spec 00 §7).
