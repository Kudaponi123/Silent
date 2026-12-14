from datetime import datetime
from enum import StrEnum
from uuid import UUID
from pydantic import BaseModel


class DeviceStatus(StrEnum):
    ONLINE = "ONLINE"
    OFFLINE = "OFFLINE"
    READY = "READY"
    RECORDING = "RECORDING"
    SYNCING = "SYNCING"
    NEEDS_ATTENTION = "NEEDS_ATTENTION"


class RemoteCommandAction(StrEnum):
    GET_STATUS = "GET_STATUS"
    START_USER_AUTHORIZED_SESSION = "START_USER_AUTHORIZED_SESSION"
    STOP_SESSION = "STOP_SESSION"
    UPDATE_AUDIO_SETTINGS = "UPDATE_AUDIO_SETTINGS"
    SYNC_SCHEDULES = "SYNC_SCHEDULES"
    REQUEST_UPLOAD_SYNC = "REQUEST_UPLOAD_SYNC"


class RemoteCommandEnvelope(BaseModel):
    command_id: UUID
    device_id: UUID
    action: RemoteCommandAction
    issued_at: datetime
    expires_at: datetime
