# The Obsidian: Yellowstone Fund API Server

Backend API for the AI-native investor portal.

## Stack
- Express.js on Node 20
- PostgreSQL (Fly Postgres)
- Anthropic Claude API (6 AI agents)
- AWS S3 (document storage)
- JWT authentication

## Quick Start

```bash
cd ~/Desktop/claude/150investment/yellowstone-obsidian/server
npm install
```

## Deploy to Fly.io

```bash
fly deploy
```

## Initialize Database

```bash
fly ssh console --app yellowstone-api -C "node /app/src/utils/initDb.js"
```

## Set Fly Secrets

```bash
fly secrets set AWS_ACCESS_KEY_ID=xxx AWS_SECRET_ACCESS_KEY=xxx AWS_REGION=us-west-2 S3_BUCKET=yellowstone-fund-documents
```

## API Routes

- `GET /health` - Health check
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `GET /api/chat/conversations` - List conversations
- `POST /api/chat/conversations/:id/messages` - Send message
- `POST /api/chat/conversations/:id/stream` - Stream response (SSE)
- `GET /api/agents` - List agents
- `GET /api/fund/metrics` - Fund metrics
- `GET /api/fund/deals` - List deals
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/:id/download` - Download document

## Default Admin Login
- Email: freddie@yellowstonefund1.com
- Password: changeme123 (change immediately)
