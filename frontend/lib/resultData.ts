export interface InterviewResult {
  score: number;
  strengths: string[];
  improvementAreas: string[];
  weaknesses?: string[];
  improvementTips?: string[];
  summary: string;
  /** Short summary for TTS (encouraging, spoken). */
  summaryForSpeech?: string;
  company?: string;
  role?: string;
  language?: "english" | "hindi";
}

export const SESSION_STORAGE_KEY = "interviewResult";

export const DEFAULT_RESULT: InterviewResult = {
  score: 82,
  strengths: [
    "Clear communication and structured responses",
    "Strong relevant experience with examples",
    "Good awareness of team dynamics",
  ],
  improvementAreas: [
    "Expand on specific metrics and outcomes",
    "Prepare more concise answers for time-constrained scenarios",
  ],
  weaknesses: [
    "Could add more specific metrics",
    "Answers could be more concise under time pressure",
  ],
  improvementTips: [
    "Practice the STAR method for behavioral questions.",
    "Quantify achievements with numbers where possible.",
  ],
  summary:
    "You demonstrated solid preparation and professional demeanor throughout the interview. Your responses showed relevant experience and clear thinking. Focusing on quantifiable achievements and refining your storytelling will strengthen future interviews.",
  summaryForSpeech:
    "Great job on your interview. You communicated clearly and showed good experience. Keep practicing and you'll do even better next time.",
};
