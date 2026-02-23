from datetime import UTC, datetime
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="DevOps Internal Application API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ReleaseNote(BaseModel):
    id: str
    tool_name: str
    version: str
    published_at: str
    summary: str
    highlights: list[str]
    source_url: str
    review_status: Literal["pending", "acknowledged_no_action", "work_item_raised"]


class ReleaseNotesResponse(BaseModel):
    generated_at: str
    items: list[ReleaseNote]


class AcknowledgeRequest(BaseModel):
    decision: Literal["acknowledged_no_action", "work_item_raised"]


_RELEASE_NOTES: list[ReleaseNote] = [
    ReleaseNote(
        id="sonarcloud",
        tool_name="SonarCloud Release Notes",
        version="February 2026 Update",
        published_at="2026-02-12",
        summary="Quality profile updates and improved pull request decoration reliability.",
        highlights=[
            "New quality gate conditions for reliability and maintainability.",
            "Faster pull request checks on large monorepos.",
            "Expanded rule descriptions to simplify remediation decisions.",
        ],
        source_url="https://sonarcloud.io/changelog",
        review_status="pending",
    ),
    ReleaseNote(
        id="jfrog",
        tool_name="JFrog Artifactory Platform Release Notes",
        version="7.104.x",
        published_at="2026-02-05",
        summary="Repository management improvements and enhanced access token controls.",
        highlights=[
            "Improved repository replication troubleshooting visibility.",
            "Access token policy controls expanded for service identities.",
            "Performance improvements for metadata-heavy artifact searches.",
        ],
        source_url="https://jfrog.com/help/r/jfrog-release-information",
        review_status="pending",
    ),
    ReleaseNote(
        id="azure-devops",
        tool_name="Azure DevOps Release Notes",
        version="Sprint 250",
        published_at="2026-02-10",
        summary="Pipeline and boards usability updates with improved auditability.",
        highlights=[
            "Pipeline run summaries now include richer environment diagnostics.",
            "Boards filtering and saved views have improved responsiveness.",
            "Audit events expanded for release approvals and policy changes.",
        ],
        source_url="https://learn.microsoft.com/azure/devops/release-notes/",
        review_status="pending",
    ),
]

_REVIEW_STATE: dict[str, Literal["pending", "acknowledged_no_action", "work_item_raised"]] = {
    item.id: item.review_status for item in _RELEASE_NOTES
}


def _with_review_state(item: ReleaseNote) -> ReleaseNote:
    return item.model_copy(update={"review_status": _REVIEW_STATE[item.id]})


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "DevOps Internal Application API"}


@app.get("/api/release-notes", response_model=ReleaseNotesResponse)
def get_release_notes() -> ReleaseNotesResponse:
    items = [_with_review_state(item) for item in _RELEASE_NOTES]
    return ReleaseNotesResponse(
        generated_at=datetime.now(UTC).isoformat(),
        items=items,
    )


@app.post("/api/release-notes/{note_id}/ack", response_model=ReleaseNote)
def acknowledge_release_note(note_id: str, payload: AcknowledgeRequest) -> ReleaseNote:
    if note_id not in _REVIEW_STATE:
        raise HTTPException(status_code=404, detail="Release note not found")

    _REVIEW_STATE[note_id] = payload.decision

    matched = next(item for item in _RELEASE_NOTES if item.id == note_id)
    return _with_review_state(matched)
