# Sanad (سند) — Integrated Frontend + FastAPI Backend

Full-stack integration of **Sanad**, an Algerian legal AI workbench built with **Next.js (App Router + TypeScript + Tailwind CSS)** and the **FastAPI Algerian Legal Workbench** backend (`backend/`), featuring full **French (LTR)** and **Arabic (RTL)** support.

## Architecture

- **Frontend** (`./src`, `./public`): Next.js 16 application matching the Sanad Figma *Final UI* design (`Home`, `Demander`, `Vérifier`, `Rédiger`, History Sidebar, Official Proof Panel).
- **Backend** (`./backend`): FastAPI service delegating to the JORADP SQLite/FTS corpus and LLM gateway (`GET /api/health`, `POST /api/ask`, `POST /api/check`, `POST /api/draft`).

## Connected API Endpoints

| Route | Request Body | Timeout | UI Feature |
|---|---|---|---|
| `GET /api/health` | — | 3 s | Live corpus badge (`issues`, `passages`, `fts`) & connection status |
| `POST /api/ask` | `{ "question": "…", "lang": "FR" \| "AR" }` | 90 s | **Demander / اسأل** chat + Proof Panel excerpts |
| `POST /api/check` | `{ "document": "<full text>" }` | 180 s | **Vérifier / تحقّق** audit (`Contraire` & `Manquant` sections + JORADP PDF links) |
| `POST /api/draft` | `{ "type": "…", "objet": "…" }` | 180 s | **Rédiger / حرّر** sourced document generation + `[À VÉRIFIER …]` flags |

When the FastAPI server is offline, the frontend transparently falls back to a local JORADP demo mode so the interface remains interactive at all times.

## Running Locally (Frontend + Backend)

### 1. Start the FastAPI Backend (port 8000)

```powershell
cd backend
pip install -r requirements.txt
# Copy .env.example to .env and configure OPENAI_API_KEY / LLM, and place data/jo.db
python -m uvicorn api.main:app --reload --port 8000
```

### 2. Start the Next.js Frontend (port 3000)

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `NEXT_PUBLIC_API_URL` in `.env.local` if your backend runs on a different URL than `http://localhost:8000`.
