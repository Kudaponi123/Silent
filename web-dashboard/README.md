# FIELDREC Web Dashboard (Phase 1 Foundation Shell)

React + TypeScript + Vite operations dashboard shell.

## Phase 1 Scope

- Responsive sidebar + top bar navigation across all 6 planned views (`Overview`, `Devices`, `Live Monitor`, `Scheduler`, `Recordings`, `Settings`)
- Live FastAPI health probe (`GET /api/v1/health`) with configurable API v1 endpoint
- Interactive Session Storage Estimator using specification WAV PCM / AAC data rates
- Honest Phase 1 empty states and specification status vocabulary (`ONLINE`, `OFFLINE`, `READY`, `RECORDING`, `SYNCING`, `NEEDS_ATTENTION`)

## Local Setup

```bash
npm install
npm run dev
```

Type-check and build:

```bash
npm run lint
npm run build
```

Set `VITE_API_BASE_URL` (for example `http://localhost:8000/api/v1`) to customize the default backend endpoint.
