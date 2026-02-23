# DevOps Internal Application

Internal application scaffold with a **FastAPI backend** and a **JavaScript frontend** powered by **Vite**, **Tailwind CSS**, **Babel**, and **Jest**.

## Stack

### Backend
- FastAPI (Python API framework)
- Uvicorn (ASGI server)
- Pytest (test runner)

### Frontend
- JavaScript (no TypeScript)
- Vite (build tooling + dev server)
- Tailwind CSS (utility-first styling)
- Babel (transpilation for test/runtime compatibility)
- Jest (unit testing)

## Repository structure

```text
.
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py
│   ├── tests/
│   │   └── test_main.py
│   ├── requirements-dev.txt
│   └── requirements.txt
├── web/
│   ├── babel.config.cjs
│   ├── index.html
│   ├── jest.config.cjs
│   ├── package.json
│   ├── postcss.config.cjs
│   ├── src/
│   │   ├── app.js
│   │   ├── main.js
│   │   ├── styles.css
│   │   └── __tests__/
│   │       └── app.test.js
│   ├── tailwind.config.cjs
│   └── vite.config.js
├── LICENSE
└── README.md
```

## Quickstart

### Backend (FastAPI)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

Backend API: `http://localhost:8000`

### Frontend (Vite + Tailwind)

```bash
cd web
npm install
npm run dev
```

Frontend app: `http://localhost:5173`

## Testing

### Backend tests (Pytest)

```bash
cd backend
pytest
```

### Frontend tests (Jest)

```bash
cd web
npm test
```

## First work item

- [x] Create a web app scaffold with project-level documentation.
- [x] Align scaffold with required stack:
  - FastAPI + Pytest (backend)
  - JavaScript + Vite + Tailwind + Babel + Jest (frontend)
