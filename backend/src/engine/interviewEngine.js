import { evaluateAndDecideNext, TOTAL_QUESTIONS } from "../services/aiService.js";

/**
 * Context for processing an interview answer.
 * @typedef {Object} ProcessAnswerContext
 * @property {string} company
 * @property {string} role
 * @property {string} difficulty
 * @property {string} language
 * @property {number} questionIndex
 * @property {Array<{question: string, answer: string}>} [previousQA]
 */

/**
 * Result of processing one answer.
 * @typedef {Object} ProcessAnswerResult
 * @property {string} nextQuestion - Next question to show the user
 * @property {boolean} completed - Whether the interview is complete
 * @property {number} questionIndex - Index of the next question (or total if completed)
 * @property {number} totalQuestions
 * @property {Object} evaluation - Internal evaluation (score, feedback, internalNotes)
 */

/**
 * Process a single interview answer: evaluate quality and get the next question.
 * Modular interview engine; uses AI to evaluate and decide next question dynamically.
 *
 * @param {ProcessAnswerContext} context
 * @param {string} question - The question that was answered
 * @param {string} answer - Transcribed answer from frontend
 * @returns {Promise<ProcessAnswerResult>}
 */
export async function processAnswer(context, question, answer) {
  const {
    company = "Company",
    role = "Role",
    difficulty = "intermediate",
    language = "english",
    questionIndex = 0,
    previousQA = [],
  } = context;

  const result = await evaluateAndDecideNext({
    company,
    role,
    difficulty,
    language,
    questionIndex,
    question,
    answer: answer || "",
    previousQA,
    totalQuestions: TOTAL_QUESTIONS,
  });

  const nextIndex = result.completed ? questionIndex + 1 : questionIndex + 1;

  return {
    nextQuestion: result.nextQuestion,
    completed: result.completed,
    questionIndex: nextIndex,
    totalQuestions: TOTAL_QUESTIONS,
    evaluation: result.evaluation,
  };
}

export { TOTAL_QUESTIONS } from "../services/aiService.js";
