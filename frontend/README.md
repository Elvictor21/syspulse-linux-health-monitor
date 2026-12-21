# SysPulse — Linux Server Health Monitor Dashboard

Modern React + Vite + Tailwind CSS + Recharts observability frontend for the existing FastAPI Linux Health Monitor backend (`GET /metrics`).

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

## Environment Variables

Copy `.env.example` to `.env` if needed:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_USE_MOCK_DATA=true
VITE_POLL_INTERVAL_MS=5000
```

- `VITE_API_BASE_URL` — Base URL for the FastAPI backend exposing `GET /metrics`.
- `VITE_USE_MOCK_DATA` — `true` to run with simulated telemetry matching the Pydantic schema; `false` to connect directly to the live backend. You can also toggle this at runtime inside the **Settings** page.
- `VITE_POLL_INTERVAL_MS` — Sequential polling interval in milliseconds (default: `5000`).

## Connecting to the Existing FastAPI Backend

1. Add CORS middleware to your FastAPI `main.py` so the Vite origin (e.g. `http://localhost:5173`) is allowed to fetch `GET /metrics`:
   ```python
   from fastapi.middleware.cors import CORSMiddleware

   app.add_middleware(
       CORSMiddleware,
       allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
       allow_methods=["GET"],
       allow_headers=["*"],
   )
   ```
2. Start the backend: `uvicorn main:app --reload`
3. In the dashboard **Settings** page, switch **Telemetry Data Source** to **Live FastAPI Backend** (or set `VITE_USE_MOCK_DATA=false` in `.env` and restart Vite).

## Notes

- Charts plot **frontend-collected session samples** only; no backend historical database is assumed.
- Alerts are **frontend-generated threshold rules** computed client-side against live readings.
- Because the backend sleeps 1s (CPU) + 2s (network) per request, polling uses sequential `setTimeout` scheduling to prevent overlapping requests.
