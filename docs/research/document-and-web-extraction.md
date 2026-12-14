# Open-Source Document & Web Extraction Stack for Celery Workers

**Ticket:** [#2](https://github.com/misbahee/querydesk/issues/2)  
**Question:** Which open-source Python libraries/tools best handle extracting text, structure, and metadata from PDF (including tables and scanned pages), DOCX, PPT, and website URLs inside a Celery worker? Compare options (e.g., Docling, Unstructured, PyMuPDF/PyMuPDF4LLM, python-docx, python-pptx, Crawl4AI, Trafilatura, Playwright) on accuracy, speed, memory/GPU requirements, and license.

---

## Executive Recommendation

For a **permissively licensed, production-ready Celery worker stack** without AGPL obligations or heavy GPU requirements:

1. **Documents (PDF including tables & scanned pages, DOCX, PPTX):** Use **Docling** (MIT) as the primary unified parser—specifically configured with **RapidOCR (ONNX Runtime)** rather than EasyOCR to avoid PyTorch memory growth in long-running Celery workers.
   - *Optional fast-path / fallback:* Use **`python-docx`** (MIT) and **`python-pptx`** (MIT) if you need fine-grained Office metadata (`core_properties`) or ultra-fast XML parsing without loading layout models. For legacy binary **`.ppt` / `.doc`** files (Office 97–2003), convert to `.pptx` / `.docx` (or PDF) first via headless **LibreOffice (`soffice --headless --convert-to`)**, as `python-pptx`, `python-docx`, and Docling only parse OOXML (`.docx`/`.pptx`).
   - *Note on PyMuPDF / PyMuPDF4LLM:* Fastest pure-CPU PDF engine, but **AGPL-3.0**—unsuitable for proprietary/SaaS backends unless you purchase a commercial Artifex license.
2. **Website URLs (two-tier strategy):**
   - **Tier 1 (Default — Static/Article HTML):** Use **Trafilatura** (Apache 2.0) for fast, low-memory HTTP fetch + main-content/table/metadata extraction to Markdown. Call `trafilatura.meta.reset_caches()` periodically in Celery workers.
   - **Tier 2 (Fallback — JS-rendered / SPA pages):** Route failed or JS-heavy URLs to a dedicated Playwright/Chromium queue using **Crawl4AI** (Apache 2.0) or direct **`playwright-python`** (Apache 2.0) + Trafilatura on the rendered HTML. Always run headless browsers with `--max-tasks-per-child` worker recycling to reclaim Chromium subprocess memory.

---

## 1. Document Extraction Comparison (PDF, DOCX, PPT/PPTX)

| Library / Tool | Formats Supported | Tables & Layout Accuracy | Scanned PDFs / OCR | Speed | Memory / GPU Requirements | License |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Docling** (`docling-project/docling`) | PDF, DOCX, PPTX, XLSX, HTML, EPUB, images, audio | **High.** Deep layout analysis (reading order, headings, formulas, code) + TableFormer table structure recovery into `DoclingDocument` (Markdown/JSON). | **Built-in.** Supports RapidOCR (ONNX), EasyOCR (PyTorch), Tesseract, and VLMs. | **~1–5 pages/sec on CPU** (~80% time in ONNX layout + TableFormer). Faster with GPU batching (`AcceleratorDevice.CUDA`). | **CPU-capable.** Min 4 GB RAM (8 GB+ recommended); ~0.4 GB per worker thread pool. GPU optional (~4–6 GB VRAM for concurrent VLM/OCR/table pipelines). | **MIT** |
| **Unstructured** (`Unstructured-IO/unstructured`) | PDF, DOCX, PPTX, HTML, emails, images, etc. | **Moderate–High** (`hi_res` uses CV layout models; `fast` uses `pypdf`/`pdfminer` text layers). Outputs typed `Element` objects. | **Built-in** in `hi_res` / `ocr_only` via Tesseract or PaddleOCR. | `fast` is quick on digital PDFs; `hi_res` is slow on CPU (heavy PyTorch CV inference). | **Heavy footprint.** `unstructured[all-docs]` pulls PyTorch + CV models (multi-GB image) plus OS binaries (`poppler-utils`, `tesseract-ocr`, `libreoffice`, `libmagic`). | **MIT** |
| **PyMuPDF / PyMuPDF4LLM** (`pymupdf/PyMuPDF`) | PDF, XPS, EPUB, MOBI, CBZ, SVG | **High on digital PDFs.** C-level MuPDF engine + `page.find_tables()` and `Document.to_markdown()` with `page_chunks=True` metadata. | **Built-in hybrid OCR.** Skips pages with native text; runs selective region OCR via RapidOCR (~85% accuracy) or Tesseract (~78%). | **Fastest CPU engine.** Pure C bindings; significantly faster than ML-based parsers on born-digital PDFs. | **Very low RAM, CPU-only.** No GPU required; minimal memory footprint when streaming page-by-page. | **AGPL-3.0** (or paid Commercial via Artifex) |
| **pdfplumber** (`jsvine/pdfplumber`) | PDF only | **High for bordered digital tables** (rule-based over `pdfminer.six`); weak on complex multi-column reading order. | **None.** Digital PDFs only. | Sub-second on short PDFs; degrades on large/dense PDFs. | **CPU-only.** Prone to page-object caching memory growth in loops unless `page.flush_cache()` + `gc.collect()` are called. | **MIT** |
| **Marker** (`VikParuchuri/marker`) | PDF (plus images/office via extras) | **Very High** for complex books/papers (Surya layout + reading order + T5/transformer pipeline). | **Built-in** (Surya OCR). | **~0.3 sec/page on GPU**; prohibitively slow on CPU. | **GPU strongly recommended** (~2–4 GB VRAM + high system RAM; reported RAM bloat on long PDFs). | **Apache 2.0 (code)** + **Modified RAIL-M / CC-BY-NC-SA** weights (free only under $5M revenue & $5M funding) |
| **`python-docx`** (`python-openxml/python-docx`) | `.docx` only (OOXML) | **Exact** structural access to paragraphs, headings, runs, styles, comments, and `table.rows`/`cells`. No `.doc` support. | N/A | **Near-instantaneous** (pure XML parsing). | **Negligible** (few MBs RAM, CPU-only). | **MIT** |
| **`python-pptx`** (`scanny/python-pptx`) | `.pptx` only (OOXML) | **Exact** structural access to slides, text frames, tables, notes, headers/footers. **No legacy `.ppt` support.** | N/A | **Near-instantaneous** (pure XML parsing). | **Negligible** (few MBs RAM, CPU-only). | **MIT** |

### Key Takeaways for Document Extraction
1. **License cliff on PyMuPDF & Marker:** PyMuPDF/PyMuPDF4LLM's AGPL-3.0 network clause requires open-sourcing any SaaS or network-accessible backend that embeds it unless a commercial Artifex license is purchased. Marker's model weights carry a $5M revenue/funding cap. **Docling**, **Unstructured**, **`python-docx`**, **`python-pptx`**, and **`pdfplumber`** are all **MIT**.
2. **Docling vs. Unstructured:** Both are MIT and unify PDF/DOCX/PPTX, but Docling uses ONNX Runtime by default for layout + TableFormer + RapidOCR, giving a leaner container image and more predictable CPU memory (~0.4 GB per worker thread pool) than `unstructured[all-docs]` (which pulls full PyTorch + `libreoffice` + `poppler` + `tesseract`).
3. **Metadata extraction:**
   - `python-docx` and `python-pptx` expose `document.core_properties` / `presentation.core_properties` (title, author, subject, keywords, created/modified timestamps, last_modified_by).
   - Docling exports structured `DoclingDocument` JSON/Markdown (headings, tables, reading order, bounding boxes) and supports metadata enrichment (title, authors, language).
4. **Legacy `.ppt` / `.doc` files:** Neither `python-pptx`/`python-docx` nor Docling parses pre-2007 binary `.ppt`/`.doc` files directly. If legacy formats are expected, run `soffice --headless --convert-to pptx` (or `docx`) via LibreOffice in a sandboxed subprocess before parsing.

---

## 2. Website URL Extraction Comparison

| Library / Tool | Rendering Engine | Content, Structure & Metadata | Speed | Memory / Concurrency | License |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Trafilatura** (`adbar/trafilatura`) | Static HTTP (`fetch_url` / `urllib3` / `curl`) — **no JS execution** | **Best-in-class boilerplate removal.** Outputs Markdown, JSON, XML, TXT. `with_metadata=True` extracts title, author, date, site name, URL, categories, tags, language, license, main image. Supports tables & formatting toggles. | **Very fast** (ms per page; `fast=True` mode available). | **Low RAM, CPU-only.** Call `trafilatura.meta.reset_caches()` periodically in long-running workers to prevent cache growth. | **Apache 2.0** (v1.8.0+; earlier versions were GPLv3+) |
| **Crawl4AI** (`unclecode/crawl4ai`) | **Playwright** (async Chromium) — full JS/SPA rendering | **LLM-ready Markdown & structured JSON**, media/link extraction, hooks/custom JS evaluation. | **Moderate** (browser startup + page render overhead, ~1–4s/page). | **High RAM** (Chromium multi-process). Built-in `MemoryAdaptiveDispatcher` throttles concurrency on memory pressure. Optional PyTorch/Transformers clustering extras add heavy disk/RAM bloat. | **Apache 2.0** |
| **Playwright for Python** (`microsoft/playwright-python`) | **Playwright** (Chromium / Firefox / WebKit) — full JS/SPA rendering | **Raw rendered DOM / HTML.** Pair with Trafilatura (`extract(page.content(), ...)`) for clean Markdown + metadata. | **Moderate** (same browser overhead as Crawl4AI, without extra abstraction). | **High RAM** (Node.js driver + browser/renderer/utility subprocesses; Python profilers underreport true RSS). | **Apache 2.0** |

### Key Takeaways for Web Extraction
- **Do not run headless Chromium for every URL.** Most documentation, blog, and news pages are static or SSR HTML where **Trafilatura** succeeds in milliseconds using <50 MB RAM.
- **Two-stage routing:** Fetch with Trafilatura first; only enqueue to a Playwright/Crawl4AI task if the response is empty, gated by client-side JS (`<noscript>` / SPA shell), or requires dynamic interaction.

---

## 3. Celery Worker Operational Considerations

Running ML models (Docling/OCR) and headless browsers (Playwright/Crawl4AI) inside **Celery** workers introduces specific failure modes:

1. **Separate Queues by Workload Profile:**
   - `docs_fast` / `web_static`: Trafilatura, `python-docx`, `python-pptx` (high concurrency, low RAM).
   - `docs_heavy`: Docling + RapidOCR (low concurrency, CPU-bound ONNX threads; set `OMP_NUM_THREADS` / `DOCLING_RS_PDF_WORKERS` to avoid thread oversubscription across prefork workers).
   - `web_browser`: Playwright / Crawl4AI (strict concurrency cap, high RSS).
2. **Preventing Memory Leaks & Bloat:**
   - Always configure **`--max-tasks-per-child`** (e.g., `50`–`100` for Playwright or heavy PDF tasks) so the OS reclaims leaked Chromium subprocesses or PyTorch/ONNX allocator blocks.
   - In Docling, **prefer RapidOCR (ONNX Runtime) over EasyOCR (PyTorch)**—EasyOCR's CRAFT detector causes PyTorch allocator memory growth across varied image crop sizes in long-running workers.
   - In Trafilatura, call `trafilatura.meta.reset_caches()` between batches.
3. **Avoid Global Initialization Before Fork (`prefork`):**
   - For **Playwright**: Instantiate `sync_playwright()` (or `async_playwright()`) *inside* the Celery task (or per-child via `worker_process_init`), never at module import time, to avoid broken pipes and `asyncio` event-loop conflicts across forked workers. Always wrap in `with` / `try...finally` to call `browser.close()`.
   - For **Docling**: Initialize `DocumentConverter` lazily inside the worker process (e.g., via `@worker_process_init.connect` or a per-process singleton) so ONNX/model weights are loaded once per worker child rather than per task or pre-fork.

---

## 4. Primary Sources

- **Docling:** [docling-project/docling](https://github.com/docling-project/docling) (MIT License, supported formats, `DoclingDocument`), [Docling Documentation](https://docling-project.github.io/docling/) (`AcceleratorOptions`, RapidOCR/EasyOCR, CPU/GPU pipelines)
- **Unstructured:** [Unstructured-IO/unstructured](https://github.com/Unstructured-IO/unstructured) (MIT License, PyTorch/system dependencies), [Unstructured Docs](https://docs.unstructured.io/) (`partition_pdf` strategies, `partition_docx`, `partition_pptx`)
- **PyMuPDF / PyMuPDF4LLM:** [pymupdf/PyMuPDF](https://github.com/pymupdf/PyMuPDF) (AGPL-3.0 / Commercial license), [PyMuPDF Documentation](https://pymupdf.readthedocs.io/) (`find_tables()`, `to_markdown()`, RapidOCR/Tesseract hybrid OCR)
- **pdfplumber:** [jsvine/pdfplumber](https://github.com/jsvine/pdfplumber) (MIT License, `pdfminer.six` wrapper, `flush_cache()`)
- **Marker:** [VikParuchuri/marker](https://github.com/VikParuchuri/marker) (Apache 2.0 code + Modified RAIL-M weights)
- **python-docx:** [python-openxml/python-docx](https://github.com/python-openxml/python-docx) & [Docs](https://python-docx.readthedocs.io/) (MIT License, `core_properties`, tables)
- **python-pptx:** [scanny/python-pptx](https://github.com/scanny/python-pptx) & [Docs](https://python-pptx.readthedocs.io/) (MIT License, `.pptx`-only OOXML)
- **Trafilatura:** [adbar/trafilatura](https://github.com/adbar/trafilatura) & [Docs](https://trafilatura.readthedocs.io/) (Apache 2.0 since v1.8.0, `with_metadata=True`, Markdown output, `reset_caches()`)
- **Crawl4AI:** [unclecode/crawl4ai](https://github.com/unclecode/crawl4ai) & [Docs](https://docs.crawl4ai.com/) (Apache 2.0, Playwright backend, `MemoryAdaptiveDispatcher`)
- **Playwright for Python:** [microsoft/playwright-python](https://github.com/microsoft/playwright-python) & [Docs](https://playwright.dev/python/) (Apache 2.0, browser/context lifecycle)
