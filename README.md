# NEXUS — Beyond Digital

> Cosmic Technology Portfolio & Intelligent Portfolio Management Platform

NEXUS is a production-ready personal portfolio platform combining deep-space visual storytelling, futuristic holographic interfaces, and original Pokémon-inspired interaction mechanics (Awakening transformations, Bond synchronization, Legendary encounters, and strategic capability selection) backed by a Spring Boot CMS, PostgreSQL database, and FastAPI AI assistant.

---

## Environment Verified

- **Node.js**: v24.13.1 (`npm` 11.19.0)
- **Java**: 21.0.8 LTS
- **Python**: 3.14.3
- **Git**: 2.51.0
- **Docker**: 29.8.0

## Monorepo Structure

```text
Portfolio/
├── apps/
│   └── frontend/            # React + TypeScript + Vite + R3F + GSAP + Tailwind
├── services/
│   ├── spring-api/          # Java 21 + Spring Boot primary backend & CMS API
│   └── ai-service/          # Python 3.12+ FastAPI AI Portfolio Assistant
├── infrastructure/
│   ├── database/            # PostgreSQL init, Docker Compose, ER scripts
│   ├── storage/             # Local & S3-compatible storage configs
│   └── deployment/          # Production deployment manifests
├── docs/
│   ├── architecture/        # Blueprint, implementation plan, checklist
│   ├── api/                 # OpenAPI & service contracts
│   ├── database/            # Schema & ER documentation
│   ├── design/              # Cosmic design system & tokens
│   └── deployment/          # Local & production guides
├── .env.example
└── .gitignore
```

## Quick Start (Current Phase: Frontend Prototype)

```bash
cd apps/frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Documentation

- [Project Blueprint](docs/architecture/PROJECT_BLUEPRINT.md)
- [Design System](docs/design/DESIGN_SYSTEM.md)
- [Implementation Plan](docs/architecture/IMPLEMENTATION_PLAN.md)
- [Development Checklist](docs/architecture/DEVELOPMENT_CHECKLIST.md)
