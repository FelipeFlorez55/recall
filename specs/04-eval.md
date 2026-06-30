# Spec 04 — Golden eval set & metrics

- **Type:** project · **Status:** draft · **Last updated:** 2026-06-30
- **Related:** specs/03-retrieval.md, src/eval/

## 1. Goal

Make the "it got better" claim **measured, not asserted**. A golden query set + metrics
computed live in-browser, powering the A/B panel.

## 2. Golden set (`src/eval/golden.ts`)

- **30–50 realistic queries** over the chosen corpus, each annotated with **known-relevant
  chunk id(s)**. Include: straightforward lookups, exact-identifier/code queries (where BM25
  should win), and multi-chunk synthesis questions.
- Authored by hand against the pinned corpus; record the rationale per query where useful.

## 3. Metrics (`src/eval/metrics.ts`)

- **recall@k** — fraction of relevant chunks retrieved in top-k.
- **MRR** — mean reciprocal rank of the first relevant chunk.
- **citation precision** — of the chunks shown/cited, fraction actually relevant.
- (Chunking comparison) **nDCG@10** — BeIR-style template for fixed vs late chunking.
- All pure functions, unit-tested on tiny hand-checked fixtures.

## 4. A/B harness (`src/eval/harness.ts`)

- Run the full golden set through each config (naive / hybrid / hybrid+rerank), aggregate the
  metrics, and feed the side-by-side panel.
- Show per-query drill-down so a skeptic can see *which* queries reranking fixed.
- Expected shape (from research, contextual+BM25+rerank): retrieval failures drop in steps —
  use as the narrative, but report **our own measured numbers**, not borrowed ones.

## 5. Acceptance criteria

- [ ] Metrics match hand-computed values on fixtures.
- [ ] A/B panel shows recall@k / MRR / citation precision for ≥2 configs from real runs.
- [ ] Per-query drill-down available.
- [ ] No metric is shown that wasn't actually computed in-browser.

## 6. Open questions

- Final k values reported (e.g. recall@3, @5, @10).
- Whether to let users add their own query and (lightly) judge relevance interactively.
