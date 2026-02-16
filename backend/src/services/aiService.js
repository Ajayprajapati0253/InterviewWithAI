import OpenAI from "openai";
import { QUESTIONS } from "../data/questions.js";
import {
  getQuestionLanguageInstruction,
  getFeedbackLanguageInstruction,
} from "./prompts.js";

const TOTAL_QUESTIONS = 5;

let client = null;

function getClient() {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) return null;
    client = new OpenAI({ apiKey });
  }
  return client;
}

function getFallbackQuestion(index, language = "english") {
  const lang = language === "hindi" ? "hindi" : "english";
  const list = QUESTIONS[lang] ?? QUESTIONS.english;
  return list[Math.min(index, list.length - 1)] ?? list[0];
}

function getFallbackFeedback(language = "english") {
  return language === "hindi"
    ? "मूल्यांकन उपलब्ध नहीं। उत्तर रिकॉर्ड किया गया।"
    : "Evaluation unavailable. Answer recorded.";
}

export async function generateQuestion({
  company,
  role,
  difficulty,
  questionIndex,
  previousQuestions = [],
  language = "english",
}) {
  const openai = getClient();
  if (!openai) {
    return {
      question: getFallbackQuestion(questionIndex, language),
      fromFallback: true,
    };
  }

  const difficultyGuide = {
    beginner:
      "Ask introductory, foundational questions. Be supportive.",
    intermediate:
      "Ask standard interview questions that test experience and judgment.",
    advanced:
      "Ask challenging, scenario-based and behavioral questions. Probe deeper.",
  };

  const langInstruction = getQuestionLanguageInstruction(language);

  const previousList =
    previousQuestions.length > 0
      ? `\nPreviously asked (do not repeat):\n${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`
      : "";

  const prompt = `You are an expert interviewer. Generate exactly ONE interview question for a ${role} position at ${company}.

Difficulty: ${difficulty}. ${difficultyGuide[difficulty]}

${langInstruction}

Requirements:
- One question only. Output nothing else.
- Relevant to the role and company.
- Do not repeat any previous questions.${previousList}

Question ${questionIndex + 1} of ${TOTAL_QUESTIONS}:`;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 200,
      temperature: 0.7,
    });

    const text = completion.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Empty response");

    return { question: text, fromFallback: false };
  } catch (error) {
    console.error("[AI] generateQuestion error:", error.message);
    return {
      question: getFallbackQuestion(questionIndex, language),
      fromFallback: true,
    };
  }
}

export async function evaluateAnswer({
  question,
  answer,
  company,
  role,
  difficulty,
  language = "english",
}) {
  const openai = getClient();
  if (!openai) {
    return {
      score: 0,
      feedback: getFallbackFeedback(language),
      fromFallback: true,
    };
  }

  const feedbackLangInstruction = getFeedbackLanguageInstruction(language);

  const prompt = `You are an expert interviewer evaluating a candidate's answer.

Role: ${role} at ${company}
Difficulty: ${difficulty}

Question: ${question}

Candidate's answer: ${answer || "[No answer provided]"}

${feedbackLangInstruction}

Respond in JSON only, no other text:
{
  "score": 1-10,
  "feedback": "2-3 sentences of constructive feedback in the requested language"
}`;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 300,
      temperature: 0.3,
    });

    const text = completion.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Empty response");

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    const defaultFeedback =
      language === "hindi" ? "उत्तर रिकॉर्ड किया गया।" : "Answer recorded.";

    return {
      score: Math.min(10, Math.max(1, Number(parsed.score) || 0)),
      feedback: String(parsed.feedback || defaultFeedback).slice(0, 600),
      fromFallback: false,
    };
  } catch (error) {
    console.error("[AI] evaluateAnswer error:", error.message);
    return {
      score: 0,
      feedback: getFallbackFeedback(language),
      fromFallback: true,
    };
  }
}

/**
 * Evaluate answer quality and decide next question dynamically (single LLM call).
 * Returns evaluation (for internal use) and next question.
 */
