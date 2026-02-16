"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchInterviewStart, fetchInterviewProcess } from "@/lib/api";

export type InterviewPhase = "idle" | "listening" | "thinking" | "speaking";

const DEFAULT_DURATION_SEC = 15 * 60; // 15 min

export interface UseInterviewLoopOptions {
  company: string;
  role: string;
  difficulty: string;
  language: string;
  durationSec?: number;
  apiEnabled?: boolean;
}

export interface UseInterviewLoopResult {
  phase: InterviewPhase;
  question: string | null;
  questionIndex: number;
  previousQA: Array<{ question: string; answer: string }>;
  completed: boolean;
  timeRemainingSec: number;
  startInterview: () => Promise<void>;
  submitAnswer: (answerText: string) => Promise<void>;
  setPhase: (p: InterviewPhase) => void;
  error: string | null;
}

export function useInterviewLoop({
  company,
  role,
  difficulty,
  language,
  durationSec = DEFAULT_DURATION_SEC,
  apiEnabled = true,
}: UseInterviewLoopOptions): UseInterviewLoopResult {
  const [phase, setPhase] = useState<InterviewPhase>("idle");
  const [question, setQuestion] = useState<string | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [previousQA, setPreviousQA] = useState<Array<{ question: string; answer: string }>>([]);
  const [completed, setCompleted] = useState(false);
  const [timeRemainingSec, setTimeRemainingSec] = useState(durationSec);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (phase === "idle" || completed) return;
    timerRef.current = setInterval(() => {
      setTimeRemainingSec((s) => {
        if (s <= 1) {
          stopTimer();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return stopTimer;
  }, [phase, completed, stopTimer]);

  const startInterview = useCallback(async () => {
    setError(null);
    setCompleted(false);
    setQuestionIndex(0);
    setPreviousQA([]);
    setTimeRemainingSec(durationSec);

    if (!apiEnabled) {
      setQuestion("Tell me about yourself and your relevant experience for this role.");
      setPhase("speaking");
      return;
    }

    try {
      setPhase("thinking");
      const { question: firstQuestion } = await fetchInterviewStart({
        company: company || "Company",
        role: role || "Role",
        difficulty: difficulty || "intermediate",
        language: language || "english",
      });
      setQuestion(firstQuestion);
      setPhase("speaking");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start interview");
      setPhase("idle");
      setQuestion("Tell me about yourself and your relevant experience for this role.");
      setPhase("speaking");
    }
  }, [apiEnabled, company, role, difficulty, language, durationSec]);

  const submitAnswer = useCallback(
    async (answerText: string) => {
      const currentQ = question;
      if (!currentQ) return;

      setPhase("thinking");

      if (!apiEnabled) {
        const fallbackNext =
          "Describe a challenging project you worked on. What was your approach and outcome?";
        setPreviousQA((qa) => [...qa, { question: currentQ, answer: answerText }]);
        setQuestion(fallbackNext);
        setQuestionIndex((i) => i + 1);
        if (questionIndex + 1 >= 5) {
          setCompleted(true);
          setPhase("idle");
        } else {
          setPhase("speaking");
        }
        return;
      }

      try {
        const result = await fetchInterviewProcess({
          company: company || "Company",
          role: role || "Role",
          difficulty: difficulty || "intermediate",
          language: language || "english",
          questionIndex,
          question: currentQ,
          answer: answerText,
          previousQA,
        });

        setPreviousQA((qa) => [...qa, { question: currentQ, answer: answerText }]);

        if (result.completed) {
          setCompleted(true);
          setPhase("idle");
          setQuestion(null);
          return;
        }

        setQuestion(result.nextQuestion);
        setQuestionIndex(result.questionIndex);
        setPhase("speaking");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to process answer");
        setPhase("listening");
      }
    },
    [question, questionIndex, previousQA, apiEnabled, company, role, difficulty, language]
  );
  return {
    phase,
    question,
    questionIndex,
    previousQA,
    completed,
    timeRemainingSec,
    startInterview,
    submitAnswer,
    setPhase,
    error,
  };
}
