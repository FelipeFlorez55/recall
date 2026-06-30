# Spec 06 — Model runtime & download budget

- **Type:** project · **Status:** draft · **Last updated:** 2026-06-30
- **Related:** specs/02-pipeline.md, specs/03-retrieval.md, src/model/

## 1. Goal

Load and run the embedder + reranker 100% in-browser via Transformers.js / ONNX Runtime Web,
with an honest, measured download + cold-start budget.

## 2. Runtime (`src/model/runtime.ts`)

- **WASM/CPU by default.** For small single-pass embedding, WASM is often *faster* than
  WebGPU (GPU dispatch/upload/readback overhead > compute), and int8 SIMD wins on WASM.
- **WebGPU as an opt-in toggle** (`device: 'webgpu'`), surfaced for the narrative. Measure and
  display both; don't assume GPU is faster here.
- Quantization: prefer **q8 (int8)**. EmbeddingGemma **cannot use fp16** (activations) — q8 only.

## 3. Loaders (`src/model/loader.ts`)

- Lazy-load with progress events (download %), surfaced in the UI like Canary's model status.
- Models: `gte-small` (embed, default), `Xenova/ms-marco-MiniLM-L-6-v2` (rerank, int8),
  optional `EmbeddingGemma-300m` (embed, quality mode).
- Keep `@huggingface/transformers` out of Vite pre-bundle (already set in `vite.config.ts`).

## 4. Budget (target, measure for real)

- **Default mode:** ~30 MB embedder + ~25–30 MB reranker ⇒ **total well under ~60 MB**;
  cold-start ~1–2 s on a warm network. Queries effectively instant once weights are in memory.
- **Quality mode (EmbeddingGemma):** pushes download toward ~150–200 MB — gate behind a toggle.
- Offline after first load (weights cached by the browser).

## 5. Acceptance criteria

- [ ] Models load with visible progress; app is usable the moment weights are ready.
- [ ] WASM/WebGPU toggle works and reports per-stage timing for both.
- [ ] Measured download size + cold-start recorded in the case study (real numbers).

## 6. Open questions

- Which long-context embedder (if any) for the late-chunking contrast, within budget.
- Host model weights from HF CDN vs self-host in `public/` for full no-third-party guarantee.
