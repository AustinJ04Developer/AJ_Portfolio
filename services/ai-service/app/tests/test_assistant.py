from fastapi.testclient import TestClient
from app.main import app, answer_grounded_locally

client = TestClient(app)


def test_health():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.json()["status"] == "UP"


def test_grounded_local_answering():
    sample = {
        "profile": {"displayName": "[YOUR NAME]", "headline": "Architect"},
        "skills": [{"name": "Java 21 & Spring Boot", "category": "Backend"}],
        "projects": [{"title": "Project Alpha", "category": "Full-Stack"}],
        "certifications": [],
    }
    answer = answer_grounded_locally("What Java skills are listed?", sample)
    assert "Java 21 & Spring Boot" in answer
