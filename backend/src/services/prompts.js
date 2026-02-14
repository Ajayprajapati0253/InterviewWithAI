/** Supported interview languages */
export const LANGUAGES = {
  ENGLISH: "english",
  HINDI: "hindi",
};

/** Language-specific instruction for AI output */
export function getLanguageInstruction(language) {
  const lang = String(language || "").toLowerCase();
  if (lang === LANGUAGES.HINDI) {
    return {
      outputLanguage: "Hindi",
      instruction:
        "Generate your response entirely in Hindi (हिंदी). Use Devanagari script. The candidate may answer in Hindi.",
    };
  }
  return {
    outputLanguage: "English",
    instruction: "Generate your response entirely in English.",
  };
}

/** Instruction for question generation */
export function getQuestionLanguageInstruction(language) {
  const { outputLanguage, instruction } = getLanguageInstruction(language);
  return `Output language: ${outputLanguage}. ${instruction}`;
}

/** Instruction for evaluation feedback */
export function getFeedbackLanguageInstruction(language) {
  const { outputLanguage, instruction } = getLanguageInstruction(language);
  return `Provide the feedback field in ${outputLanguage}. ${instruction}`;
}
