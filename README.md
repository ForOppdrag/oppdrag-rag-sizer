# Oppdrag RAG Sizer

<p align="center"><a href="https://foroppdrag.github.io/oppdrag-rag-sizer/"><img src="https://raw.githubusercontent.com/ForOppdrag/ForOppdrag/main/assets/rag.svg" width="100%" alt="Oppdrag RAG Sizer"></a></p>

<p align="center"><a href="https://foroppdrag.github.io/oppdrag-rag-sizer/"><img src="https://img.shields.io/badge/Launch-RAG_Sizer-C16A3E?style=for-the-badge" alt="Launch RAG Sizer"></a></p>

<p align="center"><a href="SCIENCE.md">Scientific methodology</a> · <a href="LICENSE">License</a> · <a href="https://github.com/ForOppdrag/oppdrag-rag-sizer/actions">CI status</a> · <a href="https://github.com/ForOppdrag">Oppdrag Open Source Lab</a></p>

**Science-informed infrastructure sizing for Retrieval-Augmented Generation.**

[![License](https://img.shields.io/badge/license-Apache--2.0-C16A3E)](LICENSE) [![Version](https://img.shields.io/badge/version-0.1.0-36C5D0)](README.md)

Built by [Oppdrag.tech](https://oppdrag.tech/) — Open Source Lab.

## Overview
Estimate corpus chunk counts, dense and lexical index storage, disk capacity including replicas and backups, search RAM, serial ingestion duration, growth and generation token demand. Compare Flat FP32, HNSWFlat and IVF-PQ scenarios. The browser-only calculator needs no API, registration or external runtime dependencies.

## Quick start
From the repository root, run `python -m http.server 8000` and open http://localhost:8000/. Requires Python only to serve the files locally. Node.js 22+ for tests: `node --test tests/*.test.mjs`.

## Scientific methodology
See [SCIENCE.md](SCIENCE.md) for formulas, references, assumptions and validation protocol. The tool is analytical and has not been validated against production vector databases. Throughput inputs are measurements supplied by the user; no GPU or latency prediction is claimed.

## Architecture
- `index.html`: bilingual responsive interface
- `src/calculator.mjs`: deterministic sizing engine
- `src/ui.mjs`: UI, validation and JSON export
- `src/style.css`: Oppdrag brand palette
- `tests/`: unit tests
- `.github/workflows/test.yml`: CI

## Roadmap
Measured benchmarks, heterogeneous document distributions, vector database adapters, peak build resources, and integration with Oppdrag LLM Calculator.

## Français
Oppdrag RAG Sizer est un outil gratuit de dimensionnement des infrastructures RAG. Il estime les volumes documentaires, les index, la RAM de recherche, le stockage et la charge de génération à partir d'hypothèses explicites. Il ne garantit pas la performance réelle d'une infrastructure. La documentation scientifique détaille le domaine de validité.

## License
Apache-2.0 for source code. Oppdrag trademarks are not granted by the code license.
