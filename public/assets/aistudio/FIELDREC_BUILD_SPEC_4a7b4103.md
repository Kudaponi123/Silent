# FIELDREC — Product & Engineering Build Specification

**Version:** 1.0  
**Status:** Blueprint / implementation specification  
**Target:** Google AI Studio as the coding assistant, with local development and testing  
**Product type:** Consent-based Android field audio recorder + remote web dashboard

---

## 1. Product vision

FIELDREC turns an Android phone into a portable field-audio recording endpoint. The Android device captures and stores audio. A responsive web dashboard, accessible from a computer, tablet, or another phone, is used to manage authorized devices, configure recording sessions, monitor live audio, schedule eligible recordings, and manage cloud uploads.

The product must support:

- Live audio monitoring over local Wi-Fi or the internet.
- Local recording that continues during temporary network loss, while the Android recording service remains active.
- Automatic cloud synchronization when connectivity returns.
- Remote configuration of audio settings and recording schedules.
- One-time initial device pairing, with trusted-device reconnection until credentials are revoked or expire.
- A recording library with playback, download, and synchronization status.
- Multiple Android recorder devices as a future expansion, while the first MVP may target one device.

**Core architecture decision:** Android must be a native application. The dashboard should be a responsive web application/PWA. A backend handles authentication, device control, metadata, signaling, and cloud storage integration.

## 2. Critical Android and privacy constraints

FIELDREC is for recording with the informed authorization of the device owner and any people whose conversations or audio are being recorded where consent is legally required.

These requirements are non-negotiable:

1. Do not implement covert recording, stealth mode, hidden microphone access, or methods to remove or bypass Android microphone indicators.
2. Do not suppress, hide, or tamper with Android-required foreground-service notifications.
3. Show a clear recording state in the Android app and provide a readily accessible stop control.
4. Request Android microphone permission through the normal runtime permission flow.
5. Use a microphone foreground service with the correct service type and permissions for the target Android version.
6. Respect Android restrictions on starting microphone foreground services while the app is in the background.
7. Do not promise recording after force-stop, permission revocation, device reboot, OS process termination, or other conditions where Android does not permit the service to run.
8. Trusted-device pairing remembers authorization for the dashboard; it does **not** grant permanent microphone permission or bypass Android's recording rules.
9. If a remote start command cannot legally or technically start a session, return a clear reason and require the necessary user action on the Android device.
10. Keep an audit trail of pairing, remote commands, recording sessions, schedule changes, uploads, downloads, and deletion.

The desired user experience is **one-time setup and pairing**, followed by remote management whenever the Android app/service is in a valid, ready state. It is not a promise of invisible or unrestricted always-on recording.

## 3. Primary user flows

### 3.1 First-time setup and pairing

1. Install FIELDREC on Android.
2. Open the app and complete an onboarding explanation.
3. Request microphone permission.
4. Request notification permission where applicable.
5. Explain the persistent recording notification and Android microphone privacy indicator.
6. Run a microphone test.
7. Configure default audio quality and local storage behavior.
8. Generate a short-lived, single-use pairing QR code or code.
9. Open the dashboard on a computer or other device and sign in.
10. Scan/enter the pairing code.
11. Confirm the pairing on Android.
12. Store credentials securely using Android Keystore.
13. Show the device as paired and report its actual readiness state.

After this setup, the dashboard may reconnect to the trusted Android device without repeating pairing, until the device is revoked, credentials expire, or security requires re-authentication.

### 3.2 Daily remote operation

From the dashboard, an authorized user can:

- View Android online/offline/ready/recording status.
- View battery, storage, network, app version, and last-seen information where available.
- Configure audio quality before a session.
- Request a live session when Android is eligible to start it.
- Listen to live audio from the dashboard during an authorized session.
- Stop an active session.
- Create, edit, enable, disable, and delete schedules.
- Configure cloud synchronization policy.
- Browse, play, download, and delete authorized recordings.

Every remote command must receive an explicit success or failure response. The dashboard must not display a successful start if Android has not confirmed that recording actually began.

