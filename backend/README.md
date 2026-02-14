# InterviewAI Backend

## Setup

1. Copy `.env.example` to `.env` and update values:
   ```bash
   cp .env.example .env
   ```
   For AI features, set `OPENAI_API_KEY` in `.env`. If not set, dummy questions are used.

2. Install dependencies:
   ```bash
   npm install
   ```

3. Ensure MongoDB is running locally (or set `MONGODB_URI` in `.env`).

## Run

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

## API

- `GET /` - API info
- `GET /api/health` - Health check (status, uptime)
- `GET /api/health/db` - Database connection status

## Socket.IO Events

**Client → Server**

| Event | Payload | Ack |
|-------|---------|-----|
| `interview:session:create` | `{ company, role?, difficulty?, language? }` | `{ sessionId, question, questionIndex, totalQuestions, completed }` |
| `interview:answer:submit` | `{ sessionId, answer }` | `{ ok, hasNext? }` or `{ error }` |
| `interview:session:end` | `{ sessionId }` | `{ ok }` |

**Server → Client**

| Event | Payload |
|-------|---------|
| `interview:question:next` | `{ question, questionIndex, totalQuestions, completed }` |
| `interview:session:completed` | `{ completed, totalQuestions }` |

Connect: `http://localhost:4000`

## AI Interview

When `OPENAI_API_KEY` is set:
- Questions are generated per session based on company, role, and difficulty.
- Answers are evaluated (score 1–10 + feedback).
- Falls back to dummy questions on API errors or missing key.
