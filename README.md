# Fund Flow Intelligence Dashboard

Hackathon-grade **Fund Flow Tracking & AML Intelligence Dashboard**.

## Repo layout

- `backend/` — FastAPI API server (serves accounts, graph, traces, reports)
- `ml_module/`, `graph_module/`, `output/`, `pipeline.py` — ML + graph analytics pipeline (per `context.md`)
- `frontend/` — Next.js (React 18 + TS) dashboard UI (per `context1.md`)

## Quickstart (Windows PowerShell)

### Backend (FastAPI)

```powershell
cd c:\Dev\fraud
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.main:app --reload --port 8000
```

API base URL: `http://localhost:8000`

### Prisma + Neon (seed `dataset.csv`)

1) Create a Neon Postgres database and copy its connection string into a local `.env`:

```powershell
cd c:\Dev\fraud
copy .env.example .env
notepad .env
```

2) Install Prisma deps, run migrations, and seed:

```powershell
cd c:\Dev\fraud
npm install
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

### ML + Graph pipeline extras (optional)

On Python versions that have wheels available for `lightgbm` + `shap` (commonly Python 3.10/3.11):

```powershell
pip install -r requirements-ml.txt
```

### Frontend (Next.js)

```powershell
cd c:\Dev\fraud\frontend
npm install
npm run dev
```

UI URL: `http://localhost:3000`

## Notes

- The frontend is **hardcoded to the demo data** specified in `context1.md`, but it also includes an API client (`frontend/src/lib/api.ts`) so you can switch to live backend data when ready.
- Report generation writes PDFs into `output/` and serves them via `/api/reports/{id}/download`.

