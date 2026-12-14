from datetime import datetime, timezone
from fastapi import APIRouter
from pydantic import BaseModel

from app.config import settings
from app.database.session import check_database_connectivity
from app.devices.schemas import DeviceStatus, RemoteCommandAction
from app.recordings.schemas import AudioDefaults

router = APIRouter()


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    environment: str
    phase: int
    database: str
    database_error: str | None = None
    timestamp: datetime


class SpecMetadataResponse(BaseModel):
    phase: int
    audio_defaults: AudioDefaults
    device_statuses: list[str]
    remote_command_actions: list[str]


@router.get("/health", response_model=HealthResponse, tags=["health"])
def get_health() -> HealthResponse:
    db_ok, db_error = check_database_connectivity()
    return HealthResponse(
        status="ok" if db_ok else "degraded",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        phase=1,
        database="connected" if db_ok else "unavailable",
        database_error=db_error,
        timestamp=datetime.now(timezone.utc),
    )


@router.get("/meta/spec", response_model=SpecMetadataResponse, tags=["metadata"])
def get_spec_metadata() -> SpecMetadataResponse:
    return SpecMetadataResponse(
        phase=1,
        audio_defaults=AudioDefaults(),
        device_statuses=[status.value for status in DeviceStatus],
        remote_command_actions=[action.value for action in RemoteCommandAction],
    )
