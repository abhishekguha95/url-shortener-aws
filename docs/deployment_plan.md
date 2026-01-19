# Deployment Prep: Moving to AWS

## Changes Required

### 1. Code Adjustments
The current SQS client defaults to `localhost:4566` if no env var is present. This needs to change to support "no endpoint" (default AWS behavior) when valid credentials/roles are present.

**Current:**
```typescript
const SQS_ENDPOINT = process.env.SQS_ENDPOINT || "http://localhost:4566";
// ...
endpoint: SQS_ENDPOINT
```

**Required:**
```typescript
// If SQS_ENDPOINT is set (Localstack), use it. Otherwise undefined (Real AWS).
const SQS_ENDPOINT = process.env.SQS_ENDPOINT; 
// ...
endpoint: SQS_ENDPOINT // SDK handles undefined by using default region
```

### 2. Infrastructure (AWS Resources to Create)
- **ECR (Elastic Container Registry)**: To host our Docker images (`api` and `worker`).
- **RDS (Relational Database Service)**: PostgreSQL instance.
    - Info needed: `Host`, `User`, `Password`, `Database Name`.
- **SQS (Simple Queue Service)**: proper standard queue.
    - Info needed: `Queue URL`.
- **EC2 (Elastic Compute Cloud)**:
    - Install Docker & Docker Compose.
    - **IAM Role**: Attach an IAM Role to the EC2 instance with permissions:
        - `AmazonSQSFullAccess` (or specific queue access).
        - `AmazonEC2ContainerRegistryReadOnly` (to pull images).

### 3. Environment Variables (Production)
We will create a `.env.prod` on the server:

| Variable | Local | Production |
| :--- | :--- | :--- |
| `DATABASE_URL` | `postgresql://...` (Local container) | `postgresql://user:pass@rds-endpoint...` |
| `SQS_ENDPOINT` | `http://localstack...` | **(UNSET/REMOVE)** |
| `QUEUE_URL` | `http://localstack.../queue` | `https://sqs.us-east-1.amazonaws.com/...` |
| `AWS_REGION` | `us-east-1` | `us-east-1` (or your region) |
| `AWS_ACCESS_KEY_ID` | `test` | **(UNSET) Use IAM Role** |
| `AWS_SECRET_ACCESS_KEY` | `test` | **(UNSET) Use IAM Role** |

## Deployment Workflow
1. **Build & Push**:
   ```bash
   aws ecr get-login-password ... | docker login ...
   docker build -t .../api ./apps/api
   docker push ...
   ```
2. **Deploy**:
   - SSH into EC2.
   - Copy `docker-compose.prod.yml` (simplified, no rebuilds, pulls from ECR).
   - `docker compose -f docker-compose.prod.yml up -d`
