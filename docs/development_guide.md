# Local Development & Debugging Guide

This guide documents the local workflow, specifically focusing on the recent upgrades to Node.js 22, Docker configurations, and VS Code debugging setup.

## 1. Environment Upgrades

### Node.js 22
We have upgraded our Docker images to use `node:22-alpine`.
- **Why?**: To keep up with the latest LTS/performance improvements.
- **Impact**: Some native dependencies (like `bcrypt`) require building from source.

### Native Dependencies
In `apps/api/Dockerfile`, we added:
```dockerfile
RUN apk add --no-cache python3 make g++
```
- **Reason**: `npm install` needs these tools to compile native addons (specifically `bcrypt` and potentially `fsevents` on some archs) inside the Alpine Linux container.

## 2. Running with Docker Compose

The `docker-compose.yml` orchestrates the full stack.

```bash
docker compose up --build
```

### Services
| Service | Internal Port | Host Port | Description |
| :--- | :--- | :--- | :--- |
| **api** | 3000 | 3000 | The Express API. |
| **worker** | - | - | Background worker for analytics (no public port). |
| **postgres** | 5432 | 5432 | Main database (User/Pass: `postgres/postgres`). |
| **localstack** | 4566 | 4566 | Simulates AWS SQS locally. |
| **pgadmin** | 80 | 5050 | UI for managing Postgres (Email: `admin@admin.com`). |

## 3. VS Code Debugging

We have configured `.vscode/launch.json` to allow connecting a debugger to the TypeScript code directly, bypassing Docker for rapid iteration.

### Prerequisites
- Install dependencies locally:
  ```bash
  npm install --workspace=apps/api
  npm install --workspace=apps/worker
  ```

### Debug Configurations

#### 1. "Debug Current TS File"
- **Use Case**: Testing a script or a single file in isolation.
- **How to use**: Open a `.ts` file and press `F5` (or Run -> Start Debugging).
- **Technical**: Uses `ts-node/register` to execute TypeScript on the fly without pre-compiling.

#### 2. "Debug API Server"
- **Use Case**: Stepping through API requests (breakpoints in routes/controllers).
- **How to use**: Select "Debug API Server" in the Debug tab and hit Play.
- **Details**:
    - Entry point: `apps/api/src/server.ts`
    - CWD: `apps/api`
    - Environment: Loads from `apps/api/.env`
    - **Note**: Ensure your local `.env` points to valid services (e.g., `DATABASE_URL` pointing to localhost:5432 since Postgres is exposed there).

## 4. Troubleshooting

### `bcrypt` errors
If you see errors related to `NODE_MODULE_VERSION` mismatch or missing bindings:
- **Fix**: Reinstall `node_modules` inside the container (done automatically on build) or locally if debugging natively.
- **Command**: `npm rebuild bcrypt --build-from-source`

### Docker "Container exited"
- Check logs: `docker compose logs api`
- Common cause: Database not ready. The API will crash if it can't connect. Restarting usually fixes it (Docker Restart Policy is not set to `always` in dev).
