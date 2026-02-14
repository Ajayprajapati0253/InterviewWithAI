import { randomUUID } from "crypto";
import {
  generateQuestion,
  evaluateAnswer,
  TOTAL_QUESTIONS,
} from "../services/aiService.js";

const sessions = new Map();

function createSession({ company, role, difficulty, language }) {
  const sessionId = randomUUID();
  const session = {
    sessionId,
    company: company || "Company",
    role: role || "Role",
    difficulty: difficulty || "intermediate",
    language: language || "english",
    currentIndex: 0,
    questions: [],
    answers: [],
    status: "active",
    startedAt: new Date(),
  };
  sessions.set(sessionId, session);
  return session;
}

function getSession(sessionId) {
  return sessions.get(sessionId);
}

export function registerInterviewHandlers(io) {
  io.on("connection", (socket) => {
    socket.on("interview:session:create", async (payload, acknowledge) => {
      const { company, role, difficulty, language } = payload ?? {};

      try {
        const session = createSession({ company, role, difficulty, language });
        socket.join(session.sessionId);

        const { question, fromFallback } = await generateQuestion({
          company: session.company,
          role: session.role,
          difficulty: session.difficulty,
          questionIndex: 0,
          previousQuestions: [],
          language: session.language,
        });

        session.questions.push(question);

        const response = {
          sessionId: session.sessionId,
          question,
          questionIndex: 0,
          totalQuestions: TOTAL_QUESTIONS,
          completed: false,
          fromFallback: fromFallback ?? false,
          language: session.language,
        };

        acknowledge?.(response);
      } catch (error) {
        console.error("[interview] session create error:", error);
        acknowledge?.({ error: "Failed to start interview. Please try again." });
      }
    });

    socket.on("interview:answer:submit", async (payload, acknowledge) => {
      const { sessionId, answer } = payload ?? {};
      const session = getSession(sessionId);

      if (!session) {
        acknowledge?.({ error: "Session not found" });
        return;
      }

      if (session.status !== "active") {
        acknowledge?.({ error: "Session is not active" });
        return;
      }

      const currentQuestion = session.questions[session.currentIndex];
      const answerText = typeof answer === "string" ? answer : "";

      try {
        const evaluation = await evaluateAnswer({
          question: currentQuestion,
          answer: answerText,
          company: session.company,
          role: session.role,
          difficulty: session.difficulty,
          language: session.language,
        });

        session.answers.push({
          question: currentQuestion,
          answer: answerText,
          evaluation: {
            score: evaluation.score,
            feedback: evaluation.feedback,
          },
        });
        session.currentIndex += 1;

        if (session.currentIndex >= TOTAL_QUESTIONS) {
          session.status = "completed";
          session.completedAt = new Date();

          socket.emit("interview:session:completed", {
            completed: true,
            totalQuestions: TOTAL_QUESTIONS,
            evaluation: evaluation,
            language: session.language,
          });
          acknowledge?.({ ok: true, hasNext: false });
          return;
        }

        const previousQuestions = [...session.questions];
        const { question: nextQuestion, fromFallback } = await generateQuestion({
          company: session.company,
          role: session.role,
          difficulty: session.difficulty,
          questionIndex: session.currentIndex,
          previousQuestions,
          language: session.language,
        });

        session.questions.push(nextQuestion);

        socket.emit("interview:question:next", {
          question: nextQuestion,
          questionIndex: session.currentIndex,
          totalQuestions: TOTAL_QUESTIONS,
          completed: false,
          previousEvaluation: evaluation,
          fromFallback: fromFallback ?? false,
          language: session.language,
        });

        acknowledge?.({ ok: true, hasNext: true });
      } catch (error) {
        console.error("[interview] answer submit error:", error);
        acknowledge?.({
          error: "Failed to process answer. Please try again.",
        });
      }
    });

    socket.on("interview:session:end", (payload, acknowledge) => {
      const { sessionId } = payload ?? {};
      const session = getSession(sessionId);

      if (session) {
        session.status = "abandoned";
      }

      acknowledge?.({ ok: true });
    });
  });
}
