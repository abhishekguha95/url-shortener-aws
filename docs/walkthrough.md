# Phase 1 Implementation: Async Analytics & Dockerization

## Overview
This document summarizes the completed Phase 1 implementation of the URL shortener. The application now has full authentication, URL management, asynchronous analytics processing, and a fully containerized development environment.

## Features Implemented

### Authentication
- JWT-based authentication with `bcrypt` password hashing
- Register and login endpoints with secure password storage
- Token-based authorization middleware

### URL Management
- Create shortened URLs with random 8-character codes
- List user's URLs
- Database-backed redirect with real-time lookup
- Support for URL expiration (schema-ready)

### Asynchronous Analytics
- **Event Production**: API sends analytics events to SQS queue on each redirect
- **Event Processing**: Dedicated worker service consumes from queue and persists to database
- **LocalStack Integration**: Local SQS emulation for development
- **Event Data**: IP hash, user agent, referrer, country (schema-ready), timestamp

### Infrastructure
- **Monorepo Structure**: Separate `apps/api` and `apps/worker` services
- **Prisma ORM**: Shared schema for User, Url, and UrlEvent models
- **Docker Compose**: Orchestrates 5 services:
  - API (Express server)
  - Worker (SQS consumer)
  - PostgreSQL (database)
  - LocalStack (AWS SQS emulation)
  - pgAdmin (database management UI)

---

## Quick Start

### 1. Start All Services
```bash
docker compose up --build
```
*First run takes ~2-3 minutes to build images and initialize LocalStack.*

### 2. Verify Health
- **API Health**: http://localhost:3000/health
- **pgAdmin**: http://localhost:5050 (login: `admin@admin.com` / `admin`)

### 3. Test Flow
```bash
# 1. Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'

# Response: {"token": "eyJhbG..."}

# 2. Login (or use token from register)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'

# 3. Create a short URL
curl -X POST http://localhost:3000/api/urls \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"originalUrl": "https://google.com"}'

# Response: {"id": "...", "shortCode": "a4f3c2b1", ...}

# 4. Test redirect (triggers analytics event)
curl -L http://localhost:3000/api/r/a4f3c2b1

# 5. Check analytics in database
# Open pgAdmin at localhost:5050, connect to postgres server
# Query the UrlEvent table to see captured analytics
```

---

## Technical Decisions

### LocalStack for SQS
**Why LocalStack?** It provides a fully local AWS SQS emulation, allowing us to use the real `@aws-sdk/client-sqs` package. This means our code is production-ready - we only need to change environment variables when deploying to AWS.

**Configuration:**
- Development: `SQS_ENDPOINT=http://localstack:4566`
- Production: `SQS_ENDPOINT` unset (uses real AWS)

### Worker Isolation
The worker runs as a completely separate service with its own:
- Docker container
- Prisma client instance
- SQS consumer loop
- Error handling

**Benefits:**
- Independent scaling (can run multiple workers)
- Failure isolation (API stays up if worker crashes)
- Clear separation of concerns

### Prisma Schema
We use a shared Prisma schema but generate clients independently in each service:
- `apps/api/prisma/schema.prisma`
- `apps/worker/prisma/schema.prisma` (symlink or copy)

This keeps services standalone while maintaining schema consistency.

---

## Service Details

| Service | Port | Purpose | Notes |
|---------|------|---------|-------|
| **api** | 3000 | Main Express API | Handles auth, URL CRUD, redirects |
| **worker** | - | Analytics processor | Background service, no external port |
| **postgres** | 5432 | PostgreSQL database | Persists users, URLs, events |
| **localstack** | 4566 | AWS SQS emulator | Queues analytics events |
| **pgadmin** | 5050 | Database UI | Optional management tool |

---

## What's Next?

Phase 1 is complete! The application is functional for local development.

See [phase2_roadmap.md](./phase2_roadmap.md) for planned improvements including:
- Input validation and security hardening
- Testing framework
- Comprehensive documentation
- Production deployment to AWS

See [deployment_learning_guide.md](./deployment_learning_guide.md) for a detailed guide on deploying to AWS (from simple EC2 to advanced ECS + Terraform).

---

## Common Issues

### "Container exited with code 1"
- **Cause:** Database not ready when API/Worker starts
- **Fix:** Restart the failed service: `docker compose restart api`

### Analytics events not appearing in database
- **Check LocalStack:** `docker compose logs localstack` (should show queue creation)
- **Check Worker:** `docker compose logs worker` (should show polling messages)
- **Check API:** Ensure redirect was successful (200 or 302 response)

### Prisma errors
- **Run migrations:** `npm run migrate` (from project root)
- **Rebuild:** `docker compose up --build` (regenerates Prisma client)

