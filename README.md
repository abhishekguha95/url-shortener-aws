# URL Shortener with Async Analytics

A production-grade URL shortener built to learn AWS deployment, featuring JWT authentication, asynchronous analytics processing with SQS, and a fully containerized architecture.

## 🚀 Quick Start

```bash
# Clone and navigate to project
cd url-shortener-aws

# Start all services (first run takes ~2-3 minutes)
docker compose up --build

# Verify API is running
curl http://localhost:3000/health
```

**Access Points:**
- API: http://localhost:3000
- pgAdmin: http://localhost:5050 (login: `admin@admin.com` / `admin`)

## 📋 Features

### ✅ Implemented (Phase 1)
- **JWT Authentication** - Secure register/login with bcrypt password hashing
- **URL Shortening** - Create short codes with random 8-character generation
- **Database Redirect** - PostgreSQL-backed URL lookup and redirect
- **Async Analytics** - Event-driven analytics via AWS SQS + Worker service
- **Full Containerization** - Docker Compose orchestration with LocalStack

### 🚧 Planned (Phase 2)
- Input validation with Zod
- CORS and rate limiting
- Testing framework
- Custom short codes
- Analytics dashboard API
- See [docs/phase2_roadmap.md](./docs/phase2_roadmap.md) for full roadmap

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   Client    │────▶│     API     │────▶│  PostgreSQL  │
└─────────────┘     │  (Express)  │     └──────────────┘
                    └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │     SQS     │
                    │ (LocalStack)│
                    └─────────────┘
                           │
                           ▼
                    ┌─────────────┐     ┌──────────────┐
                    │   Worker    │────▶│  PostgreSQL  │
                    │  (Consumer) │     │  (Analytics) │
                    └─────────────┘     └──────────────┘
```

### Services

| Service | Port | Description |
|---------|------|-------------|
| **api** | 3000 | Express API (auth, URL CRUD, redirects) |
| **worker** | - | Background analytics processor |
| **postgres** | 5432 | PostgreSQL database |
| **localstack** | 4566 | AWS SQS emulator |
| **pgadmin** | 5050 | Database management UI |

## 🔧 API Usage

### 1. Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

### 3. Create Short URL
```bash
curl -X POST http://localhost:3000/api/urls \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"originalUrl": "https://google.com"}'
```

### 4. Use Short URL
```bash
# Browser or curl
curl -L http://localhost:3000/api/r/<shortCode>
```

Analytics are automatically captured and processed asynchronously!

## 🗂️ Project Structure

```
url-shortener-aws/
├── apps/
│   ├── api/              # Express API service
│   │   ├── src/
│   │   │   ├── routes/   # Auth, URL, Redirect endpoints
│   │   │   ├── lib/      # JWT, Prisma, SQS, utilities
│   │   │   └── middlewares/
│   │   ├── prisma/       # Database schema
│   │   └── Dockerfile
│   └── worker/           # Analytics consumer service
│       ├── src/
│       │   ├── consumers/
│       │   └── lib/
│       └── Dockerfile
├── docs/                 # Documentation
│   ├── walkthrough.md    # Phase 1 implementation guide
│   ├── development_guide.md  # Local dev & debugging
│   ├── deployment_learning_guide.md  # AWS deployment levels
│   ├── phase2_roadmap.md # Future improvements
│   └── task.md           # Project tasks
├── infra/                # Infrastructure scripts
└── docker-compose.yml    # Service orchestration
```

## 📚 Documentation

- **[walkthrough.md](./docs/walkthrough.md)** - Complete Phase 1 overview with examples
- **[development_guide.md](./docs/development_guide.md)** - Local development and VS Code debugging
- **[deployment_learning_guide.md](./docs/deployment_learning_guide.md)** - AWS deployment from EC2 to ECS Fargate
- **[phase2_roadmap.md](./docs/phase2_roadmap.md)** - Planned improvements and features

## 🛠️ Development

### Prerequisites
- Docker & Docker Compose
- Node.js 22+ (for local debugging)

### Environment Variables

Create `.env` in project root:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
JWT_SECRET=dev-secret
```

Docker Compose automatically configures services with appropriate env vars.

### Database Migrations

```bash
# Run migrations
npm run migrate

# Open Prisma Studio
npm run studio
```

### Debugging

See [development_guide.md](./docs/development_guide.md) for VS Code debug configurations.

## 🐛 Troubleshooting

**Container exits immediately**
```bash
# Check logs
docker compose logs api

# Common fix: Database not ready, restart
docker compose restart api
```

**Analytics not working**
```bash
# Verify LocalStack queue created
docker compose logs localstack

# Check worker is polling
docker compose logs worker
```

**Prisma errors**
```bash
# Rebuild with fresh Prisma client
docker compose up --build
```

## 📖 Learning Goals

This project is designed to learn:

1. **Backend Architecture** - Microservices, async processing, event-driven design
2. **AWS Services** - SQS, RDS, EC2, ECS, IAM (via LocalStack first)
3. **DevOps** - Docker, Docker Compose, container orchestration
4. **Deployment** - Local → EC2 → Load Balancers → ECS Fargate → IaC

See [deployment_learning_guide.md](./docs/deployment_learning_guide.md) for the complete learning path from beginner to senior-level deployment.

## 🔜 Next Steps

**Current Status:** Phase 1 Complete ✅

**Next Phase:** Production Readiness (Phase 2)
- Add input validation and security hardening
- Implement testing framework
- Create API documentation
- Prepare for AWS deployment

See [phase2_roadmap.md](./docs/phase2_roadmap.md) for detailed plan.

## 📝 License

MIT - Built for learning purposes
