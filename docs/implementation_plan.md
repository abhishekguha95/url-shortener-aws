# Implementation Plan - Week 2: Build & Containerize

## Goal Description
The goal is to move the project from a skeleton to a functional, production-grade URL shortener. This involves implementing real authentication, URL management, and asynchronous analytics using a worker service, followed by full containerization.

## User Review Required
> [!IMPORTANT]
> **AWS/Cloud Services**: For local development, we will use **Localstack** to emulate SQS. This ensures we use the real AWS SDK and keep the environment as close to production as possible.

## Proposed Changes

### Logic Implementation (Step 2 & 3)

#### [MODIFY] apps/api
- **Auth**:
    - Implement `lib/password.ts` (bcrypt).
    - Implement `lib/jwt.ts` (jsonwebtoken).
    - Implement `middlewares/auth.ts`.
    - Update `routes/auth.routes.ts` (Register/Login).
- **URL**:
    - Implement `lib/shortCode.ts`.
    - Update `routes/url.routes.ts` (Create/List).
    - Update `routes/redirect.routes.ts` (Redirect + send event).
- **Analytics**:
    - Add SQS client setup in `lib/sqs.ts` configured for Localstack.
    - Send event in `redirect.routes.ts`.

#### [MODIFY] apps/worker
- **Worker**:
    - Implement `src/index.ts` to poll SQS using AWS SDK.
    - Implement `consumers/analytics.ts` to write to DB.

### Infrastructure (Phase 2)

#### [MODIFY] docker-compose.yml
- Add `localstack/localstack` image.
- Configure `SQS_ENDPOINT` env var for API and Worker to point to Localstack.

## Verification Plan

### Automated Tests
- We will rely on manual verification via `curl` / Postman as we build.
- We can write a script `scripts/verify_flow.sh` to:
    1. Register a user.
    2. Login and get token.
    3. Create a short URL.
    4. Hit the short URL (follow redirect).
    5. Verify analytics in DB.

### Manual Verification
1. `docker compose up --build`
2. Run verification script.
3. Check logs for API and Worker.
