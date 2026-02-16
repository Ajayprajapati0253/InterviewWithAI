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

### Interview (REST)

**POST /api/interview/process**

Process a transcribed answer and get the next question.

Request body:

```json
{
  "company": "TCS",
  "role": "Software Engineer",
  "difficulty": "intermediate",
  "language": "english",
  "questionIndex": 0,
  "question": "Tell me about yourself.",
  "answer": "Transcribed user answer text.",
  "previousQA": [{ "question": "...", "answer": "..." }]
}
```

Response:

```json
{
  "nextQuestion": "Next interview question text",
  "completed": false,
  "questionIndex": 1,
  "totalQuestions": 5,
  "evaluation": {
    "score": 8,
    "feedback": "Constructive feedback for candidate",
    "internalNotes": "Internal notes (optional, can be hidden from user)"
  }
}
```

When `completed` is true, the interview is finished; `nextQuestion` may be empty. The `evaluation` field is for internal use (e.g. logging); the frontend can ignore it if not needed in the UI.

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
