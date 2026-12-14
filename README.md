# FIELDREC

Consent-based Android field audio recorder + remote web dashboard.

> **Current Implementation Status:** Phase 1 — Foundation Only  
> This repository currently establishes the monorepo structure, Android Kotlin/Compose application shell, React/TypeScript/Vite dashboard shell, FastAPI backend shell, PostgreSQL schema, and initial Alembic migration.  
> Microphone capture, live WebRTC audio streaming, device pairing/auth flows, cloud uploads, and scheduling execution are intentionally reserved for Phases 2–7.

## Repository Structure

```text
FIELDREC/
├── android-recorder/   # Native Android app (Kotlin + Jetpack Compose + Material 3)
├── web-dashboard/      # Responsive web operations dashboard (React + TypeScript + Vite)
├── backend/            # FastAPI backend + SQLAlchemy 2.0 + Alembic migrations
├── infrastructure/     # Docker Compose + env.example
├── docs/               # Architecture, API contract, privacy & consent, testing plan
└── README.md
```

## Non-Negotiable Privacy & Android Rules

FIELDREC is built strictly for authorized, consent-based recording:
1. No covert recording, stealth mode, or bypassing Android microphone privacy indicators.
2. No hiding or suppressing Android foreground-service notifications.
3. Clear in-app recording state and accessible stop control (implemented in Phase 2).
4. Runtime permission flows and respect for Android background foreground-service restrictions.
5. Full audit trail for pairing, commands, sessions, schedules, uploads, and deletions.

## Prerequisites for Local Development

- **PostgreSQL 16** (or Docker + Docker Compose)
- **Python 3.11+**
- **Node.js 20+** and **npm 10+**
- **Android Studio (Ladybug or newer)** / **JDK 17** / **Android SDK 35**

## Phase 1 Quick Start

### 1. Configure Environment Variables

Copy `infrastructure/env.example` to `.env` in `infrastructure/` and `backend/.env.example` to `backend/.env`, adjusting any local credentials if needed:

```bash
cp infrastructure/env.example infrastructure/.env
cp backend/.env.example backend/.env
```

### 2. Start PostgreSQL

```bash
docker compose -f infrastructure/docker-compose.yml --env-file infrastructure/.env up -d postgres
```

Verify PostgreSQL is healthy:

```bash
docker compose -f infrastructure/docker-compose.yml ps
```

### 3. Run Backend Migrations & Start FastAPI

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Verify backend health:

```bash
curl http://localhost:8000/health
curl http://localhost:8000/api/v1/health
```

Run backend tests:

```bash
pytest
```

### 4. Start the Web Dashboard

```bash
cd web-dashboard
npm install
npm run dev
```

Or run the production type-check and build:

```bash
npm run lint
npm run build
```

### 5. Build the Android Recorder App Shell

Open `android-recorder/` in Android Studio and sync Gradle, or build from the command line (requires Android SDK configured via `ANDROID_HOME` or `local.properties`):

```bash
cd android-recorder
gradle assembleDebug testDebugUnitTest
```

*(Note: Generate or run via `./gradlew` inside Android Studio if your local environment does not already include `gradle-wrapper.jar`.)*

## Roadmap

- **Phase 1 (Current):** Monorepo foundation, shells, PostgreSQL + initial migration
- **Phase 2:** Android local recorder (`AudioRecord`, foreground service, WAV writer, Room)
- **Phase 3:** Dashboard PWA + authentication + protected routes
- **Phase 4:** Device pairing + WebSocket remote control + audit log
- **Phase 5:** Cloud synchronization (S3-compatible storage, SHA-256 verification)
- **Phase 6:** WebRTC live monitoring (Opus + STUN/TURN)
- **Phase 7:** Scheduling + timezone/recurrence + OS readiness reporting
- **Phase 8:** Hardening, device test matrix, and release
