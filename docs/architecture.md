# FIELDREC Architecture (Phase 1 Baseline)

FIELDREC separates native Android audio capture from remote browser administration and cloud storage orchestration.

## Components

1. **Android Recorder (`android-recorder/`)**
   - Native Kotlin + Jetpack Compose application.
   - Phase 1 establishes the Compose shell, navigation graph, `HomeViewModel`, domain contracts, and compliant manifest declarations.
   - Phases 2, 4, 5, 6, 7 incrementally add `AudioRecord` + microphone foreground service + Room persistence, Keystore pairing credentials, WorkManager upload sync, WebRTC Opus publishing, and OS-compliant scheduling.

2. **Web Dashboard (`web-dashboard/`)**
   - Responsive React + TypeScript + Vite SPA (PWA delivery in Phase 3).
   - Phase 1 establishes the 6-view navigation shell, backend health probe, and audio storage estimator.

3. **Backend (`backend/`)**
   - Python FastAPI service backed by PostgreSQL 16 via SQLAlchemy 2.0 and Alembic.
   - Phase 1 establishes configuration, health/spec endpoints, all 7 relational tables (`users`, `devices`, `pairing_sessions`, `recording_sessions`, `schedules`, `upload_jobs`, `audit_events`), and migration `0001_initial_schema`.

4. **Infrastructure (`infrastructure/`)**
   - Docker Compose for local PostgreSQL 16 and backend containerization, plus `env.example` templates.
