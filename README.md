# Recall 🔎

> A **100% client-side RAG pipeline you can watch work**, layer by layer, over a fixed
> corpus of technical docs. No backend, no API keys, nothing leaves your device.
> *Watch retrieval quality improve as you add each layer.*

**Live demo:** https://recall.felipeflorez.dev · **Part of:** [felipeflorez.dev](https://felipeflorez.dev)

## What it is

RAG is usually a black box: `vectorDB.query()` → answer. **Recall opens the box.** Ask a
question and see every stage — chunking, embeddings, dense retrieval, BM25, fusion,
reranking — and a side-by-side panel that shows retrieval quality **improve as you add
layers** (naive top-k → hybrid → hybrid + rerank), scored live against a golden eval set.

An honest, inspectable demo of how a real retrieval system is built and *why each layer
earns its place*.

## How it works

A pipeline, not a single call — all in your browser:

1. **Chunk** — recursive ~512-token splitting (with a late-chunking contrast on long docs).
2. **Embed** — `gte-small` (384-dim, ~30 MB) via **Transformers.js / ONNX**, WASM by default.
3. **Dense retrieve** — brute-force in-memory cosine (sub-100 ms at this scale; no vector DB).
4. **BM25** — in-house sparse retrieval for exact phrases and code identifiers.
5. **Fuse** — Reciprocal Rank Fusion of dense + sparse.
6. **Rerank** — `ms-marco-MiniLM-L-6-v2` cross-encoder (ONNX, int8) over the fused top-k.

100% client-side, ~$0 to run, offline after first load. Total download well under ~60 MB.

## Why WASM, not WebGPU (by default)

For small single-pass embeddings, WASM/CPU is often *faster* than WebGPU — GPU
dispatch/upload/readback overhead exceeds the compute, and int8 SIMD wins on WASM. The
WebGPU toggle is there for the narrative; Recall measures and shows both honestly.

## Eval

A golden set of 30–50 queries with known-relevant chunks, scoring **recall@k**, **MRR**, and
**citation precision** — computed live, in-browser, so the "it got better" claim is measured,
not asserted.

## Stack

React 19 · Vite · TypeScript (strict) · Transformers.js (ONNX) · Tailwind CSS v4 · Zustand
