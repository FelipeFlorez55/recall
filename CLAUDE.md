# CLAUDE.md

> `CLAUDE.md` is a symlink to this file (`AGENTS.md`) — one source of truth for any
> agent. Guidance for Claude Code (and any agent) working in this repo. This is a
> **public** repository — write everything here as if the world will read it (it will).

## Purpose & positioning

**Recall** is a weekend project for [felipeflorez.dev](https://felipeflorez.dev): a
**100% client-side RAG pipeline you can watch work, layer by layer**, over a fixed corpus
of technical documentation. No backend, no API keys, nothing leaves your device.

The hook: RAG is usually a black box (`vectorDB.query()` → answer). Recall opens the box.
You type a question and **see every stage** — chunking, embeddings, dense retrieval, BM25,
fusion, reranking — and a side-by-side panel that shows retrieval quality **improve as you
add layers** (naive top-k → hybrid → hybrid + rerank), scored live against a golden eval
set. It's an honest, inspectable demo of how a real retrieval system is built and *why each
layer earns its place*.

- **What it proves:** that I understand RAG as a *system* with measurable tradeoffs — not a
  one-liner. Fills the `rag` capability slot in the portfolio.
- **Two audiences:** (1) recruiters/enterprise clients, (2) the AI-engineering community.
- Ships with a **live demo on `recall.felipeflorez.dev`**, this **public repo**, a short
  **case study** on the main site, and a **1200×630 OG image**.

## Stack (locked decisions — do not relitigate)

- **Vite + React 19 + TypeScript (strict)**.
- **Tailwind CSS v4** via `@tailwindcss/vite` (no `tailwind.config.js`; tokens live in
  `src/index.css` under `@theme`).
- **Transformers.js (`@huggingface/transformers`) + ONNX Runtime Web** for all ML —
  embeddings and reranking — running **100% in the browser**. WASM/CPU by default,
  WebGPU as an opt-in toggle (see the runtime note below).
- **Zustand** for state.
- **BM25 implemented in-house** (no verified small JS lib at research time) — keeps the
  sparse layer transparent and dependency-free.
- **Vitest** for unit tests (pipeline math, fusion, metrics); **Playwright** optional for
  e2e later.
- Aesthetic: **dark precision / editorial** — generous whitespace, restrained motion,
  strong typographic hierarchy. Matches the parent site and Canary.
- Hosting: **AWS S3 (private) + CloudFront (OAC)**, deploy via **GitHub Actions + OIDC**.
  No long-lived AWS keys anywhere. (`scripts/deploy.sh` is gitignored — it carries infra
  identifiers we don't publish.)

## Commands

| Command            | Action                                         |
| :----------------- | :--------------------------------------------- |
| `npm run dev`      | Vite dev server                                |
| `npm run build`    | Type-check (`tsc -b`) + build to `./dist/`     |
| `npm run preview`  | Serve the production build locally             |
| `npm run test`     | Vitest (run once)                              |
| `npm run typecheck`| `tsc -b --noEmit` (lint gate before push)      |

## Folder structure

```
.
├── specs/              # Spec-Driven Development: write the spec before the code.
├── public/             # Static assets (favicon, og.png, precomputed corpus vectors).
├── scripts/            # Build-time corpus prep (chunk + embed → JSON). deploy.sh is gitignored.
└── src/
    ├── rag/            # The pipeline. chunk · embed · index (cosine) · bm25 · fuse (RRF) · rerank · pipeline · types
    ├── model/          # Transformers.js loaders (embedder, reranker) + runtime (WASM/WebGPU) + progress.
    ├── corpus/         # The fixed technical-docs corpus + precomputed chunks/vectors loader.
    ├── eval/           # Golden query set + metrics (recall@k, MRR, citation precision).
    ├── components/     # UI: pipeline visualizer, query box, results, A/B toggle, eval panel.
    ├── store/          # Zustand store.
    └── i18n/           # en (default) + es dictionaries + useT().
```

## The RAG pipeline (the heart of the project)

Stages, each independently inspectable and individually toggleable in the UI:

1. **Chunk** — split docs. Default **recursive/fixed ~512 tokens**; offer **late chunking**
   on a long-doc subset as a contrast (needs a long-context embedding model). Visualize
   chunk boundaries.
2. **Embed (dense)** — `feature-extraction` via Transformers.js. Default **`gte-small`**
   (384-dim, ~30 MB). Optional **EmbeddingGemma-300m** "quality mode" (768-dim, MRL→256/128,
   <200 MB; **q8 on WASM — its activations don't support fp16**).
3. **Dense retrieve** — **brute-force in-memory cosine** over a typed-array matrix. At
   hundreds-to-low-thousands of chunks this is sub-100 ms; **no HNSW/vector DB needed**.
   (Optionally cache vectors in IndexedDB for instant reloads.)
4. **Sparse retrieve (BM25)** — in-house BM25 over the same chunks; catches exact phrases,
   code identifiers, domain keywords that dense retrieval misses.
5. **Fuse** — **Reciprocal Rank Fusion (RRF)** of the dense + sparse top-k lists.
6. **Rerank** — cross-encoder **`Xenova/ms-marco-MiniLM-L-6-v2`** (ONNX, int8, ~25–30 MB)
   over the fused top ~50. int8 scores track fp32 closely.
7. **Answer (optional, later)** — grounded answer with citations. v1 may stop at ranked,
   cited passages; an in-browser generative model is a stretch goal, not a v1 requirement.

The **A/B panel** is the centerpiece: run the same query through *naive top-k* vs
*hybrid + rerank* and show the retrieval-quality delta, scored against the golden set.

### Runtime note (WASM vs WebGPU)

Default to **WASM/CPU**. For small single-pass embedding (the RAG case), WASM is often
*faster* than WebGPU (GPU dispatch/upload/readback overhead exceeds the compute), and int8
SIMD wins on WASM. WebGPU's "100× faster" headline is for large/generative models. Expose a
WebGPU toggle for the narrative, but don't assume it's faster — measure and show both.

## Corpus

A **fixed, version-pinned corpus of technical documentation**, prepared at build time
(`scripts/`) into chunks + precomputed embeddings shipped as static JSON so the demo has no
network dependency beyond model weights. Keep it in the **hundreds-to-low-thousands of
chunks** range. Attribute the source and respect its license. (Exact corpus = open
question; see `specs/`.)

## Eval

A small **golden set of 30–50 realistic queries** with known-relevant chunks. Report
**recall@k**, **MRR**, and **citation/grounding precision**, computed live in-browser so the
A/B panel is honest, not hand-waved. Use a **BeIR-style nDCG@10** template for the chunking
comparison. If a number isn't measured yet, say what would be measured.

## Code conventions

- **TypeScript strict** everywhere; no `any` without a written reason.
- Design tokens come from `@theme` in `src/index.css` — use semantic utilities
  (`bg-bg`, `text-ink`, `text-muted`, `border-border`, `text-accent`). Don't hardcode
  hex/oklch in components.
- Components are presentational; pipeline logic lives in `src/rag/` and is unit-tested.
- Keep each pipeline stage a pure, testable function with typed inputs/outputs.

## Internationalization (i18n)

- **English is the default**; **Spanish** available via a toggle. Strings live in
  `src/i18n/dictionaries.ts` (keep `en`/`es` in sync; `en` is the fallback). No em dashes in
  user-facing copy.

## Motion (hard rule)

**Animate only `transform` and `opacity`.** No layout-thrashing animations (`width`,
`height`, `top`, `margin`). Honor `prefers-reduced-motion`. Motion should feel precise, not
busy — meters/bars animate via `transform: scaleX`, not `width`.

## Commit conventions

[Conventional Commits](https://www.conventionalcommits.org/). One logical change per commit.
`feat:` / `fix:` / `chore:` / `docs:` / `refactor:` / `perf:` / `test:` / `ci:`.
Example: `feat(rag): add RRF fusion of dense + BM25 per specs/03-retrieval.md`.

End commit messages with:
`Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>`

## Hard rules (non-negotiable)

1. **Never commit secrets.** No `.env`, keys, tokens, or AWS credentials in the repo or git
   history. `.gitignore` covers `.env*`, `*.pem`, `*.key`. Credentials only via GitHub
   Actions OIDC.
2. **100% client-side.** No backend, no API calls at runtime. Everything (models, corpus,
   eval) runs on-device. This is the whole point.
3. **Animate only `transform` and `opacity`.** Honor `prefers-reduced-motion`.
4. **Be technically honest.** Show real measured numbers; flag uncertainty; don't oversell.
   The demo's credibility is the product.
5. **Build must be green before push.** `npm run build` and `npm run typecheck` pass.

## Spec-Driven Development workflow

1. Write/append the spec in `specs/` (one numbered file per concern, like Canary).
2. Get sign-off on the spec.
3. Implement against the spec; reference it in the commit.
