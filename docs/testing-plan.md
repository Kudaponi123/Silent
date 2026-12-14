# FIELDREC Testing Plan (Phase 1 Baseline)

For every test run, record: environment/device model, OS/runtime version, build version, steps, expected result, actual result, and `PASSED`, `FAILED`, or `NOT RUN`.

## Phase 1 Verification Checklist

1. **Web Dashboard**:
   - `npm run lint` (`tsc --noEmit`)
   - `npm run build` (`vite build`)
   - Manual browser check of all 6 navigation routes and Backend Health button
2. **FastAPI Backend**:
   - Python syntax compilation (`python3 -m py_compile ...`)
   - `pytest` (health endpoint, spec metadata endpoint, ORM metadata tables)
   - Live `GET /api/v1/health` check against PostgreSQL
3. **PostgreSQL & Alembic**:
   - `alembic upgrade head` against PostgreSQL 16
   - Verify all 7 tables exist (`users`, `devices`, `pairing_sessions`, `recording_sessions`, `schedules`, `upload_jobs`, `audit_events`)
4. **Android Recorder**:
   - `gradle assembleDebug`
   - `gradle testDebugUnitTest`

Physical Android device stress tests (screen lock, permissions, network drop, low storage, battery optimization, WebRTC TURN) begin in Phase 2 and continue through Phase 8.
