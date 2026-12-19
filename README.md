# Nexora – Enterprise Operations & Workforce Management SaaS

Nexora is a multi-tenant enterprise SaaS platform built with **Next.js (App Router)**, **NestJS**, **TypeScript**, **Prisma ORM**, **PostgreSQL** (primary), and **MySQL** (compatibility adapter).

## Monorepo Structure

```text
nexora/
  apps/
    web/              # Next.js 15 App Router frontend
    api/              # NestJS REST API (/api/v1) + Swagger (/api/docs)
  packages/
    types/            # Shared TypeScript enums & interfaces
    shared/           # Shared Zod validation schemas
    config/           # Shared configuration constants
  infrastructure/
    docker/           # Dockerfiles for web and api
  docs/               # Database provider & architecture docs
  .github/workflows/  # CI/CD pipeline
  docker-compose.yml  # PostgreSQL, MySQL, API, Web
```

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `apps/api/.env` from `apps/api/.env.example`.
3. Generate Prisma client & run migrations:
   ```bash
   npm --workspace=@nexora/api run prisma:generate
   npm --workspace=@nexora/api run prisma:migrate
   ```
4. Start development servers:
   ```bash
   npm run dev:api
   npm run dev:web
   ```

## Docker Compose

```bash
docker compose up --build
```
