const API_BASE = typeof window !== "undefined" ? (process.env.NEXT_PUBLIC_API_URL || "") : "";

export async function fetchInterviewStart(params: {
  company: string;
  role: string;
  difficulty: string;
  language: string;
}): Promise<{ question: string }> {
  const q = new URLSearchParams(params);
  const res = await fetch(`${API_BASE}/api/interview/start?${q}`);
  if (!res.ok) throw new Error("Failed to start interview");
  return res.json();
}

export async function fetchInterviewProcess(body: {
  company: string;
  role: string;
  difficulty: string;
  language: string;
  questionIndex: number;
  question: string;
  answer: string;
  previousQA: Array<{ question: string; answer: string }>;
}): Promise<{
  nextQuestion: string;
  completed: boolean;
  questionIndex: number;
  totalQuestions: number;
  evaluation?: { score: number; feedback: string; internalNotes?: string | null };
}> {
  const res = await fetch(`${API_BASE}/api/interview/process`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Failed to process answer");
  return res.json();
}

export async function fetchInterviewComplete(
  params: {
    company: string;
    role: string;
    difficulty: string;
    language: string;
    previousQA: Array<{ question: string; answer: string }>;
  }
): Promise<{
  score: number;
  strengths: string[];
  weaknesses: string[];
  improvementTips: string[];
  summary: string;
  summaryForSpeech: string;
}> {
  const res = await fetch(`${API_BASE}/api/interview/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Failed to complete interview");
  return res.json();
}
