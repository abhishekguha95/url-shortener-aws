# Week 2 Implementation: Async Analytics & Dockerization

## Changes Made
- **Authentication**: Implemented full JWT-based auth with `bcrypt` password hashing.
- **URL Management**: Added Logic to create, list, and redirect URLs.
- **Async Analytics**:
    - **API**: Sends analytic events (IP, User Agent, etc.) to an SQS queue during redirection.
    - **Worker**: A new service that consumes events from SQS and saves them to the Postgres DB.
    - **Localstack**: configured to emulate SQS locally.
- **Infrastructure**:
    - **Monorepo**: Independent `packages/api` and `packages/worker`.
    - **Prisma**: Shared schema logic (replicated for now to keep services standalone).
    - **Docker Compose**: Orchestrates API, Worker, Postgres, Localstack, and PgAdmin.

## How to Run
1. **Build and Start**:
   ```bash
   docker compose up --build
   ```
   *Note: The first run might take a while as it builds images and initializes Localstack.*

2. **Verify Health**:
   - API: [http://localhost:3000/health](http://localhost:3000/health)

3. **Manual Testing Flow**:
   1. **Register**: `POST /api/auth/register` with `{ "email": "test@test.com", "password": "password" }`
   2. **Login**: `POST /api/auth/login` -> Get Token.
   3. **Create URL**: `POST /api/urls` (Auth Header: `Bearer <token>`) with `{ "originalUrl": "https://google.com" }`
   4. **Redirect**: Open `http://localhost:3000/api/r/<shortCode>`
   5. **Check Analytics**: Connect to DB (via PgAdmin at port 5050 or CLI) and check `UrlEvent` table.

## Technical Decisions
- **SQS via Localstack**: We used Localstack to mimic real AWS SQS. This allows us to use the actual `aws-sdk` in our code, making the switch to production AWS seamless (just change env vars).
- **Worker Isolation**: The worker is a separate service in `docker-compose`. It has its own Prisma client and SQS consumer, ensuring it can scale independently from the API.
