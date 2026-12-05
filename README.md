# VT Clinic — Sri Lanka Multi-Clinic Healthcare Marketplace

Full-stack monorepo implementing the **VT Clinic SRS & Technical Architecture** with strict **Atomic Design** UI libraries (zero duplicated components across Web & Mobile).

## Architecture Overview

- **Backend (`apps/*`, `libs/*`)**: 13 NestJS microservices (`api-gateway`, `auth-service`, `user-service`, `patient-service`, `doctor-service`, `clinic-service`, `schedule-service`, `appointment-service`, `payment-service`, `notification-service`, `verification-service`, `review-service`, `reporting-service`) with PostgreSQL + Prisma, Redis, RabbitMQ, Argon2, JWT Refresh Rotation, Transactional Outbox, and Double-Booking Prevention.
- **Shared Web Atomic UI (`web/packages/ui` — `@vt-clinic/ui`)**: Single source of truth for all Web components organized into `atoms/`, `molecules/`, `organisms/`, and `templates/` with Tailwind CSS + Lucide Icons + `en-LK` / `ta-LK` / `si-LK` localization.
- **Web Portals**:
  - `web/admin-dashboard` (Port `5173`): Platform Admin verification queue, live appointments, payments, analytics.
  - `web/clinic-dashboard` (Port `5174`): Clinic & Receptionist desk, QR Check-In modal, Pay-at-Clinic cash collection, doctor management.
- **Mobile (`mobile/vt-clinic-app`)**: React Native CLI + TypeScript role-based app (`PATIENT`, `DOCTOR`, `RECEPTIONIST`) with its own strict Atomic Design component hierarchy (`src/components/{atoms,molecules,organisms,templates}`) and `en`/`ta`/`si` translations.

## Quick Start

```bash
# 1. Start PostgreSQL, Redis, and RabbitMQ
docker compose up -d

# 2. Copy environment file
cp .env.example .env

# 3. Install dependencies & generate Prisma client
pnpm install
pnpm db:generate
pnpm db:push
pnpm db:seed

# 4. Run API Gateway (http://localhost:3000/api/v1 & Swagger at /api/docs)
pnpm dev:gateway

# 5. Run Web Portals
pnpm dev:admin   # http://localhost:5173
pnpm dev:clinic  # http://localhost:5174
```

## Seeded Demo Accounts (Local Dev)

| Role | Mobile / Email | Password |
|---|---|---|
| **Platform Admin** | `admin@vtclinic.lk` / `+94770000001` | `Admin@1234` |
| **Clinic Admin / Reception** | `owner@jaffnamedical.lk` / `+94770000002` | `Clinic@1234` |
| **Verified Doctor** | `aravindan@vtclinic.lk` / `+94770000003` | `Doctor@1234` |
| **Patient** | `kasun@example.lk` / `+94770000004` | `Patient@1234` |

## Local Ports Summary

- **API Gateway & Swagger**: `http://localhost:3000/api/v1` (`/api/docs`)
- **Domain Microservices**: Ports `3001` – `3012` (`/health`)
- **Admin Dashboard**: `http://localhost:5173`
- **Clinic Dashboard**: `http://localhost:5174`
- **PostgreSQL / Redis / RabbitMQ**: `5433` / `6380` / `5673` (Management UI: `15673`)