export async function evaluateAndDecideNext({
  company,
  role,
  difficulty,
  language = "english",
  questionIndex,
  question,
  answer,
  previousQA = [],
  totalQuestions = TOTAL_QUESTIONS,
}) {
  const openai = getClient();
  if (!openai) {
    return {
      evaluation: { score: 0, feedback: "Evaluation unavailable.", internalNotes: null },
      nextQuestion: getFallbackQuestion(questionIndex + 1, language),
      completed: questionIndex + 1 >= totalQuestions,
      fromFallback: true,
    };
  }

  const langInstruction = getQuestionLanguageInstruction(language);
  const feedbackLang = getFeedbackLanguageInstruction(language);

  const previousContext =
    previousQA.length > 0
      ? `\nPrevious Q&A:\n${previousQA.map((qa, i) => `${i + 1}. Q: ${qa.question}\n   A: ${(qa.answer || "").slice(0, 200)}...`).join("\n")}`
      : "";

  const prompt = `You are an expert interviewer for ${role} at ${company}. Difficulty: ${difficulty}.

Current question: ${question}
Candidate's answer: ${answer || "[No answer provided]"}
${previousContext}

Tasks:
1. Evaluate the answer: score 1-10, brief feedback (for candidate, in requested language), and internal notes (for interviewer only, strengths/weaknesses).
2. Decide the next interview question. Adapt: if the answer was weak or off-topic, you may ask a follow-up or rephrase; if strong, move to a new topic. Do not repeat previous questions.

${langInstruction}
${feedbackLang}

Respond with JSON only:
{
  "evaluation": {
    "score": 1-10,
    "feedback": "2-3 sentences for the candidate",
    "internalNotes": "Brief internal notes (strengths/weaknesses)"
  },
  "nextQuestion": "Exactly one interview question in the requested language",
  "completed": false
}

Set "completed": true only if this was the final question (question ${questionIndex + 1} of ${totalQuestions} and we are done). Otherwise false.`;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 450,
      temperature: 0.4,
    });

    const text = completion.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Empty response");

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    const ev = parsed.evaluation ?? {};
    const score = Math.min(10, Math.max(1, Number(ev.score) || 0));
    const feedback = String(ev.feedback || "").slice(0, 500);
    const internalNotes = ev.internalNotes != null ? String(ev.internalNotes).slice(0, 300) : null;

    return {
      evaluation: {
        score,
        feedback,
        internalNotes,
      },
      nextQuestion: String(parsed.nextQuestion || getFallbackQuestion(questionIndex + 1, language)).trim(),
      completed: Boolean(parsed.completed) || questionIndex + 1 >= totalQuestions,
      fromFallback: false,
    };
  } catch (error) {
    console.error("[AI] evaluateAndDecideNext error:", error.message);
    return {
      evaluation: {
        score: 0,
        feedback: getFallbackFeedback(language),
        internalNotes: null,
      },
      nextQuestion: getFallbackQuestion(questionIndex + 1, language),
      completed: questionIndex + 1 >= totalQuestions,
      fromFallback: true,
    };
  }
}

/**
 * Generate overall interview evaluation and a short verbal summary for TTS.
 */
export async function generateFinalEvaluation({
  company,
  role,
  difficulty,
  language = "english",
  previousQA = [],
}) {
  const openai = getClient();
  const lang = language === "hindi" ? "hindi" : "english";
  const outputLang =
    lang === "hindi"
      ? "Provide all text fields in Hindi (Devanagari script)."
      : "Provide all text fields in English.";

  const defaultEvaluation = {
    score: 70,
    strengths: ["You completed the interview."],
    weaknesses: ["Share more specific examples next time."],
    improvementTips: ["Practice concise answers.", "Quantify your achievements."],
    summary:
      "Thank you for completing the interview. Keep practicing and refining your responses.",
    summaryForSpeech:
      "Great job completing the interview. You did well. Keep practicing and you will do even better next time.",
  };

  if (!openai || previousQA.length === 0) {
    return defaultEvaluation;
  }

  const qaBlock = previousQA
    .map((qa, i) => `Q${i + 1}: ${qa.question}\nA${i + 1}: ${(qa.answer || "").slice(0, 400)}`)
    .join("\n\n");

  const prompt = `You are a supportive career coach. Review this interview for a ${role} position at ${company} (difficulty: ${difficulty}) and give an encouraging final evaluation.

Interview Q&A:
${qaBlock}

${outputLang}

Respond in JSON only:
{
  "score": 0-100,
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "improvementTips": ["tip 1", "tip 2", "tip 3"],
  "summary": "2-4 sentences of encouraging overall feedback for the candidate.",
  "summaryForSpeech": "1-2 short, warm sentences to be read aloud as a verbal summary. Encouraging and natural for speech. No lists."
}`;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 600,
      temperature: 0.5,
    });

    const text = completion.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Empty response");

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    return {
      score: Math.min(100, Math.max(0, Number(parsed.score) ?? 70)),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 5) : defaultEvaluation.strengths,
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.slice(0, 4) : defaultEvaluation.weaknesses,
      improvementTips: Array.isArray(parsed.improvementTips)
        ? parsed.improvementTips.slice(0, 5)
        : defaultEvaluation.improvementTips,
      summary: String(parsed.summary || defaultEvaluation.summary).slice(0, 800),
      summaryForSpeech: String(parsed.summaryForSpeech || defaultEvaluation.summaryForSpeech).slice(0, 300),
    };
  } catch (error) {
    console.error("[AI] generateFinalEvaluation error:", error.message);
    return defaultEvaluation;
  }
}

export { TOTAL_QUESTIONS };
