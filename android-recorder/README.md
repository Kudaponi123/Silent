# FIELDREC Android Recorder (Phase 1 Foundation Shell)

Native Kotlin + Jetpack Compose application shell for Android.

## Phase 1 Scope

- Single-activity Compose setup (`MainActivity`, `FieldRecNavHost`, `FieldRecTheme`)
- `HomeViewModel` (`StateFlow<HomeUiState>`) and domain contracts (`DeviceStatus`, `RemoteCommandAction`, `AudioProfile`)
- Shell screens:
  - `RecorderHomeScreen` (readiness summary, audio defaults, disabled Phase 2 recording button)
  - `OnboardingConsentScreen` (privacy & consent commitments)
  - `PairingStatusScreen` (endpoint display, Phase 4 pairing placeholder)
  - `SettingsScreen` (version, backend endpoint, audio defaults)
- Compliant `AndroidManifest.xml` declarations without stealth or background-bypass behavior

## Build & Test

1. Open `android-recorder/` in Android Studio (JDK 17, Android SDK 35).
2. Let Gradle sync, or run from CLI with `ANDROID_HOME` configured:

```bash
gradle assembleDebug testDebugUnitTest
```

To point a physical Android device to your local FastAPI backend on the same LAN, override `fieldrec.backendBaseUrl` in `gradle.properties` or pass `-Pfieldrec.backendBaseUrl=http://<LAN_IP>:8000/api/v1`.
