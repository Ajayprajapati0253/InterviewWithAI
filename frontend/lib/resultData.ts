export interface InterviewResult {
  score: number;
  strengths: string[];
  improvementAreas: string[];
  summary: string;
  company?: string;
  role?: string;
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
  summary:
    "You demonstrated solid preparation and professional demeanor throughout the interview. Your responses showed relevant experience and clear thinking. Focusing on quantifiable achievements and refining your storytelling will strengthen future interviews.",
};
