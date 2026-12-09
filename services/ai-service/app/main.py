import os
from typing import Any
import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

SPRING_API_BASE = os.getenv("SPRING_INTERNAL_API_URL", "http://localhost:8080/api/v1")
AI_API_KEY = os.getenv("AI_API_KEY", "")
AI_MODEL = os.getenv("AI_MODEL", "gpt-4o-mini")
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()]

app = FastAPI(title="NEXUS AI Portfolio Assistant", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class QueryRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=1000)


class QueryResponse(BaseModel):
    answer: str
    grounded: bool = True


async def fetch_published_portfolio() -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=5.0) as client:
        res = await client.get(f"{SPRING_API_BASE}/public/portfolio")
        res.raise_for_status()
        return res.json()


def answer_grounded_locally(question: str, data: dict[str, Any]) -> str:
    q = question.lower()
    profile = data.get("profile") or {}
    skills = data.get("skills") or []
    projects = data.get("projects") or []
    certs = data.get("certifications") or []

    if any(k in q for k in ("skill", "tech", "stack", "java", "python", "react")):
        if not skills:
            return "No published skills are currently configured in the portfolio."
        names = ", ".join(f"{s.get('name')} ({s.get('category')})" for s in skills)
        return f"Published technologies in the Technology Nexus: {names}."

    if any(k in q for k in ("project", "work", "build", "architecture")):
        if not projects:
            return "No published projects are currently listed."
        summary = "; ".join(f"{p.get('title')} [{p.get('category')}]" for p in projects)
        return f"Published projects: {summary}."

    if any(k in q for k in ("cert", "credential", "award")):
        if not certs:
            return "No published certifications are currently listed."
        summary = "; ".join(f"{c.get('title')} ({c.get('issuingOrganization')})" for c in certs)
        return f"Published certifications: {summary}."

    owner = profile.get("displayName", "the portfolio owner")
    headline = profile.get("headline", "")
    return f"Portfolio summary for {owner} ({headline}). Ask about published skills, projects, or certifications."


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"service": "nexus-ai-service", "status": "UP"}


@app.post("/api/v1/assistant/query", response_model=QueryResponse)
async def query_assistant(payload: QueryRequest) -> QueryResponse:
    try:
        portfolio = await fetch_published_portfolio()
    except Exception:
        return QueryResponse(
            answer="The primary portfolio API is currently unreachable. Start Spring Boot on :8080 to enable live grounded answers.",
            grounded=False,
        )

    if AI_API_KEY and not AI_API_KEY.startswith("replace_with"):
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                llm_res = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {AI_API_KEY}"},
                    json={
                        "model": AI_MODEL,
                        "messages": [
                            {
                                "role": "system",
                                "content": (
                                    "You are the NEXUS Portfolio Assistant. Answer ONLY using the provided "
                                    "published portfolio JSON. Never invent achievements or personal details."
                                ),
                            },
                            {
                                "role": "user",
                                "content": f"Portfolio JSON: {portfolio}\n\nQuestion: {payload.question}",
                            },
                        ],
                        "temperature": 0.2,
                    },
                )
                if llm_res.is_success:
                    content = llm_res.json()["choices"][0]["message"]["content"]
                    return QueryResponse(answer=content, grounded=True)
        except Exception:
            pass

    return QueryResponse(answer=answer_grounded_locally(payload.question, portfolio), grounded=True)
