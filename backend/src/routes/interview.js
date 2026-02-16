import { Router } from "express";
import { processAnswer } from "../engine/interviewEngine.js";
import { generateQuestion, generateFinalEvaluation } from "../services/aiService.js";

const router = Router();

/**
 * GET /api/interview/start
 *
 * Query: company, role, difficulty, language
 *
 * Returns: { question: string } - first interview question
 */
router.get("/start", async (req, res) => {
  try {
    const { company, role, difficulty, language } = req.query ?? {};

    const { question } = await generateQuestion({
      company: company || "Company",
      role: role || "Role",
      difficulty: difficulty || "intermediate",
      language: language || "english",
      questionIndex: 0,
      previousQuestions: [],
    });

    res.json({ question });
  } catch (error) {
    console.error("[interview/start] error:", error);
    res.status(500).json({ error: "Failed to start interview." });
  }
});

/**
 * POST /api/interview/process
 *
 * Body: {
 *   company, role, difficulty, language,
 *   questionIndex, question, answer,
 *   previousQA?: [{ question, answer }, ...]
 * }
 *
 * Returns: {
 *   nextQuestion: string,
 *   completed: boolean,
 *   questionIndex: number,
 *   totalQuestions: number,
 *   evaluation?: { score, feedback, internalNotes }  // optional, for internal use
 * }
 */
router.post("/process", async (req, res) => {
  try {
    const {
      company,
      role,
      difficulty,
      language,
      questionIndex,
      question,
      answer,
      previousQA,
    } = req.body ?? {};

    if (question == null || questionIndex == null) {
      return res.status(400).json({
        error: "Missing required fields: question, questionIndex",
      });
    }

    const context = {
      company: company || "Company",
      role: role || "Role",
      difficulty: difficulty || "intermediate",
      language: language || "english",
      questionIndex: Number(questionIndex) || 0,
      previousQA: Array.isArray(previousQA) ? previousQA : [],
    };

    const result = await processAnswer(context, question, String(answer ?? ""));

    res.json({
      nextQuestion: result.nextQuestion,
      completed: result.completed,
      questionIndex: result.questionIndex,
      totalQuestions: result.totalQuestions,
      evaluation: result.evaluation,
    });
  } catch (error) {
    console.error("[interview/process] error:", error);
    res.status(500).json({
      error: "Failed to process answer.",
    });
  }
});

/**
 * POST /api/interview/complete
 *
 * Body: { company, role, difficulty, language, previousQA: [{ question, answer }, ...] }
 *
 * Returns: {
 *   score, strengths, weaknesses, improvementTips, summary, summaryForSpeech
 * }
 */
router.post("/complete", async (req, res) => {
  try {
    const { company, role, difficulty, language, previousQA } = req.body ?? {};

    const evaluation = await generateFinalEvaluation({
      company: company || "Company",
      role: role || "Role",
      difficulty: difficulty || "intermediate",
      language: language || "english",
      previousQA: Array.isArray(previousQA) ? previousQA : [],
    });

    res.json(evaluation);
  } catch (error) {
    console.error("[interview/complete] error:", error);
    res.status(500).json({ error: "Failed to generate evaluation." });
  }
});

export default router;
