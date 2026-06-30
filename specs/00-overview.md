# Spec 00 — Recall: overview

- **Type:** project
- **Status:** draft
- **Last updated:** 2026-06-30
- **Related:** all `specs/0x-*.md`, CLAUDE.md

## 1. Goal

A **100% client-side RAG pipeline you can watch work, layer by layer**, over a fixed corpus
of technical documentation. The centerpiece is an **A/B panel** that runs the same query
through *naive top-k* vs *hybrid + rerank* and shows retrieval quality improve, scored live
against a golden eval set. Opens the RAG black box and shows *why each layer earns its place*.

## 2. Audience & intent

1. **Recruiters / enterprise** — should walk away thinking "this person understands RAG as a
   measurable system with tradeoffs, not a `vectorDB.query()` call."
2. **AI-eng community** — should find it a genuinely useful, inspectable reference for
   in-browser retrieval, worth sharing.

## 3. Scope (v1)

- Fixed, version-pinned corpus (hundreds-to-low-thousands of chunks), prepared at build time.
- Pipeline: chunk → embed (dense) → cosine retrieve → BM25 → RRF fuse → cross-encoder rerank.
- Layer visualizer + A/B (naive vs hybrid+rerank) + live eval scores (recall@k, MRR, citation precision).
- en (default) + es. Dark/editorial UI. WASM-default runtime with a WebGPU toggle.

## 4. Case study — Problem → My role → Tradeoff → Metric

- **Problem:** RAG quality is opaque; people bolt on a vector DB and can't say *why* results
  are good or bad, or what each layer contributes.
- **My role:** designed and built a fully client-side, layer-by-layer retrieval pipeline with
  a live, measured A/B harness — chunking, dense + sparse retrieval, RRF fusion, cross-encoder
  reranking, all on-device via Transformers.js/ONNX.
- **Tradeoff:** on-device constrains model size and corpus scale (small embedder, brute-force
  cosine, no server-grade reranker), traded for zero backend cost, privacy, and transparency.
- **Metric:** recall@k and citation precision, naive vs hybrid+rerank, on a golden set; plus
  cold-start time and total download budget. Target: a clear, measured lift from reranking.

## 5. Acceptance criteria

- [ ] Pipeline runs 100% in-browser; no runtime network calls beyond static assets + model weights.
- [ ] A/B panel shows measured recall@k / MRR / citation precision for at least two configs.
- [ ] Each layer is individually inspectable and toggleable.
- [ ] en/es; responsive sm/md/lg; motion = transform/opacity only; reduced-motion respected.
- [ ] `npm run build` + `npm run typecheck` pass.
- [ ] Demo subdomain + public repo link + 1200×630 OG image present.

## 6. Out of scope (v1)

- In-browser **answer generation** (grounded LLM answer) — stretch goal; v1 may stop at
  ranked, cited passages.
- Multiple/user-uploaded corpora — v1 ships one fixed corpus.
- Persistence/sync beyond optional IndexedDB vector caching.

## 7. Open questions

- **Corpus choice** (see spec 01): Astro + Tailwind docs ("ask the docs that built this
  site")? An AI-engineering paper/blog set? Decide before indexing.
- Do we ship precomputed vectors (faster cold start) or embed the corpus in-browser on first
  load (shows the embedding stage live)? Likely: ship precomputed, but expose a "re-embed
  live" action for the demo.
- v1 stop point: ranked cited passages vs adding a small generative answer.
