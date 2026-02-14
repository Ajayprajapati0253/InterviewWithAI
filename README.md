# InterviewAI

AI-powered mock interview platform. Practice for software engineering, data analyst, QA, and other roles with adaptive questions and feedback.

## Tech Stack

| Layer     | Tech                    |
| --------- | ----------------------- |
| Frontend  | Next.js 14, TypeScript, Tailwind CSS |
| Backend   | Node.js, Express, Socket.IO |
| Database  | MongoDB, Mongoose       |
| AI        | OpenAI (optional)       |

## Project Structure

```
InterviewWithAi/
├── frontend/               # Next.js App Router
│   ├── app/
│   │   ├── interview/
│   │   │   ├── setup/      # Configure difficulty, language
│   │   │   ├── room/       # Live interview UI
│   │   │   └── result/     # Score & feedback
│   │   └── page.tsx        # Landing page
│   ├── components/
│   ├── lib/
│   ├── package.json
│   └── vercel.json         # Frontend deployment
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── data/           # Dummy questions
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # REST API
│   │   ├── services/       # AI, prompts
│   │   └── socket/         # Real-time interview
│   └── package.json
└── README.md
```

## Quick Start (Demo)

### 1. Frontend only (no backend)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Uses static data—filters, setup, interview room, and results work without the backend.

### 2. Full stack (with AI)

**Terminal 1 – Backend**

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI, OPENAI_API_KEY (optional), CORS_ORIGIN=http://localhost:3000
npm install
npm run dev
```

**Terminal 2 – Frontend**

```bash
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:3000  
- Backend: http://localhost:4000  

> **Note:** The frontend currently uses static interview flow. Backend Socket.IO integration is ready for when you connect the client.

## Environment Variables

### Frontend (optional)

| Variable              | Description                          |
| --------------------- | ------------------------------------ |
| `NEXT_PUBLIC_API_URL` | Backend URL for Socket.IO (e.g. `http://localhost:4000`) |

### Backend

| Variable        | Required | Description                           |
| --------------- | -------- | ------------------------------------- |
| `PORT`          | No       | Server port (default: 4000)           |
| `MONGODB_URI`   | Yes*     | MongoDB connection string             |
| `CORS_ORIGIN`   | No       | Allowed frontend origin               |
| `OPENAI_API_KEY`| No       | Enables AI questions & evaluation     |
| `OPENAI_MODEL`  | No       | Model name (default: `gpt-4o-mini`)   |

\*MongoDB is required for production; the app may start without it for demos.

## Deployment

### Frontend (Vercel)

1. Push to GitHub.
2. Import project in [Vercel](https://vercel.com).
3. Set **Root Directory** to `frontend`.
4. Vercel detects Next.js; deploy.
5. Add `NEXT_PUBLIC_API_URL` if using the backend.

### Backend (Render / Railway / Docker)

**Render**

1. New Web Service; connect repo.
2. Root directory: `backend`
3. Build: `npm install`
4. Start: `node src/index.js`
5. Add env vars: `MONGODB_URI`, `CORS_ORIGIN`, `OPENAI_API_KEY`

**Docker**

```bash
cd backend
docker build -t interviewai-backend .
docker run -p 4000:4000 -e MONGODB_URI=... -e CORS_ORIGIN=... interviewai-backend
```

**MongoDB**

Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and set `MONGODB_URI` in production.

## Demo Flow

1. **Landing** – Filter by company/role, click **Start Interview**.
2. **Setup** – Choose difficulty (Beginner/Intermediate/Advanced) and language (English/Hindi).
3. **Room** – Answer questions, use timer and mic UI, move with Previous/Next.
4. **Result** – View score (0–100), strengths, improvement areas, and summary.

## License

MIT
