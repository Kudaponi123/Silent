import hashlib
import secrets
from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.models import ClientBuild
from app.database.session import get_db

router = APIRouter(prefix="/client-builds", tags=["client-builds"])


class ClientBuildCreate(BaseModel):
    client_name: str = Field(min_length=2, max_length=120)
    target_device_label: str = Field(min_length=2, max_length=120)
    backend_base_url: str = Field(min_length=8, max_length=512)
    audio_profile: str = Field(default="WAV_48K_MONO", pattern="^(WAV_48K_MONO|WAV_44K_MONO|AAC_128K)$")
    wifi_only_upload: bool = True


class ClientBuildResponse(BaseModel):
    id: UUID
    client_name: str
    target_device_label: str
    backend_base_url: str
    audio_profile: str
    wifi_only_upload: bool
    status: str
    created_at: datetime
    revoked_at: datetime | None = None
    bootstrap_pairing_code: str | None = None
    gradle_command: str


def _build_gradle_command(
    backend_base_url: str,
    client_name: str,
    audio_profile: str,
    pairing_code: str | None = None,
) -> str:
    safe_url = backend_base_url.replace('"', "")
    safe_client = client_name.replace('"', "")
    cmd = (
        f'./gradlew assembleDebug '
        f'-Pfieldrec.backendBaseUrl="{safe_url}" '
        f'-Pfieldrec.clientName="{safe_client}" '
        f'-Pfieldrec.defaultAudioProfile="{audio_profile}"'
    )
    if pairing_code:
        cmd += f' -Pfieldrec.bootstrapPairingCode="{pairing_code}"'
    return cmd


@router.get("", response_model=list[ClientBuildResponse])
def list_client_builds(db: Session = Depends(get_db)) -> list[ClientBuildResponse]:
    rows = db.scalars(select(ClientBuild).order_by(ClientBuild.created_at.desc())).all()
    return [
        ClientBuildResponse(
            id=row.id,
            client_name=row.client_name,
            target_device_label=row.target_device_label,
            backend_base_url=row.backend_base_url,
            audio_profile=row.audio_profile,
            wifi_only_upload=row.wifi_only_upload,
            status=row.status,
            created_at=row.created_at,
            revoked_at=row.revoked_at,
            bootstrap_pairing_code=None,
            gradle_command=_build_gradle_command(
                row.backend_base_url,
                row.client_name,
                row.audio_profile,
            ),
        )
        for row in rows
    ]


@router.post("", response_model=ClientBuildResponse, status_code=status.HTTP_201_CREATED)
def create_client_build(
    payload: ClientBuildCreate,
    db: Session = Depends(get_db),
) -> ClientBuildResponse:
    raw_code = f"FRC-{secrets.token_hex(4).upper()}"
    code_hash = hashlib.sha256(raw_code.encode("utf-8")).hexdigest()

    record = ClientBuild(
        client_name=payload.client_name.strip(),
        target_device_label=payload.target_device_label.strip(),
        backend_base_url=payload.backend_base_url.strip().rstrip("/"),
        audio_profile=payload.audio_profile,
        wifi_only_upload=payload.wifi_only_upload,
        pairing_code_hash=code_hash,
        status="READY_TO_BUILD",
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return ClientBuildResponse(
        id=record.id,
        client_name=record.client_name,
        target_device_label=record.target_device_label,
        backend_base_url=record.backend_base_url,
        audio_profile=record.audio_profile,
        wifi_only_upload=record.wifi_only_upload,
        status=record.status,
        created_at=record.created_at,
        revoked_at=record.revoked_at,
        bootstrap_pairing_code=raw_code,
        gradle_command=_build_gradle_command(
            record.backend_base_url,
            record.client_name,
            record.audio_profile,
            raw_code,
        ),
    )


@router.delete("/{build_id}", response_model=ClientBuildResponse)
def revoke_client_build(build_id: UUID, db: Session = Depends(get_db)) -> ClientBuildResponse:
    record = db.get(ClientBuild, build_id)
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client build not found")

    record.status = "REVOKED"
    record.revoked_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(record)

    return ClientBuildResponse(
        id=record.id,
        client_name=record.client_name,
        target_device_label=record.target_device_label,
        backend_base_url=record.backend_base_url,
        audio_profile=record.audio_profile,
        wifi_only_upload=record.wifi_only_upload,
        status=record.status,
        created_at=record.created_at,
        revoked_at=record.revoked_at,
        bootstrap_pairing_code=None,
        gradle_command=_build_gradle_command(
            record.backend_base_url,
            record.client_name,
            record.audio_profile,
        ),
    )