### 3.3 Offline recording and later upload

1. Android records locally while its recording service is validly active.
2. Audio is written in recoverable segments.
3. Each segment and recording session receives a unique identifier.
4. Upload jobs remain queued while offline.
5. When connectivity returns, the app resumes pending uploads.
6. The backend verifies file size and SHA-256 checksum.
7. The dashboard updates the upload state.
8. Keep the local original until cloud verification succeeds and the configured retention policy permits deletion.

## 4. System architecture

```text
                 ┌─────────────────────────────┐
                 │       WEB DASHBOARD         │
                 │ React + TypeScript + PWA    │
                 │                             │
                 │ Devices / Live / Schedule   │
                 │ Library / Settings          │
                 └──────────────┬──────────────┘
                                │ HTTPS / WSS
                                ▼
                 ┌─────────────────────────────┐
                 │          BACKEND            │
                 │ FastAPI + PostgreSQL        │
                 │                             │
                 │ Auth / Device API           │
                 │ Commands / Metadata         │
                 │ WebSocket / Signaling       │
                 │ Upload coordination        │
                 └───────┬─────────────┬───────┘
                         │             │
              WebRTC     │             │ Object storage API
              DTLS-SRTP  │             ▼
                         │      ┌─────────────────────┐
                         │      │ PRIVATE CLOUD       │
                         │      │ OBJECT STORAGE      │
                         │      │ Audio files         │
                         │      └─────────────────────┘
                         ▼
              ┌─────────────────────────────┐
              │       ANDROID RECORDER      │
              │ Kotlin + Jetpack Compose    │
              │                             │
              │ AudioRecord / Audio Engine  │
              │ Foreground Recording Svc    │
              │ Room / Local Audio Files    │
              │ Scheduler / Upload Queue   │
              │ WebRTC Publisher            │
              │ Android Keystore            │
              └─────────────────────────────┘
```

### 4.1 Android application responsibilities

- Onboarding, permissions, and consent explanation.
- Audio capture and encoding.
- Microphone foreground service and required visible notification.
- Recording state and stop control.
- Local audio segment writing.
- Room database for recording metadata, schedules, and upload queue.
- Local schedule cache and eligible execution.
- Secure device credentials using Android Keystore.
- Upload queue, retry, and checksum handling.
- WebRTC audio publishing for live monitoring.
- Device heartbeat and connection state.
- Remote command validation against user authorization, permission state, and Android OS restrictions.

### 4.2 Web dashboard responsibilities

- User authentication.
- QR/code-based device pairing.
- Trusted-device list, rename, and revocation.
- Device status and readiness reasons.
- Live audio player and connection quality.
- Remote session controls.
- Schedule editor.
- Recording library and audio player.
- Cloud sync status and upload policy.
- Audit history and account settings.

### 4.3 Backend responsibilities

- Authentication and authorization.
- Device pairing and token lifecycle.
- Device heartbeat and status.
- Authenticated command routing.
- Schedule persistence and delivery.
- WebSocket signaling/control.
- WebRTC signaling coordination.
- Upload session management.
- Recording metadata.
- Private object-storage integration.
- Short-lived signed download URLs.
- Audit events.

## 5. Recommended technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Android language | Kotlin | Native Android development |
| Android UI | Jetpack Compose | Native screens |
| Android architecture | MVVM + Repository | Maintainable app structure |
| Audio capture | Android AudioRecord | Microphone input |
| Background recording | Microphone Foreground Service | OS-compliant active recording |
| Local database | Room | Metadata, schedules, upload queue |
| Secure credentials | Android Keystore | Device credentials |
| Background sync | WorkManager | Deferred uploads and sync |
| Web dashboard | React + TypeScript + Vite | Cross-device control panel |
| Dashboard delivery | PWA | Browser access and installability |
| Live audio | WebRTC | Real-time audio transport |
| Backend | Python + FastAPI | REST APIs and application logic |
| Realtime control | WebSocket | Commands, events, status |
| Database | PostgreSQL | Users, devices, schedules, metadata |
| Audio storage | S3-compatible private object storage | Audio file archive |
| WebRTC traversal | STUN/TURN | Connectivity across networks |

