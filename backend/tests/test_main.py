from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_root_endpoint() -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "DevOps Internal Application API"}


def test_release_notes_endpoint() -> None:
    response = client.get("/api/release-notes")
    assert response.status_code == 200

    payload = response.json()
    assert "generated_at" in payload
    assert len(payload["items"]) == 3
    assert {item["id"] for item in payload["items"]} == {
        "sonarcloud",
        "jfrog",
        "azure-devops",
    }


def test_acknowledge_release_note() -> None:
    response = client.post(
        "/api/release-notes/sonarcloud/ack",
        json={"decision": "acknowledged_no_action"},
    )
    assert response.status_code == 200
    assert response.json()["review_status"] == "acknowledged_no_action"


def test_acknowledge_release_note_not_found() -> None:
    response = client.post(
        "/api/release-notes/not-a-tool/ack",
        json={"decision": "acknowledged_no_action"},
    )
    assert response.status_code == 404
