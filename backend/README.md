# FIELDREC Backend (Phase 1 Foundation)

Python + FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL backend service.

## Scope in Phase 1

- FastAPI application factory (`app/main.py`) with CORS and lifespan management
- Health endpoints (`GET /health` and `GET /api/v1/health`)
- Specification metadata endpoint (`GET /api/v1/meta/spec`)
- SQLAlchemy 2.0 ORM models (`app/database/models.py`) for all 7 core tables
- Initial Alembic PostgreSQL migration (`migrations/versions/0001_initial_schema.py`)

## Local Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Start PostgreSQL (for example via `docker compose -f ../infrastructure/docker-compose.yml up -d postgres`), then apply migrations:

```bash
alembic upgrade head
```

Run the development server:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Run tests:

```bash
pytest
```
