# FIELDREC Privacy, Consent & Android Compliance

FIELDREC is strictly for authorized, consent-based field recording.

## Non-Negotiable Principles

1. **No Stealth or Covert Capture**: Never hide microphone access, bypass Android privacy indicators, or suppress required foreground-service notifications.
2. **Normal Runtime Permissions**: `RECORD_AUDIO` and `POST_NOTIFICATIONS` must be requested transparently through standard Android runtime permission dialogs (Phase 2).
3. **Visible Recording State & Stop Control**: Active sessions must always present an in-app recording indicator and a persistent notification with an explicit stop control.
4. **Honest Readiness & OS Restrictions**: Trusted-device pairing only authorizes dashboard reconnection; it does not override Android background-start restrictions, force-stop, permission revocation, or reboot state.
5. **Auditability**: Pairing, remote commands, sessions, schedule changes, uploads, downloads, and deletions are recorded in `audit_events`.
