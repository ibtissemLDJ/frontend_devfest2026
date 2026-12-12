# Sanad (سند) — Algerian Legal AI Assistant Frontend

Next.js (App Router + TypeScript + Tailwind CSS) frontend for **Sanad**, an Algerian legal assistant built from the Figma *Final UI* design with full **French (LTR)** and **Arabic (RTL)** support.

## Features

- **Home (Accueil / الرئيسية)**: Interactive hero with the 3D Sanad legal assistant illustration, three mode cards (*Demandez / اسأل*, *Vérifiez / تحقّق*, *Rédigez / حرّر*), and a live collection strip fed by `GET /api/stats` (issues, texts, articles, passages, FR/AR split, date range, official source).
- **Demander (اسأل)**: Legal Q&A chat grounded in the Algerian Official Journal (*JORADP*). Every answer comes from the backend; citations are deduplicated pills that open the docked **Official Proof Panel** with the verbatim article, its PDF page, and a passage inspector (`GET /api/passage/{id}`). Abstentions are explicit, never a canned answer.
- **Vérifier (تحقّق)**: Contract auditing against Algerian law. Upload `.pdf`, `.docx` or `.txt`; the backend returns findings (`Contraire` / `Manquant`) with article, page, official link and a fix. The agent trace shows real counters (characters, clauses, articles, findings, fixes), the compliance counters are interactive (Accept / Reject / Undo), the list of clauses with no contradiction is expandable, and the corrected contract can be copied in one click.
- **Rédiger (حرّر)**: CDI drafting from a short brief. The backend retrieves and writes the document; each obligation is backed by an article. Unsupported points are shown as `[À VÉRIFIER]`, every citation opens the same proof panel, and the draft can be copied as Markdown.
- **Evidence Coverage Report**: Every view shows a live coverage bar (supported by an article / contradicted / missing / flagged / source passages) computed only from backend results — no estimates.
- **Bilingual FR / AR + Full RTL**: Instant language switcher in the sticky navbar switching all UI strings, legal articles, history sessions, and layout direction (`ltr` / `rtl`).
- **Model Selector & Backend Integration**: Switch between *Cloud rapide* and *Local · Ollama*. The backend is selected with `NEXT_PUBLIC_API_URL`; when it is unreachable the UI says so instead of showing demo data.

## Routes

| URL | View |
|---|---|
| `/` | Landing (home) |
| `/demander` | Ask / chat |
| `/verifier` | Document audit |
| `/rediger` | Draft |

The app shell lives in `app/layout.tsx`, so language, sessions and live results
survive navigation between routes (browser back/forward and deep links work).

## Backend routes used

| Route | View |
|---|---|
| `POST /api/ask` | Demander |
| `POST /api/check-file` | Vérifier |
| `POST /api/draft` | Rédiger |
| `GET /api/stats` | Home + sidebar collection evidence |
| `GET /api/passage/{passage_id}` | Proof panel (PROVE) |

## Try the Vérifier demo

Use the fictional contract shipped with the backend repository:

`Algerian-Legal-Workbench-DevFest-Hackathon/samples/contrat_fictif.pdf`
(also `.docx` / `.txt`). Open **Vérifier → Déposer un document**, choose the
file, and the findings come live from `POST /api/check-file`.

## Configuration

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Step-by-step setup of this app (Node, `.env.local`, demo checklist, troubleshooting):
> see **[FRONTEND_SETUP.md](FRONTEND_SETUP.md)**. The backend must run on port 8000
> before the UI can answer anything — it contains no demo data; see its
> [`BACKEND_SETUP.md`](https://github.com/amira1810/Algerian-Legal-Workbench-DevFest-Hackathon/blob/main/BACKEND_SETUP.md).
