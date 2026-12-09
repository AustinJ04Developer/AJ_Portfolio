# NEXUS — Beyond Digital | Project Blueprint

## 1. Platform Vision

NEXUS is an interactive cosmic technology portfolio and full-featured Content Management System (CMS). It merges three visual pillars:
1. **Cosmic Universe**: Deep-space environments, starfields, nebulae, dimensional portals, and celestial lighting.
2. **Advanced Technology**: Holographic glassmorphism, digital grids, telemetry indicators, and interactive 3D cores.
3. **Original Game-Inspired Mechanics**:
   - **Project Awakening** (inspired by Mega Evolution): Multi-stage energy accumulation and visual transformation when inspecting featured projects.
   - **Bond Synchronization** (inspired by Bond Phenomenon): Synchronized UI feedback connecting visitor interactions, skills, and related projects.
   - **Legendary Archives** (inspired by Legendary Encounters): Rare, high-impact milestones with original emblems and selective cinematic reveals.
   - **Technology Nexus** (inspired by Strategic Team Selection): Node-based capability matrix linking skills to real projects.

All assets, names, emblems, and effects are 100% original.

## 2. System Architecture

```text
[ Visitor / Admin Browser ]
          │
          ├──► React + TypeScript + Vite (apps/frontend)
          │       ├── Three.js / R3F (3D Cosmic Scenes & Energy Core)
          │       ├── GSAP + ScrollTrigger (Scroll Choreography)
          │       ├── Framer Motion (Holographic Dialogs & UI Transitions)
          │       └── Zustand (Client State & Experience Settings)
          │
          ├──► Spring Boot 3 / Java 21 (services/spring-api)  [Single Source of Truth]
          │       ├── Public Content API (Published-only)
          │       ├── Admin CMS API (RBAC, HTTP-only Cookie Auth, CSRF)
          │       ├── Draft / Preview / Publish / Versioning Workflow
          │       └── PostgreSQL + Flyway + Storage Abstraction (Local/S3)
          │
          └──► FastAPI / Python 3.12+ (services/ai-service)  [AI Assistant]
                  ├── Consumes authorized Spring Boot APIs
                  └── Configurable LLM Provider (OpenAI-compatible / Local)
```

## 3. Architectural Principles

- **Single Source of Truth**: Spring Boot owns all portfolio data, publishing state, and PostgreSQL migrations. FastAPI never writes to or duplicates the portfolio database.
- **Draft vs. Published Isolation**: Public endpoints strictly serve `PUBLISHED` records. Drafts and previews require authenticated admin/preview access.
- **Performance & Accessibility First**: Lazy-loaded 3D canvases, adaptive particle counts, WebGL fallbacks, and full `prefers-reduced-motion` support.
- **No Invented Personal Data**: All owner identity fields, skills, projects, and certifications use clearly labeled editable placeholders until populated via the CMS.