Do not expose storage secrets or backend service-role keys in Android or browser code. Use environment variables and server-side secrets.

## 6. Audio behavior and defaults

Initial defaults:

| Setting | Default |
|---|---|
| Archive format | WAV PCM |
| Sample rate | 48,000 Hz |
| Bit depth | 16-bit |
| Channels | Mono |
| Live codec | Opus |
| Live target bitrate | 64 kbps |
| Optional compressed archive | AAC, 128 kbps |

The app must check actual device capabilities. Do not claim a microphone, Bluetooth input, codec, or sample rate is supported until verified on the target device.

Approximate WAV storage for mono 48 kHz / 16-bit PCM is 5.76 MB per minute, or 345.6 MB per hour, excluding small container overhead. Show a storage estimate before long sessions.

### 6.1 Recording file handling

- Write audio in recoverable segments.
- Use unique recording and segment IDs.
- Finalize WAV headers correctly.
- Persist metadata as the recording progresses.
- Detect interrupted or incomplete files.
- Mark partial recordings clearly instead of silently treating them as complete.
- Never delete the local original before cloud verification.

### 6.2 Live monitoring

- Use WebRTC with Opus for live audio.
- Use authenticated WebSocket signaling.
- Configure STUN and TURN for networks where direct peer connectivity fails.
- Show connection state and latency/quality metrics where measurable.
- A live session must correspond to a visible, authorized recording state on Android.
- Live monitoring may run alongside local archival recording if the device has sufficient resources and the audio engine supports it.

## 7. Scheduling and Android execution policy

The dashboard should support:

- One-time schedules.
- Repeating schedules.
- Start time and stop time.
- Timezone selection.
- Enable/disable.
- Schedule name and notes.
- Audio profile selection.
- Cloud upload policy.

Schedules must be synchronized to Android so that the device can retain them during temporary network loss.

However, Android may restrict starting microphone foreground services from the background. The implementation must:

1. Evaluate the Android version and app state.
2. Use an appropriate user-visible armed/ready flow.
3. Use the correct foreground-service type and permissions.
4. Show a readiness state and explain any action required.
5. Never bypass background-start restrictions.
6. Report a missed or blocked schedule with a reason.
7. Test behavior on the actual target Android device.

Do not promise a schedule will start after reboot, force-stop, permission revocation, or other OS-restricted conditions without a verified, compliant implementation.

## 8. Device pairing, trust, and remote command security

### 8.1 Pairing

- Android creates a short-lived, single-use pairing token.
- Store only a hash of the pairing token on the backend where applicable.
- Dashboard submits the token after the user signs in.
- Android requires explicit confirmation for initial pairing.
- Backend binds the device to the authenticated user.
- Device credentials are stored securely on Android.
- Allow token rotation and revocation.

### 8.2 Trusted device behavior

Trusted status means the dashboard may reconnect without repeating initial pairing. It does not mean:

- Microphone permission is permanent.
- The app can ignore Android service restrictions.
- The microphone can be activated invisibly.
- The app can record after force-stop.
- A revoked or expired credential remains valid.

### 8.3 Remote command contract

Every command should include:

```json
{
  "command_id": "uuid",
  "device_id": "uuid",
  "action": "GET_STATUS",
  "issued_at": "ISO-8601 timestamp",
  "expires_at": "ISO-8601 timestamp"
}
```

Allowed initial actions:

- `GET_STATUS`
- `START_USER_AUTHORIZED_SESSION`
- `STOP_SESSION`
- `UPDATE_AUDIO_SETTINGS`
- `SYNC_SCHEDULES`
- `REQUEST_UPLOAD_SYNC`

Command rules:

- Reject expired commands.
- Reject commands from unauthorized or revoked accounts/devices.
- Validate device state before execution.
- Reject a start request if microphone permission is missing or Android does not permit the service to start.
- Do not silently activate microphone capture.
- Return an explicit result and reason.
- Record the command and outcome in the audit log.

