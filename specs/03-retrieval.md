# Spec 03 — BM25, fusion & reranking

- **Type:** project · **Status:** draft · **Last updated:** 2026-06-30
- **Related:** specs/02-pipeline.md, specs/04-eval.md, src/rag/

## 1. Goal

The hybrid + rerank half of the pipeline — the part that makes the A/B panel move. Dense
retrieval alone misses exact phrases, code identifiers, and domain keywords; sparse + fusion +
a cross-encoder fix that.

## 2. BM25 (`src/rag/bm25.ts`)

- **Implemented in-house** (no verified small JS lib at research time; keeps it transparent).
- Standard Okapi BM25 (tunable k1, b) over the same chunks. Tokenize/lowercase/strip; keep
  code identifiers intact (they're the point).
- Returns top-k with scores.

## 3. Fusion (`src/rag/fuse.ts`)

- **Reciprocal Rank Fusion (RRF)** of the dense + sparse ranked lists:
  `score(d) = Σ 1 / (k + rank_i(d))`, default `k = 60`.
- Pure function; unit-tested on hand-checked rankings.

## 4. Rerank (`src/rag/rerank.ts` + `src/model/`)

- Cross-encoder **`Xenova/ms-marco-MiniLM-L-6-v2`** (ONNX, **int8**, ~25–30 MB) over the fused
  **top ~50** candidates. int8 scores track fp32 closely.
- `AutoModelForSequenceClassification` scoring query/doc pairs via the tokenizer `text_pair`.
- Returns reordered list with rerank scores.

## 5. Pipeline orchestration (`src/rag/pipeline.ts`)

- Compose stages into named configs the A/B panel selects:
  - **naive**: dense top-k only.
  - **hybrid**: dense + BM25 → RRF.
  - **hybrid+rerank**: hybrid → cross-encoder rerank.
- Each run emits per-stage timing + the candidate lists, for the visualizer.

## 6. Acceptance criteria

- [ ] BM25 returns correct scores on a fixture (hand-verified) and catches an exact-identifier
      query that dense retrieval misses.
- [ ] RRF fusion is a pure, tested function.
- [ ] Reranker runs in-browser (int8) within the download budget (spec 06).
- [ ] The three configs are selectable and produce visibly different rankings on demo queries.

## 7. Open questions

- Rerank candidate depth (top-50 vs top-100) — pick by measured latency on target devices.
- Whether to expose RRF `k` and BM25 `k1/b` as live sliders (great demo, more surface area).
