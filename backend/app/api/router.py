from fastapi import APIRouter

from app.api.health import router as health_router
from app.devices.client_builds import router as client_builds_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(client_builds_router)