## 9. Suggested database model

### users

- `id`
- `email`
- `auth_provider_id`
- `created_at`

### devices

- `id`
- `user_id`
- `device_name`
- `platform`
- `app_version`
- `last_seen_at`
- `status`
- `revoked_at`
- `created_at`

### pairing_sessions

- `id`
- `user_id`
- `pairing_code_hash`
- `expires_at`
- `consumed_at`
- `created_at`

### recording_sessions

- `id`
- `device_id`
- `started_at`
- `ended_at`
- `status`
- `format`
- `sample_rate_hz`
- `channels`
- `local_file_id`
- `cloud_object_key`
- `checksum_sha256`

### schedules

- `id`
- `device_id`
- `name`
- `start_time`
- `end_time`
- `timezone`
- `repeat_rule`
- `enabled`
- `created_at`
- `updated_at`

### upload_jobs

- `id`
- `recording_session_id`
- `status`
- `bytes_uploaded`
- `total_bytes`
- `retry_count`
- `last_error`
- `verified_at`

### audit_events

- `id`
- `user_id`
- `device_id`
- `event_type`
- `result`
- `created_at`
- `metadata_json`

Use UUIDs, foreign keys, indexes, migrations, and appropriate retention rules. Enforce per-user/per-device authorization in every backend query; do not rely only on frontend filtering.

## 10. API outline

