# Gourav Motwani — Engineering Portfolio

Interactive portfolio built with **vanilla HTML, CSS, and JavaScript** on the frontend and a **FastAPI + SQLite** API on the backend. Designed around scroll-linked twilight scenes, a continuous red-thread SVG scroll path, interactive CS algorithm/systems visualizers, engineering case studies, and live GitHub repository integration.

## Architecture & Features

- **Frontend (`index.html`, `style.css`, `script.js`, `lab.js`)**
  - **6 Scroll-Linked Scenes** (`Hero`, `About`, `Projects`, `Journey`, `Skills`, `Contact`) plus **Engineering Lab**, backed by optimized WebP sky backgrounds (`assets/*.webp`) and `prefers-reduced-motion` support.
  - **Projects Showcase & Case Studies**: Single-source `PROJECTS` array with category filtering (`All`, `AI & RAG`, `Systems & Backend`, `Web & Tools`) and accessible modal detailing problem statement, architecture flow, build summary, benchmark evidence, tradeoffs, and limitations.
  - **Live GitHub Pulse**: 5-state GitHub REST client (`loading`, `ready`, `rate_limited`, `error`, `empty`) with 10-minute `sessionStorage` caching, 5s timeout, and non-destructive `repoSlug` metadata badges that never overwrite curated case study copy.
  - **Engineering Lab (`lab.js`)**:
    - Sorting Visualizer (Bubble, Insertion, Merge, Quick Sort with Play/Pause/Step/Speed)
    - Binary Search Visualizer (`low`, `mid`, `high` pointer tracking)
    - CPU Scheduling Simulator (FCFS, SJF, Round Robin Gantt chart + TAT/WT metrics table)
    - LRU Cache Simulator (O(1) Map ordering, hit/miss tracking, and eviction)
  - **Developer Interactions**: Command Palette (`Ctrl+K` / `Cmd+K`), Interactive Terminal (`Ctrl+\`` with history & `Tab` autocomplete), Interactive Skills Constellation canvas, and a strictly grounded "Ask Portfolio" Q&A drawer.

- **Backend (`backend/app.py`, `tests/test_api.py`)**
  - `GET /health` — Health check endpoint.
  - `POST /api/contact` — Validates inputs with Pydantic, filters spam patterns and multi-URL messages, persists submissions to SQLite, and attaches baseline HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
  - Environment-configurable `ALLOWED_ORIGINS` and `CONTACT_DB_PATH` (see `.env.example`).

---

## Local Development

### 1. Frontend Static Server
```bash
python -m http.server 5500
```
Open `http://127.0.0.1:5500` in your browser.

### 2. Backend API Server
```bash
pip install -r requirements.txt
uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

---

## Verification

- **JavaScript Syntax Check**:
  ```bash
  node --check script.js
  node --check lab.js
  ```
- **Backend Unit Tests**:
  ```bash
  python -m pytest tests/test_api.py -v
  ```

---

## Container Build (Backend)

```bash
docker build -t gourav-portfolio-api .
docker run -p 8000:8000 gourav-portfolio-api
```
