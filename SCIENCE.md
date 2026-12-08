# Scientific methodology / Méthodologie scientifique

Version 0.1.0 — analytical scenario model, not an experimentally calibrated predictor.

## Corpus and chunking
For D equally sized, nonempty documents of T tokens, fixed chunk size C and overlap O (0 ≤ O < C), use stride C−O. Chunks per document = 1 + ceil(max(0,T−C)/(C−O)). Total N = D × chunks per document. Embedded token count = D × (T + (chunks per document−1)O). The last chunk is not padded. Averages are a scenario, not an unbiased estimate for heterogeneous lengths; real counts should be computed document by document. Semantic/sentence splitting and OCR quality are outside this model.

## Dense index
Faiss-style FP32 Flat: N × 4d bytes. HNSWFlat: N × (4d + 8M × g), where M controls graph degree and g≥1 approximates upper layers. This is a graph budget, not exact serialized index size. IVF-PQ: N × (ceil(mb/8)+8) + 4d × (nlist+2^b), with m subquantizers, b bits, 8-byte IDs, FP32 coarse centroids and PQ codebooks. Requires d divisible by m; b in 1..8. Does not account for precomputed tables, training workspace, per-list overhead, direct maps, retained raw vectors, allocator overhead or engine-specific structures. Index model assumes one vector per chunk. Compression is not a guarantee of recall. Warning for too few training points is a necessary sanity check only, not a sufficient training criterion.

## Disk and RAM
Primary = source files (D × average KiB × 1024) + dense index + duplicated chunk text (embedded tokens × bytes/token) + metadata (N × bytes/chunk) + lexical index (chunk text × user-supplied ratio). Disk = primary × (live copies + full backup copies)/(1−reserved fraction). This is an aggregate capacity scenario across storage locations, not necessarily one drive; backups are assumed uncompressed, full, independent. No deduplication, WAL, snapshots, OS, temporary rebuild space or filesystem overhead is included. RAM per active search replica = (service baseline + resident fraction × dense index)/(1−reserved fraction). Baseline must include any resident lexical index, metadata, runtime and other services. Full index residency is the default; partial residency requires actual engine support. Peak build RAM not predicted. GiB = 2^30 bytes; KiB = 2^10 bytes.

## Growth and ingestion
Future D = ceil(D × (1+annual growth)^years). Document characteristics, rates and settings are held fixed. Serial ingestion time = D/extraction rate + N/embedding rate + N/insertion rate; rates must be measured for the chosen workload and hardware. Training, retries, transfer, OCR variability and concurrency are excluded. This is not a latency or throughput benchmark.

## Generation
Conservative request token budget = other prompt tokens + min(topK,N) × min(C,T) + output tokens. Context check compares against user-entered capacity. Prefill demand = input budget × requests/s; decode demand = output budget × requests/s. No GPU sizing, latency or concurrency feasibility guarantee. Use Oppdrag LLM Calculator separately for model memory with the appropriate architecture and concurrency. Retrieval topK is assumed to be chunks actually injected, not initial retrieval candidates. Prompt overhead must include instructions, history, formatting and tokenizer differences.

## Evidence and boundaries
The equations are implementation-aware engineering derivations, not a published universal sizing model. No empirical claims are made. Validate against real corpus chunk counts, actual serialized index bytes, resident RAM and peak build RAM; measure per-stage throughput on the target engine. Report MAE, RMSE, signed bias, and relative error on held-out workloads. Measure recall@k and latency separately (BEIR or a domain-specific labeled dataset). Compare chunk size/overlap, d, M, PQ bits and workload; report hardware, versions and repeated runs.

## References
1. Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks, NeurIPS 2020. https://arxiv.org/abs/2005.11401
2. Malkov & Yashunin, Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs, IEEE TPAMI 2020. https://doi.org/10.1109/TPAMI.2018.2889473
3. Jégou, Douze & Schmid, Product Quantization for Nearest Neighbor Search, IEEE TPAMI 2011. https://doi.org/10.1109/TPAMI.2010.57
4. Johnson, Douze & Jégou, Billion-scale similarity search with GPUs, arXiv 2017. https://arxiv.org/abs/1702.08734
5. Thakur et al., BEIR, NeurIPS Datasets and Benchmarks 2021. https://arxiv.org/abs/2104.08663
6. A Systematic Analysis of Chunking Strategies for Reliable Question Answering, arXiv preprint 2026. https://arxiv.org/abs/2601.14123
7. Faiss implementation documentation (storage formulas). https://github.com/facebookresearch/faiss/wiki/Faiss-indexes
