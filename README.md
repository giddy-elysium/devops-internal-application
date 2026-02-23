# DevOps Internal Application

Internal application scaffold with:
- FastAPI backend
- JavaScript frontend powered by Vite + Tailwind + Babel + Jest

## Tech stack

### Backend
- FastAPI
- Uvicorn
- Pytest

### Frontend
- JavaScript (no TypeScript)
- Vite
- Tailwind CSS
- Babel
- Jest

## Repository structure

```text
.
|-- backend/
|   |-- app/
|   |   |-- __init__.py
|   |   `-- main.py
|   |-- tests/
|   |   `-- test_main.py
|   |-- requirements-dev.txt
|   `-- requirements.txt
|-- web/
|   |-- babel.config.cjs
|   |-- index.html
|   |-- jest.config.cjs
|   |-- package.json
|   |-- postcss.config.cjs
|   |-- tailwind.config.cjs
|   |-- vite.config.js
|   `-- src/
|       |-- app.js
|       |-- main.js
|       |-- styles.css
|       `-- __tests__/
|           `-- app.test.js
|-- LICENSE
`-- README.md
```

## Prerequisites

- Python 3.11+
- Node.js 24 LTS+ (includes npm)

On Windows, if you install Node during the session and `npm` is still "not recognized", open a new terminal and retry.

## Local setup and run

Use two terminals so backend and frontend can run together.

### 1) Backend (FastAPI)

#### Windows PowerShell
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

#### macOS/Linux
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URLs:
- API root: `http://127.0.0.1:8000/`
- Health check: `http://127.0.0.1:8000/health`

### 2) Frontend (Vite)

```bash
cd web
npm install
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Frontend URL:
- `http://127.0.0.1:5173`

## Tests

### Backend tests
```bash
cd backend
python -m pytest
```

### Frontend tests
```bash
cd web
npm test -- --runInBand
```

## Verified working (local)

The following were executed successfully:
- Backend tests: `2 passed`
- Backend server responded:
  - `GET /health -> {"status":"ok"}`
  - `GET / -> {"message":"DevOps Internal Application API"}`
- Frontend tests: `1 passed`
- Frontend dev server returned HTTP 200 on `http://127.0.0.1:5173`
