# Agent Mobile App Boilerplate

Multimodal AI agent platform (text + image) with configurable modes. Single repository base — copy it to spin up independent projects with different agent personalities and domain logic.

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express + LangGraph.js |
| Mobile | Expo (React Native) |
| Database | MongoDB 7 |
| Vectors | Qdrant |
| Cache | Redis 7 |
| LLM | OpenAI GPT-4o |
| Auth | JWT (15min) + Refresh Token (30 days) |

## Quick Start

### 1. Configure environment

```bash
cp .env.example .env
# Edit .env — set OPENAI_API_KEY and AGENT_MODE
```

### 2. Configure your agent

Edit `backend/src/config/agentConfig.js` — add an entry matching your `AGENT_MODE` value with your own `systemPrompt`, `visionPrompt` and `itemSchema`.

### 3. Start all services

```bash
docker compose up --build
```

### 4. Verify

```bash
curl http://localhost:3000/health
# → { "status": "ok", "mode": "your-mode" }
```

### 5. Run the mobile app

```bash
cd app
cp .env.example .env
# Edit .env — set EXPO_PUBLIC_API_URL to your machine's LAN IP if using a physical device
npm install
npx expo start
```

## API Endpoints

```
POST   /auth/register    { email, password }
POST   /auth/login       { email, password }
POST   /auth/refresh     { refreshToken }
POST   /auth/logout      { refreshToken }

POST   /chat             multipart/form-data: message + image (optional)
                         → Authorization: Bearer <accessToken>

GET    /items            → list of saved items
POST   /items            { name, metadata }
PUT    /items/:id        { name?, metadata? }
DELETE /items/:id
```

## LangGraph Flow

```
START → reception → [vision*] → memory → reasoning → persistence → END
                  ↘ (no image) ↗
```

*vision only when `hasImage === true`

## Fork for a New Project

```bash
cp -r agent-mobile-app-boilerplate my-agent-app
```

Only change per project:
- `.env` → `AGENT_MODE=your-mode`
- `backend/src/config/agentConfig.js` → add your mode config
- `app/app.json` → name, slug, bundleIdentifier, package, colors
