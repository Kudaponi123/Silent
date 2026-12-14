# FIELDREC API Contract (Phase 1 Implemented + Planned Outline)

## Implemented in Phase 1

- `GET /health` — Backend and PostgreSQL connectivity health probe (`status`: `ok` | `degraded`).
- `GET /api/v1/health` — Versioned health probe with identical schema.
- `GET /api/v1/meta/spec` — Returns specification audio defaults, `DeviceStatus` vocabulary, and `RemoteCommandAction` contract.

## Planned for Phases 3–7

- Auth (Phase 3): `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`
- Devices & Pairing (Phase 4): `POST /api/v1/devices/pairing-sessions`, `POST /api/v1/devices/pair`, `GET /api/v1/devices`, `GET /api/v1/devices/{device_id}`, `DELETE /api/v1/devices/{device_id}`
- Commands & Realtime (Phase 4 & 6): `POST /api/v1/devices/{device_id}/commands`, `WS /api/v1/devices/{device_id}/control`, `WS /api/v1/webrtc/signaling`
- Recordings (Phase 2 & 5): `POST /api/v1/recordings`, `PATCH /api/v1/recordings/{recording_id}`, `GET /api/v1/recordings`, `GET /api/v1/recordings/{recording_id}`
- Schedules (Phase 7): `GET /api/v1/devices/{device_id}/schedules`, `POST /api/v1/devices/{device_id}/schedules`, `PATCH /api/v1/schedules/{schedule_id}`, `DELETE /api/v1/schedules/{schedule_id}`
- Uploads (Phase 5): `POST /api/v1/uploads`, `POST /api/v1/uploads/{upload_id}/complete`, `GET /api/v1/uploads/{upload_id}`
