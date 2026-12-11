# Sanad (سند) — Algerian Legal AI Assistant Frontend

Next.js (App Router + TypeScript + Tailwind CSS) frontend for **Sanad**, an Algerian legal assistant built from the Figma *Final UI* design with full **French (LTR)** and **Arabic (RTL)** support.

## Features

- **Home (Accueil / الرئيسية)**: Interactive hero with the 3D Sanad legal assistant illustration and three mode cards (*Demandez / اسأل*, *Vérifiez / تحقّق*, *Rédigez / حرّر*) with green hover transitions.
- **Demander (اسأل)**: Legal Q&A chat grounded in the Algerian Official Journal (*JORADP*), with clickable verified citation pills, abstention & rephrase handling, quick suggestion pills, file attachment shortcut, and a docked **Official Proof Panel** (JO scan preview + verbatim bilingual excerpt + modal viewer).
- **Vérifier (تحقّق)**: Contract compliance auditing against active Algerian law with animated agent trace steps, live compliance counters (*Contraire à la loi / Manquant / Conforme*), per-finding Accept/Reject/Undo actions, document upload (`.pdf`, `.docx`, `.txt`), compliant clauses list, and one-click copy of the corrected contract.
- **Rédiger (حرّر)**: Real-time CDI employment contract drafting with live legal validation alerts (e.g., probation period > 6 months or weekly hours > 40 h), inline verified citation badges, and one-click draft copy.
- **Bilingual FR / AR + Full RTL**: Instant language switcher in the sticky navbar switching all UI strings, legal articles, history sessions, and layout direction (`ltr` / `rtl`).
- **Model Selector & Backend Integration**: Switch between *Cloud rapide* and *Local · Ollama*, with automatic FastAPI integration (`NEXT_PUBLIC_API_URL`) and seamless local JORADP fallback.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