### Authentication

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`

### Devices

- `POST /api/v1/devices/pairing-sessions`
- `POST /api/v1/devices/pair`
- `GET /api/v1/devices`
- `GET /api/v1/devices/{device_id}`
- `DELETE /api/v1/devices/{device_id}`

### Commands and realtime

- `POST /api/v1/devices/{device_id}/commands`
- `WS /api/v1/devices/{device_id}/control`
- `WS /api/v1/webrtc/signaling`

### Recordings

- `POST /api/v1/recordings`
- `PATCH /api/v1/recordings/{recording_id}`
- `GET /api/v1/recordings`
- `GET /api/v1/recordings/{recording_id}`

### Schedules

- `GET /api/v1/devices/{device_id}/schedules`
- `POST /api/v1/devices/{device_id}/schedules`
- `PATCH /api/v1/schedules/{schedule_id}`
- `DELETE /api/v1/schedules/{schedule_id}`

### Uploads

- `POST /api/v1/uploads`
- `POST /api/v1/uploads/{upload_id}/complete`
- `GET /api/v1/uploads/{upload_id}`

All endpoints must validate authentication, authorization, payload schemas, ownership, and rate limits. Use pagination for lists.

## 11. Dashboard UI specification

The dashboard should be minimal, professional, and operational rather than decorative. Use a clear hierarchy, restrained colors, readable typography, and responsive layouts.

### Pages

1. **Overview**
   - Connected device count.
   - Current recording state.
   - Recent sessions.
   - Upload queue and storage summary.
   - Alerts requiring attention.

2. **Devices**
   - Device list.
   - Pair device.
   - Device detail.
   - Last seen, battery, storage, connection, app version.
   - Permission/readiness status.
   - Revoke device.

3. **Live Monitor**
   - Live audio player.
   - Audio level meter.
   - Connection state and quality.
   - Session timer.
   - Clear stop control.
   - Recording/consent status.

4. **Scheduler**
   - Schedule list/calendar.
   - Create/edit schedule.
   - Repeat settings.
   - Timezone.
   - Device readiness warnings.
   - Last execution result.

5. **Recording Library**
   - Recording list.
   - Filter by device/date/status.
   - Playback.
   - Download.
   - Rename.
   - Delete with confirmation.
   - Local/cloud sync state.

6. **Settings**
   - Account.
   - Audio defaults.
   - Cloud storage policy.
   - Wi-Fi-only upload option.
   - Data retention.
   - Privacy and audit log.

### Device status vocabulary

- `ONLINE`: backend connection is available.
- `OFFLINE`: device is not currently reachable.
- `READY`: device is online and reports that a session can be started under current OS conditions.
- `RECORDING`: Android confirms an active recording session.
- `SYNCING`: files are uploading.
- `NEEDS_ATTENTION`: permission, storage, service, or OS condition needs user action.

Do not infer `RECORDING` from a command being sent. Only set it after Android confirms actual capture.

## 12. Project structure

Use a monorepo:

```text
FIELDREC/
├── android-recorder/
│   ├── app/
│   └── README.md
├── web-dashboard/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── dashboard/
│   │   ├── devices/
│   │   ├── live-monitor/
│   │   ├── recordings/
│   │   ├── scheduler/
│   │   ├── settings/
│   │   └── services/
│   └── README.md
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── devices/
│   │   ├── recordings/
│   │   ├── scheduler/
│   │   ├── signaling/
│   │   ├── storage/
│   │   └── database/
│   ├── migrations/
│   └── README.md
├── infrastructure/
│   ├── docker-compose.yml
│   └── env.example
├── docs/
│   ├── architecture.md
│   ├── api-contract.md
│   ├── privacy-and-consent.md
│   └── testing-plan.md
└── README.md
```

## 13. Implementation roadmap

Build incrementally. Do not generate the entire production application in one pass.

### Phase 1 — Foundation

Deliverables:

- Monorepo setup.
- Android Kotlin/Compose application shell.
- React + TypeScript + Vite dashboard shell.
- FastAPI backend shell.
- PostgreSQL configuration and first migration.
- Environment variable example.
- Local development instructions.

Acceptance criteria:

- Android project builds.
- Dashboard starts locally.
- Backend health endpoint responds.
- Database migration succeeds.
- No real secrets are committed.

### Phase 2 — Android local recorder

Deliverables:

- Permission/onboarding flow.
- AudioRecord capture.
- Microphone foreground service.
- Required visible notification.
- In-app recording indicator and stop control.
- WAV segment writer.
- Room recording metadata.

Acceptance criteria:

- A test recording is created and plays correctly.
- Screen-lock behavior is tested on the target phone.
- Stop works.
- Permission denial is handled.
- Interrupted recordings are reported safely.

### Phase 3 — Dashboard and authentication

Deliverables:

- Responsive PWA.
- Sign-in.
- Protected routes.
- Device list UI.
- Recording library UI.

Acceptance criteria:

- Dashboard works on desktop and mobile browsers.
- Unauthenticated users cannot access protected data.

### Phase 4 — Pairing and remote control

Deliverables:

- QR/code pairing.
- Secure token lifecycle.
- WebSocket control channel.
- Device heartbeat.
- Audit events.
- Explicit command result model.

Acceptance criteria:

- Pair once and reconnect.
- Revoked device is rejected.
- Expired command is rejected.
- Remote start failure is reported honestly.
- Android confirms state before dashboard updates.

### Phase 5 — Cloud synchronization

Deliverables:

- Private object storage.
- Resumable/chunked upload.
- Retry queue.
- SHA-256 verification.
- Wi-Fi-only upload preference.
- Sync status in dashboard.

Acceptance criteria:

- Offline recording uploads after reconnection.
- Retry does not create duplicate recordings.
- Local file remains until verification succeeds.

### Phase 6 — Live monitoring

Deliverables:

- WebRTC signaling.
- Opus publishing.
- Dashboard playback.
- STUN/TURN configuration.
- Connection quality state.

Acceptance criteria:

- Authorized live session can be heard remotely.
- Network failure is reported.
- Stop ends the live session.
- No hidden microphone activation exists.

### Phase 7 — Scheduling

Deliverables:

- Schedule UI.
- Local schedule cache.
- Android scheduling integration.
- Timezone and recurrence support.
- Readiness and OS restriction handling.

Acceptance criteria:

- Eligible schedule runs at the configured time.
- Ineligible schedule reports why it did not run.
- Repeating schedules and timezone behavior are tested.
- No Android background restrictions are bypassed.

### Phase 8 — Hardening and release

Deliverables:

- Battery tests.
- Network interruption tests.
- Storage exhaustion tests.
- Security review.
- Crash recovery.
- Release APK.
- Deployment and backup guide.

Acceptance criteria:

- Test results are documented.
- No unresolved critical security issues.
- Release build installs.
- Core flows pass on the declared target device.

## 14. Test matrix

Test on a physical Android device, not only an emulator.

- Microphone permission granted and denied.
- Notification permission granted and denied where applicable.
- Screen on and screen locked.
- Wi-Fi connected.
- Mobile data connected.
- Network disconnected during recording.
- Network restored during upload.
- App process killed by OS.
- User force-stops the app.
- Device reboot.
- Low battery and battery optimization.
- Low storage.
- Microphone occupied by another app.
- Built-in microphone and supported Bluetooth input.
- Pairing token expired.
- Device revoked.
- Remote start rejected when OS restrictions apply.
- WebRTC direct connection and TURN relay.
- Audio file integrity and checksum.
- Long-duration recording and storage estimate.

For each test, record: device model, Android version, app build, steps, expected result, actual result, and `PASSED`, `FAILED`, or `NOT RUN`.

## 15. Google AI Studio build instructions

Use this document as the source of truth. Instruct the coding assistant:

> Act as a senior Android, WebRTC, backend, and full-stack engineer. Read this complete FIELDREC specification before writing code.
>
> Work phase by phase. Start with Phase 1 only. Do not generate the entire production system in one response.
>
> Create the monorepo structure and generate complete, runnable files for the Android Kotlin/Jetpack Compose app shell, React TypeScript Vite dashboard shell, FastAPI backend, PostgreSQL configuration, migrations, and local development instructions.
>
> Keep API contracts and data models consistent across all components. Use environment variable examples with placeholders, never real credentials. Include setup commands and manual verification steps.
>
> Do not implement microphone capture, live streaming, or remote recording in Phase 1. Do not use pseudocode in place of required files. Do not claim tests passed unless they were actually executed.
>
> After Phase 1, stop and report files created, commands to run, test results, known limitations, and the exact next phase. Ask before making breaking architectural changes.
>
> Follow all Android recording, notification, microphone-indicator, consent, and background-execution constraints in this specification. Never implement stealth recording or indicator bypasses.

### Prompt to use for each later phase

After Phase 1 has been reviewed and tested, request the next phase explicitly:

> Continue FIELDREC with Phase [NUMBER] only, following `FIELDREC_BUILD_SPEC.md`. Inspect the existing project first, preserve working behavior, implement complete files, run the available tests, and report PASSED, FAILED, or NOT RUN honestly. Do not rewrite unrelated modules. Stop when the phase acceptance criteria are addressed.

## 16. Open decisions before production deployment

These must be confirmed rather than guessed:

- Exact Android version and physical test phone.
- Cloud provider and hosting region.
- S3-compatible storage provider.
- Authentication provider.
- Whether the first release supports one or multiple recorder devices.
- Maximum recording duration.
- Data retention and deletion policy.
- Whether mobile-data uploads are allowed by default.
- Expected number of simultaneous live listeners.
- Budget for backend hosting, object storage, and TURN bandwidth.

## 17. Definition of done

FIELDREC MVP is complete only when:

- Android can record locally with a visible, OS-compliant recording state.
- The authorized dashboard can pair with and manage the Android device.
- Live audio monitoring works during a valid active session.
- Offline recordings synchronize and verify after connectivity returns.
- Scheduling respects Android execution restrictions and reports failures.
- Device revocation blocks future remote control.
- Recording history and audit events are available.
- Core acceptance tests have actual recorded results.
- Setup, deployment, backup, and recovery instructions are documented.

---

**Build principle:** first prove reliable local recording on the target Android phone; then add pairing and dashboard control; then cloud sync; then WebRTC live monitoring; and finally scheduling. This order reduces integration risk and ensures every phase produces a testable result.
