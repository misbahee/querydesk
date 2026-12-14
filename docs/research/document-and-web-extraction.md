# Open-Source Document & Web Extraction Stack for Celery Workers

**Ticket:** [#2](https://github.com/misbahee/querydesk/issues/2)  
**Decision:** **Unstructured** (`unstructured`) selected for document extraction, paired with **Trafilatura** + **Playwright / Crawl4AI** for website URL extraction.  
**Question:** Which open-source Python libraries/tools best handle extracting text, structure, and metadata from PDF (including tables and scanned pages), DOCX, PPT, and website URLs inside a Celery worker? Compare options (e.g., Docling, Unstructured, PyMuPDF/PyMuPDF4LLM, python-docx, python-pptx, Crawl4AI, Trafilatura, Playwright) on accuracy, speed, memory/GPU requirements, and license.

---

## Executive Recommendation (Adopted Architecture)

1. **Documents (PDF including tables & scanned pages, DOCX, PPT/PPTX) — `unstructured` (MIT):**
   - **PDFs:** Use `partition_pdf` with `strategy="auto"` (or explicit `"fast"` for born-digital text vs. `"hi_res"` + `infer_table_structure=True` + `hi_res_model_name="yolox"` or `"detectron2_onnx"` for complex layouts/tables, and `"ocr_only"` for scanned pages via Tesseract).
   - **DOCX & PPT/PPTX:** Use `partition_docx` and `partition_ppt` / `partition_pptx` (with `libreoffice` installed in the worker image so legacy `.doc` / `.ppt` files are handled seamlessly).
   - *Optional metadata supplement:* If richer OOXML file properties (`author`, `created`, `modified`, `keywords`) are needed beyond Unstructured's element metadata, **`python-docx`** (MIT) and **`python-pptx`** (MIT) can read `core_properties` in <5 ms.
2. **Website URLs (Two-Tier Complement to Unstructured):**
   - **Tier 1 (Default — Static/SSR HTML):** Use **Trafilatura** (Apache 2.0) for fast, low-RAM HTTP fetch + boilerplate removal + Markdown/metadata extraction (`with_metadata=True`). Unstructured's `partition_html` works on raw HTML, but Trafilatura is purpose-built for web article/content extraction and metadata (`author`, `date`, `sitename`, `tags`, `language`).
   - **Tier 2 (Fallback — JS-rendered / SPA pages):** Route empty/JS-gated responses to a dedicated Playwright/Chromium Celery queue using **Crawl4AI** (Apache 2.0) or **`playwright-python`** (Apache 2.0) + Trafilatura on the rendered HTML.

---

## 1. Deep Dive: How Unstructured Works for PDF, DOCX, and PPT

`unstructured` ([Unstructured-IO/unstructured](https://github.com/Unstructured-IO/unstructured), **MIT License**) normalizes heterogeneous documents into a unified list of typed `Element` objects (`Title`, `NarrativeText`, `Table`, `ListItem`, `Header`, `Footer`, etc.) with attached `.metadata` (filename, page number, coordinates, `text_as_html` for tables).

### A. PDF Partitioning Strategies (`partition_pdf`)
| Strategy | How It Works | Tables & Layout | Scanned Pages | Speed & Resources |
| :--- | :--- | :--- | :--- | :--- |
| **`auto`** *(default)* | Inspects the PDF and picks `fast` vs. `hi_res` automatically. | Uses `hi_res` when needed. | Falls back to OCR when text layer is missing. | Balanced; unpredictable latency per file. |
| **`fast`** | Direct text-layer extraction via `pypdf` / `pdfminer.six`. No ML models. | **No** table HTML reconstruction; weak on multi-column order. | **Fails** on image-only/scanned PDFs. | **Very fast**, low CPU/RAM. |
| **`hi_res`** | Deep learning layout detection (CV object detection) + OCR fallback. | **Yes** — with `infer_table_structure=True` (or `pdf_infer_table_structure=True`), populates `element.metadata.text_as_html` (`<table>...</table>`). | **Yes** — runs OCR on image regions / scanned pages. | **Slow on CPU**, high RAM (PyTorch/ONNX); benefits from GPU. |
| **`ocr_only`** | Renders pages via `poppler` and runs OCR (Tesseract / PaddleOCR) on the entire page. | Basic text extraction; no CV layout classification. | **Yes** — designed for scanned/corrupted-text PDFs. | Moderate–slow (CPU-bound OCR). |

* **`hi_res_model_name` choices:**
  - `yolox` (real-time single-stage object detector; strong default for layout + bounding boxes).
  - `detectron2_onnx` (ONNX Runtime backend; typically the fastest `hi_res` option on CPU).
  - `chipper` (beta VDU transformer model).

### B. DOCX and PPT / PPTX (`partition_docx`, `partition_ppt`, `partition_pptx`)
- **DOCX (`.docx` / `.doc`):** `partition_docx` parses OpenXML paragraphs, headings, lists, and tables directly into `Element`s. Legacy `.doc` files are converted via `libreoffice` (`soffice`) when installed.
- **PPT / PPTX (`.ppt` / `.pptx`):** `partition_ppt` / `partition_pptx` iterates slides, text frames, shapes, notes, and tables. Legacy `.ppt` relies on `libreoffice` conversion.

### C. System Dependencies, Memory & Speed in Celery
- **Python & OS dependencies:** `pip install "unstructured[pdf,docx,pptx]"` (or `unstructured[all-docs]`) pulls **PyTorch** + CV/OCR libraries (multi-GB container image) and requires OS binaries:
  - `poppler-utils` (PDF-to-image rendering)
  - `tesseract-ocr` (OCR engine)
  - `libreoffice` (`.doc` / `.ppt` conversion)
  - `libmagic` (MIME type detection)
- **Memory & Speed:** `fast` and Office XML partitioning take milliseconds with minimal RAM. `hi_res` loads CV + table-structure models into RAM (typically 2–4 GB+ RSS per worker process); CPU inference is slow on multi-page PDFs unless `detectron2_onnx` or a CUDA GPU is used.

---

## 2. Document Extraction Comparison

| Library / Tool | Formats Supported | Tables & Layout Accuracy | Scanned PDFs / OCR | Speed | Memory / GPU Requirements | License |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Unstructured** *(Selected)* | PDF, DOCX/DOC, PPTX/PPT, HTML, emails, images | **Moderate–High** (`hi_res` + `infer_table_structure=True` outputs `text_as_html`). | **Built-in** (`hi_res` / `ocr_only` via Tesseract or PaddleOCR). | `fast` is quick on digital PDFs; `hi_res` is slow on CPU (PyTorch CV). | **Heavy image.** PyTorch + CV models (multi-GB) + `poppler`, `tesseract`, `libreoffice`, `libmagic`. GPU optional. | **MIT** |
| **Docling** (`docling-project/docling`) | PDF, DOCX, PPTX, XLSX, HTML, EPUB, images | **High.** Layout analysis + TableFormer into `DoclingDocument` (Markdown/JSON). | **Built-in** (RapidOCR ONNX, EasyOCR PyTorch, Tesseract, VLMs). | **~1–5 pages/sec on CPU**; faster with CUDA batching. | **CPU-capable.** Min 4 GB RAM (8 GB+ rec.); ~0.4 GB/worker thread pool. GPU optional (4–6 GB VRAM). | **MIT** |
| **PyMuPDF / PyMuPDF4LLM** (`pymupdf/PyMuPDF`) | PDF, XPS, EPUB, MOBI, CBZ, SVG | **High on digital PDFs** (`find_tables()`, `to_markdown()` with `page_chunks=True`). | **Built-in hybrid OCR** (RapidOCR ~85% / Tesseract ~78%, skips native text). | **Fastest CPU engine** (C bindings). | **Very low RAM, CPU-only.** | **AGPL-3.0** (or Commercial via Artifex) |
| **pdfplumber** (`jsvine/pdfplumber`) | PDF only | **High for bordered digital tables** (`pdfminer.six`). | **None.** Digital PDFs only. | Sub-second on short PDFs; degrades on large PDFs. | **CPU-only.** Needs `page.flush_cache()` + `gc.collect()` in loops. | **MIT** |
| **Marker** (`VikParuchuri/marker`) | PDF | **Very High** (Surya + T5/transformer pipeline). | **Built-in** (Surya OCR). | **~0.3 s/page on GPU**; very slow on CPU. | **GPU strongly recommended** (~2–4 GB VRAM + high RAM). | **Apache 2.0 (code)** + **RAIL-M** weights ($5M revenue/funding cap) |
| **`python-docx` / `python-pptx`** | `.docx` / `.pptx` only (no `.doc`/`.ppt`) | **Exact** OOXML access + `core_properties` metadata. | N/A | **Near-instantaneous.** | **Negligible** (CPU-only). | **MIT** |

---

## 3. Website URL Extraction (Complementing Unstructured)

| Library / Tool | Rendering Engine | Content, Structure & Metadata | Speed | Memory / Concurrency | License |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Trafilatura** *(Tier 1 Default)* | Static HTTP (`fetch_url`) — **no JS execution** | **Best-in-class boilerplate removal.** Outputs Markdown, JSON, XML, TXT. `with_metadata=True` extracts title, author, date, site name, URL, categories, tags, language, license, main image. | **Very fast** (ms/page; `fast=True` mode). | **Low RAM, CPU-only.** Call `trafilatura.meta.reset_caches()` periodically in Celery workers. | **Apache 2.0** (v1.8.0+; prior was GPLv3+) |
| **Crawl4AI** *(Tier 2 JS Fallback)* | **Playwright** (async Chromium) — full JS/SPA rendering | **LLM-ready Markdown & structured JSON**, media/link extraction, hooks/custom JS. | **Moderate** (~1–4s/page). | **High RAM** (Chromium multi-process). `MemoryAdaptiveDispatcher` throttles concurrency on memory pressure. | **Apache 2.0** |
| **Playwright for Python** *(Tier 2 Alternative)* | **Playwright** (Chromium / Firefox / WebKit) | **Raw rendered DOM/HTML** — pair with `trafilatura.extract(page.content(), ...)` for clean Markdown + metadata. | **Moderate** (browser startup + render). | **High RAM** (Node.js driver + browser/renderer subprocesses; Python profilers underreport RSS). | **Apache 2.0** |

---

## 4. Celery Worker Operational Best Practices

1. **Separate Queues by Resource Profile:**
   - `docs_fast` & `web_static`: Unstructured `fast` / `partition_docx` / `partition_pptx` + Trafilatura (high concurrency, low RAM).
   - `docs_hires`: Unstructured `hi_res` / `ocr_only` (low concurrency, high RAM / optional GPU; cap `OMP_NUM_THREADS` to prevent CPU oversubscription across prefork workers).
   - `web_browser`: Playwright / Crawl4AI (strict concurrency cap, high RSS).
2. **Prevent Memory Bloat & Subprocess Leaks:**
   - Configure **`--max-tasks-per-child`** (e.g., `50`–`100`) on `docs_hires` and `web_browser` workers so the OS reclaims PyTorch allocator blocks and leaked Chromium subprocesses.
   - Call `trafilatura.meta.reset_caches()` between batches in `web_static`.
3. **Avoid Pre-Fork Initialization (`prefork`):**
   - **Playwright:** Instantiate `sync_playwright()` (or `async_playwright()`) *inside* the Celery task and always close via `with` / `try...finally` (`browser.close()`). Never initialize at module import time.
   - **Unstructured `hi_res`:** Keep model loading lazy inside the worker process (`@worker_process_init.connect` or first-task cache) rather than pre-forking a loaded PyTorch/CUDA context.

---

## 5. Primary Sources

- **Unstructured:** [Unstructured-IO/unstructured](https://github.com/Unstructured-IO/unstructured) (MIT License, PyTorch/OS dependencies), [Unstructured Docs](https://docs.unstructured.io/) (`partition_pdf` strategies `auto`/`fast`/`hi_res`/`ocr_only`, `hi_res_model_name`, `pdf_infer_table_structure`, `partition_docx`, `partition_ppt`)
- **Docling:** [docling-project/docling](https://github.com/docling-project/docling) & [Docs](https://docling-project.github.io/docling/) (MIT License, `AcceleratorOptions`, RapidOCR/EasyOCR)
- **PyMuPDF / PyMuPDF4LLM:** [pymupdf/PyMuPDF](https://github.com/pymupdf/PyMuPDF) & [Docs](https://pymupdf.readthedocs.io/) (AGPL-3.0 / Commercial, `find_tables()`, `to_markdown()`)
- **pdfplumber:** [jsvine/pdfplumber](https://github.com/jsvine/pdfplumber) (MIT License, `flush_cache()`)
- **Marker:** [VikParuchuri/marker](https://github.com/VikParuchuri/marker) (Apache 2.0 code + Modified RAIL-M weights)
- **python-docx / python-pptx:** [python-openxml/python-docx](https://github.com/python-openxml/python-docx), [scanny/python-pptx](https://github.com/scanny/python-pptx) (MIT License, `core_properties`)
- **Trafilatura:** [adbar/trafilatura](https://github.com/adbar/trafilatura) & [Docs](https://trafilatura.readthedocs.io/) (Apache 2.0 v1.8.0+, `with_metadata=True`, `reset_caches()`)
- **Crawl4AI:** [unclecode/crawl4ai](https://github.com/unclecode/crawl4ai) & [Docs](https://docs.crawl4ai.com/) (Apache 2.0, `MemoryAdaptiveDispatcher`)
- **Playwright for Python:** [microsoft/playwright-python](https://github.com/microsoft/playwright-python) & [Docs](https://playwright.dev/python/) (Apache 2.0)
