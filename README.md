# DevOps Internal Application

DevOps-first internal portal with:
- FastAPI backend APIs
- JavaScript frontend (Vite + Tailwind + Jest)

## What It Does

### 1) Welcome (DevOps Command Center)
- Landing page with DevOps-first messaging
- Quick tiles for current and upcoming capabilities

### 2) Monitoring (Release Notes Adoption)
- Reads release notes from backend API for:
  - SonarCloud
  - JFrog Artifactory SaaS (2026 entries)
  - Azure DevOps Services (Sprint 268 + Sprint 269)
- Review workflows:
  - Acknowledge release note
  - TODO placeholder button for raising a work item
- Optimization features:
  - Search filter
  - Tool filter
  - Status filter
  - Refresh button
  - Acknowledge all visible (filtered) notes
  - Summary stats (pending / acknowledged / work items)

### 3) Team Calendar
- Monthly calendar view
- Add, edit, delete events
- Event metadata:
  - Society
  - Event type
- Filter by society and event type
- Persistent data in browser `localStorage`

### 4) Teams
- Top controls:
  - All Teams count + filtering
  - Create Team
- Left-side team list actions:
  - Expand
  - Edit
  - Delete
- Expand one team into a full hierarchy view on the right
- Add members with:
  - Name
  - Role (optional)
  - Owner designation
  - Drag-and-drop image upload
- Team/member data persists in browser `localStorage`

### 5) Desk Booking
- Visual office layout with 3 selectable floors
- Interactive floor-plan diagram
- 20 hot desks per floor, click-to-book by date
- 1 permanent desk per floor (not bookable)
- 1 device room per floor with 3 bookable instruments
- Hoverable info icon behavior for desks and lab devices
- Color coding:
  - Green: available
  - Red: booked
  - Grey: permanent desk
- Hover cards with image + infographic for devices
- Direct jump to Asset Register
- Booking data persists in browser `localStorage`

### 6) Asset Register
- Draft instrument catalog
- Includes owner, serial/model, location, condition, and calibration date
- Linked from equipment rooms in Desk Booking

### 7) DORA Metrics
- DevOps performance snapshot cards:
  - Deployment frequency
  - Lead time for changes
  - Change failure rate
  - Mean time to restore
- Includes:
  - Pipeline SLO
  - Security vulnerability score

### 8) Project 3 Placeholder
- Reserved page for your next internal module

## Tech Stack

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

## Repository Structure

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
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|   `-- src/
|       |-- app.js
|       |-- main.js
|       |-- styles.css
|       `-- __tests__/
|           `-- app.test.js
|-- .gitignore
`-- README.md
```

## Prerequisites

- Python 3.11+
- Node.js 24 LTS+ (includes npm)

## Run Locally

Use two terminals.

### Backend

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
- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/health`

### Frontend

```bash
cd web
npm install
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Frontend URL:
- `http://127.0.0.1:5173`

## Testing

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

## Current Status

- Backend tests: passing
- Frontend tests: passing
- Local backend and frontend startup validated
