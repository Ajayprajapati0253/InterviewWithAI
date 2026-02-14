"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DUMMY_QUESTIONS } from "@/lib/questions";
import { SESSION_STORAGE_KEY, DEFAULT_RESULT } from "@/lib/resultData";

interface InterviewRoomProps {
  company?: string;
  role?: string;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function InterviewRoom({ company, role }: InterviewRoomProps) {
  const router = useRouter();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [micActive, setMicActive] = useState(false);

  const answer = answers[currentQuestion] ?? "";

  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const question = DUMMY_QUESTIONS[currentQuestion];
  const hasNext = currentQuestion < DUMMY_QUESTIONS.length - 1;
  const hasPrev = currentQuestion > 0;

  return (
    <div className="flex flex-col min-h-[600px] max-w-4xl mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between py-4 px-4 border-b border-slate-200 bg-white rounded-t-xl">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-600">
            {company && role ? `${company} • ${role}` : "Interview"}
          </span>
          <span className="text-sm text-slate-400">
            Question {currentQuestion + 1} of {DUMMY_QUESTIONS.length}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg">
            <span className="text-slate-500 text-sm">⏱</span>
            <span className="font-mono font-medium text-slate-700 tabular-nums">
              {formatTime(timerSeconds)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMicActive(!micActive)}
            className={`p-2.5 rounded-lg border transition-colors ${
              micActive
                ? "bg-red-50 border-red-200 text-red-600"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100"
            }`}
            title={micActive ? "Mic on" : "Mic off"}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5"
            >
              <path d="M12 2a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4Z" />
              <path d="M5 10v1a7 7 0 0 0 14 0v-1h2v1a9 9 0 0 1-18 0v-1h2Z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col gap-6 p-6 bg-white border-x border-b border-slate-200 overflow-hidden">
        {/* Question panel */}
        <section>
          <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">
            Question
          </h2>
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-100 min-h-[120px]">
            <p className="text-slate-800 text-lg leading-relaxed">{question}</p>
          </div>
        </section>

        {/* Answer area */}
        <section className="flex-1 flex flex-col min-h-0">
          <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">
            Your answer
          </h2>
          <textarea
            value={answer}
            onChange={(e) =>
              setAnswers((prev) => ({
                ...prev,
                [currentQuestion]: e.target.value,
              }))
            }
            placeholder="Type your answer here..."
            className="flex-1 min-h-[180px] p-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent resize-none"
            rows={6}
          />
        </section>

        {/* Question navigation */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCurrentQuestion((q) => Math.max(0, q - 1))}
              disabled={!hasPrev}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() =>
                setCurrentQuestion((q) =>
                  Math.min(DUMMY_QUESTIONS.length - 1, q + 1)
                )
              }
              disabled={!hasNext}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
            >
              Next
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem(
                SESSION_STORAGE_KEY,
                JSON.stringify({
                  ...DEFAULT_RESULT,
                  company: company || undefined,
                  role: role || undefined,
                })
              );
              router.push("/interview/result");
            }}
            className="px-5 py-2.5 rounded-lg border-2 border-red-500 text-red-600 font-medium hover:bg-red-50 transition-colors"
          >
            End Interview
          </button>
        </div>
      </div>
    </div>
  );
}
