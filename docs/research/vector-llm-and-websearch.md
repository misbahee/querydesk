# Open-Source Vector DB, LLM/Embedding Serving & Web-Search Options

Research for [QueryDesk issue #3](https://github.com/misbahee/querydesk/issues/3).

---

## Executive Summary & Recommendations

| Layer | Primary Recommendation (Self-Hosted / Default) | Scale-Up / Alternative | Cloud / Managed Fallback |
| :--- | :--- | :--- | :--- |
| **Vector & Hybrid Search** | **Qdrant** (Apache-2.0) — native dense + BM25/sparse hybrid search with server-side RRF/DBSF fusion; or **PostgreSQL + `pgvector` + FTS (`tsvector` + RRF)** if single-DB simplicity is preferred | **ParadeDB `pg_search`** (AGPL-3.0) for true Tantivy BM25 inside Postgres; **Milvus** (Apache-2.0) for distributed billion-scale | Qdrant Cloud, Zilliz Cloud, or managed Postgres (`pgvector`) |
| **LLM Serving (Local/VPC)** | **Ollama** for single-node dev/small-team deployments; **vLLM** for multi-user/production GPU serving (continuous batching, OpenAI-compatible `/v1` API) | **LiteLLM Proxy** as a unified OpenAI-compatible gateway across local & cloud models | OpenAI / Anthropic / Gemini via LiteLLM Proxy |
| **Embedding & Reranking** | **Infinity** (`michaelfeil/infinity`, MIT) or **Ollama** (`/v1/embeddings` for dev) | **Hugging Face TEI** (check license for commercial use) or **vLLM** (`--task embed`) | OpenAI `text-embedding-3-*` / Cohere Rerank via LiteLLM |
| **Web-Search Tool** | **SearXNG** (self-hosted JSON API, zero third-party telemetry, requires Valkey/Redis limiter for public/high-volume use) | **Brave Search API** (independent index, 90-day retention on standard; ZDR on enterprise) | **Tavily** (AI-agent-optimized snippets, zero data retention policy, credit-based) |

---

## 1. Vector Storage & Hybrid (Dense + Sparse/BM25) Search

### Comparison Matrix

| Option | Core License | Hybrid Search Mechanism | Fusion Support | Operational Footprint |
| :--- | :--- | :--- | :--- | :--- |
| **pgvector + Postgres FTS** | PostgreSQL License (permissive) | `vector` (HNSW / IVFFlat) + native `tsvector` GIN index (`ts_rank_cd`) | Manual SQL CTE with RRF | **Lowest** — runs inside existing PostgreSQL; ACID joins with relational metadata |
| **pgvector + ParadeDB (`pg_search`)** | AGPL-3.0 (Community) / Commercial | `pgvector` dense + Tantivy-backed BM25 index (`pg_search`) | SQL-native hybrid queries | **Low** — Postgres extension, but AGPL-3.0 license requires review for commercial SaaS |
| **Qdrant** | Apache-2.0 (no gated self-host features) | Dense vectors + native **BM25 text payload index** (`scoring=True`) OR explicit **sparse vectors** (SPLADE/BM25) | Built-in `prefetch` + server-side **RRF** or **DBSF** | **Low–Medium** — single Rust binary / Docker container; separate from app Postgres |
| **Milvus** | Apache-2.0 | Dense vectors + built-in `FunctionType.BM25` (Tantivy analyzer, `SPARSE_INVERTED_INDEX`) | Built-in `hybrid_search` with **RRF** or WeightedRanker | **Medium–High** — Standalone Docker (v2.5+); Distributed requires etcd/MinIO/Pulsar; Milvus Lite lacks built-in BM25 |
| **Weaviate** | BSD-3-Clause (core; `wl/` enterprise features require commercial key) | Dense vectors + native **BM25F** keyword search | Built-in `alpha` weighting + `relativeScoreFusion` (default since v1.24) or `rankedFusion` | **Medium** — Go binary / Docker container; separate from app Postgres |

### Key Findings from Primary Sources

1. **PostgreSQL (`pgvector` + FTS / `pg_search`)**
   - `pgvector` provides HNSW and IVFFlat indexes inside PostgreSQL under the permissive PostgreSQL License ([pgvector/pgvector](https://github.com/pgvector/pgvector)).
   - Official `pgvector-python` hybrid search patterns (`examples/hybrid_search/rrf.py`) combine `embedding <=> query` with `to_tsvector` / `plainto_tsquery` / `websearch_to_tsquery` via a `FULL OUTER JOIN` and **Reciprocal Rank Fusion (RRF)** (`1 / (k + rank)`, typically `k = 60`) ([pgvector-python](https://github.com/pgvector/pgvector-python)).
   - Native Postgres `ts_rank_cd` is term-frequency/cover-density ranking rather than true BM25 (no corpus-wide IDF length normalization). For true BM25 in Postgres, ParadeDB's `pg_search` embeds Tantivy, though its community edition is **AGPL-3.0** ([paradedb/paradedb](https://github.com/paradedb/paradedb)).

2. **Qdrant**
   - Fully **Apache-2.0** with no license-keyed feature gating for self-hosting ([qdrant/qdrant](https://github.com/qdrant/qdrant)).
   - Supports two first-class lexical paths in its **Query API**:
     1. **BM25 on text payload fields** (`TextIndexParams` with `scoring=True`) — no external sparse model needed.
     2. **Sparse vectors** (`sparse_vectors_config`) for SPLADE or custom BM25 encoders.
   - Executes parallel `prefetch` sub-queries and performs server-side fusion via `Fusion.RRF` or `Fusion.DBSF` ([Qdrant Hybrid Search Docs](https://qdrant.tech/documentation/concepts/hybrid-queries/)).

3. **Milvus**
   - **Apache-2.0** under the LF AI & Data Foundation ([milvus-io/milvus](https://github.com/milvus-io/milvus)).
   - Since v2.5, Milvus Standalone and Distributed support built-in `FunctionType.BM25` powered by Tantivy analyzers, automatically maintaining dynamic TF/IDF statistics and executing `hybrid_search` with `RRFRanker` ([Milvus Full-Text Search Docs](https://milvus.io/docs/full-text-search.md)).
   - *Caveat:* Built-in BM25 is not supported in Milvus Lite, and Milvus Distributed carries significant operational overhead compared to Qdrant or `pgvector`.

4. **Weaviate**
   - Core is **BSD-3-Clause**, though enterprise modules under `wl/` require a commercial license key ([weaviate/weaviate](https://github.com/weaviate/weaviate)).
   - Supports `query.hybrid(query=..., alpha=0.5)` combining vector search and BM25F, using `relativeScoreFusion` (default since v1.24) or `rankedFusion` ([Weaviate Hybrid Search Docs](https://weaviate.io/developers/weaviate/search/hybrid)).

### Recommendation for Vector & Hybrid Search
- **If QueryDesk already runs PostgreSQL and wants minimal infrastructure:** start with **`pgvector` + Postgres `tsvector` (stored generated column + GIN index) + SQL RRF**. It keeps document ACLs, metadata, and vectors in one ACID database.
- **If QueryDesk needs dedicated, high-throughput vector + true BM25 search:** choose **Qdrant** (Apache-2.0, single Rust container, native BM25 payload scoring + server-side RRF/DBSF, clean filtering).

---

## 2. Local/VPC LLM & Embedding Model Serving vs. Cloud Providers

### LLM Serving Engines

| Option | Primary Strength | API Compatibility | Concurrency & Production Notes |
| :--- | :--- | :--- | :--- |
| **Ollama** | Easiest local setup (`ollama pull`), CPU + single-GPU friendly, built-in model management | OpenAI-compatible (`/v1/chat/completions`, `/v1/embeddings`) | Designed primarily for single-user/low-concurrency; high concurrent RAG ingestion or multi-user chat can queue/saturate runner slots unless tuned (`OLLAMA_NUM_PARALLEL`) and batched client-side ([ollama/ollama](https://github.com/ollama/ollama)) |
| **vLLM** | High-throughput GPU serving (PagedAttention, continuous batching) | Full OpenAI-compatible server (`vllm serve`, `/v1/chat/completions`, `/v1/embeddings`, `/pooling`) | Production standard for multi-user VPC GPU deployments; supports encoder/decoder embedding models (`--task embed`) as well as LLMs ([vLLM OpenAI-Compatible Server Docs](https://docs.vllm.ai/en/latest/serving/openai_compatible_server.html)) |

### Dedicated Embedding & Reranking Engines

Running embeddings and cross-encoder rerankers in a dedicated service avoids contention with LLM KV-cache memory:

| Option | Backend & License | Capabilities | Hardware Support |
| :--- | :--- | :--- | :--- |
| **Infinity** (`michaelfeil/infinity`) | Rust v3 (`LibTorch`) / Python v2; **MIT License** | Dense/multimodal embeddings, cross-encoder reranking (`/v1/embeddings`, `/rerank`), dynamic token batching, supports `trust_remote_code=True` | NVIDIA CUDA, AMD ROCm, AWS Inferentia, CPU, Apple Silicon Metal ([michaelfeil/infinity](https://github.com/michaelfeil/infinity)) |
| **Hugging Face TEI** (`huggingface/text-embeddings-inference`) | Rust (`Candle`, `Flash Attention`, `cuBLASLt`); check repo license (restrictive for some commercial uses) | Ultra-low-latency embeddings & cross-encoder reranking for mainstream architectures (BERT, E5, GTE, BGE) | NVIDIA GPUs, expanding Intel/AMD support ([huggingface/text-embeddings-inference](https://github.com/huggingface/text-embeddings-inference)) |

### Unified Abstraction for Local + Optional Cloud Providers

- **LiteLLM Proxy** (`BerriAI/litellm`): Open-source AI gateway exposing a single OpenAI-compatible API (`/v1/chat/completions`, `/v1/embeddings`) backed by `config.yaml` routing ([LiteLLM Docs](https://docs.litellm.ai/docs/proxy/quick_start)).
- Allows QueryDesk to speak **one protocol (OpenAI SDK format)** while operators swap between:
  - Local/VPC: `ollama/...`, `hosted_vllm/...` / `openai/...` pointing at vLLM, Infinity, or TEI.
  - Optional Cloud: `openai/...`, `anthropic/...`, etc., with per-key budgets, rate limits, and fallbacks.

### Recommendation for Model Serving
1. **Standardize QueryDesk's internal client on the OpenAI-compatible REST contract** (`/v1/chat/completions`, `/v1/embeddings`), optionally fronted by **LiteLLM Proxy** when routing across multiple backends or cloud fallbacks.
2. **Dev / Single-Node Self-Host:** **Ollama** for both chat and embeddings.
3. **Production / Multi-User VPC:** **vLLM** for LLM inference + **Infinity** (MIT, broad hardware/model support) for dedicated embeddings and cross-encoder reranking.

---

## 3. Web-Search Tool Integration & Data-Privacy Trade-Offs

### Comparison Matrix

| Option | Hosting Model | Output Quality for AI Agents | Reliability / Rate Limits | Data-Privacy & Retention Trade-Offs |
| :--- | :--- | :--- | :--- | :--- |
| **SearXNG** | **Self-hosted** (Docker) | Aggregates organic results from multiple engines; JSON format (`?format=json`, must be enabled in `settings.yml`) | Upstream engines (Google/Bing/DDG) may rate-limit or CAPTCHA the server IP under heavy burst traffic; requires **Valkey/Redis** `limiter` + proper `X-Forwarded-For` headers ([SearXNG Docs](https://docs.searxng.org/admin/settings/settings_server.html)) | **Best privacy:** queries and metadata stay inside your VPC with zero third-party vendor telemetry; upstream engines only see the server's egress IP (no user cookies/tracking) |
| **Brave Search API** | Managed API (independent web index) | Clean web results + LLM context snippets; up to 50 req/s | High reliability; prepaid credits (~$5/1,000 requests, $5/mo recurring credit) or x402 USDC micropayments ([Brave Search API](https://brave.com/search/api/)) | No user/device-linking identifiers collected; **90-day query retention** on standard prepaid plans (billing/troubleshooting); **Zero Data Retention (ZDR)** available on Enterprise plans ([Brave API Privacy](https://api-dashboard.search.brave.com/documentation/privacy)) |
| **Tavily** | Managed AI-agent search API | Purpose-built for RAG/agents (returns clean snippets, extracted content, relevance scores) | High reliability; free tier (1,000 credits/mo), paid ~$0.005–$0.008/credit (1 credit basic, 2 credits advanced) ([Tavily Docs](https://docs.tavily.com/)) | **Zero Data Retention** policy for API query/scraping payloads (not stored or used for model training); SOC 2 compliant; queries still leave the VPC to Tavily's servers |
| **DuckDuckGo (`api.duckduckgo.com` vs. `ddgs`)** | Public / Unofficial scraping | Official **Instant Answer API** only returns Wikipedia/entity abstracts (empty for open-ended queries). Unofficial **`ddgs`** library scrapes HTML endpoints | **Unreliable for production:** `ddgs` triggers `RatelimitException` (HTTP 202) and IP blocks under agent burst/recursive queries, and breaks on HTML/token (`vqd`) changes | Queries go directly from your egress IP to DuckDuckGo; no formal SLA or enterprise ZDR agreement |

### Privacy & Architecture Trade-Offs

1. **Strict Air-Gapped / Zero-External-Vendor Requirement:**
   - Use **self-hosted SearXNG** with `formats: [html, json]` enabled and **Valkey** rate-limiting configured.
   - *Trade-off:* You own upstream IP reputation—if agents run high-volume parallel searches, upstream engines can throttle your egress IP.
2. **Managed Privacy-First / Enterprise Compliance:**
   - Use **Brave Search API** (with Enterprise ZDR if strict zero-retention is mandated; otherwise 90-day non-linked retention) or **Tavily** (zero data retention out of the box, SOC 2, best out-of-the-box RAG snippet formatting).
3. **Avoid in Production:**
   - Do **not** rely on DuckDuckGo's Instant Answer API (not a web search API) or `ddgs` scraping in production agents due to `RatelimitException` / HTTP 202 blocking.
