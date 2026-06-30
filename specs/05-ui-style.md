# Spec 05 — UI, style & motion

- **Type:** project · **Status:** draft · **Last updated:** 2026-06-30
- **Related:** src/components/, src/index.css

## 1. Goal

A dark, editorial UI that makes the pipeline *legible* — the layers and the A/B lift are the
hero, not chrome. Matches felipeflorez.dev and Canary.

## 2. Layout

```
┌──────────────────────────────────────────────┐
│  Recall — watch RAG retrieve, layer by layer   │  header + lang/runtime toggles
├──────────────────────────────────────────────┤
│  [ query box ............................ ▶ ]  │
├──────────────────────────────────────────────┤
│  PIPELINE (stepper):                            │
│  chunk → embed → cosine → bm25 → fuse → rerank  │  per-stage status + timing
│  (click a stage to inspect its candidates)      │
├───────────────────────────┬────────────────────┤
│  A / B  RESULTS            │  EVAL              │
│  naive top-k | hybrid+rerank│  recall@k · MRR    │
│  ranked, cited passages    │  citation precision│
│  with matched-span highlight│  (per-query drill) │
└───────────────────────────┴────────────────────┘
```

- Mobile: single column, A/B stacks, pipeline stepper scrolls horizontally.

## 3. Style tokens

- Defined in `src/index.css @theme`. Use semantic utilities only (`bg-bg`, `bg-surface`,
  `text-ink`, `text-muted`, `border-border`, `text-accent`, `text-hit`, `text-miss`).
- Accent = retrieval cyan. `hit` (green) / `miss` (red) for relevance in eval/highlights.
- Display serif for headings; mono for chunks/scores/identifiers.

## 4. Motion (hard rule)

- **`transform` + `opacity` only.** Score meters animate via `transform: scaleX`
  (`.meter-fill`), never `width`. Stage transitions fade/slide via transform.
- Honor `prefers-reduced-motion` (handled in `index.css`).

## 5. Acceptance criteria

- [ ] Pipeline stages and the A/B lift are immediately legible to a first-time visitor.
- [ ] Matched spans highlighted in cited passages.
- [ ] Responsive sm/md/lg; reduced-motion respected; only transform/opacity animated.

## 6. Open questions

- How much live control to expose (k sliders, BM25 params) vs keeping it clean.
