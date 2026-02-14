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

export { TOTAL_QUESTIONS };
