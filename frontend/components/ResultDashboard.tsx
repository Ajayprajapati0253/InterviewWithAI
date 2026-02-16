"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import type { InterviewResult } from "@/lib/resultData";
import { DEFAULT_RESULT, SESSION_STORAGE_KEY } from "@/lib/resultData";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-600";
  return "text-slate-600";
}

function getScoreRingColor(score: number): string {
  if (score >= 80) return "stroke-emerald-500";
  if (score >= 60) return "stroke-amber-500";
  return "stroke-slate-400";
}

function getScoreMessage(score: number): string {
  if (score >= 85) return "Outstanding work!";
  if (score >= 70) return "Well done!";
  if (score >= 55) return "Good effort. Keep practicing!";
  return "You've got this. Try again with these tips.";
}

export default function ResultDashboard() {
  const [result, setResult] = useState<InterviewResult | null>(null);
  const hasSpokenRef = useRef(false);
  const lang = result?.language === "hindi" ? "hindi" : "english";
  const { speak, isSpeaking } = useSpeechSynthesis({
    language: lang,
    rate: 0.9,
    delayBeforeSpeakMs: 600,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as InterviewResult;
        setResult({
          score: Math.min(100, Math.max(0, parsed.score ?? 0)),
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
          improvementAreas: Array.isArray(parsed.improvementAreas)
            ? parsed.improvementAreas
            : [],
          weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
          improvementTips: Array.isArray(parsed.improvementTips) ? parsed.improvementTips : [],
          summary: String(parsed.summary ?? ""),
          summaryForSpeech: parsed.summaryForSpeech,
          company: parsed.company,
          role: parsed.role,
          language: parsed.language,
        });
      } else {
        setResult(DEFAULT_RESULT);
      }
    } catch {
      setResult(DEFAULT_RESULT);
    }
  }, []);

  useEffect(() => {
    if (!result || hasSpokenRef.current || !result.summaryForSpeech) return;
    hasSpokenRef.current = true;
    const intro = "Interview complete. ";
    speak(intro + result.summaryForSpeech);
  }, [result, speak]);

  if (!result) {
    return (
      <div className="animate-pulse h-64 bg-slate-100 rounded-xl" />
    );
  }

  const weaknesses = result.weaknesses?.length ? result.weaknesses : result.improvementAreas;
  const tips = result.improvementTips?.length ? result.improvementTips : [];

  return (
    <div className="space-y-8">
      {result.company && result.role && (
        <p className="text-slate-600 text-sm">
          {result.company} • {result.role}
        </p>
      )}

      {/* Score + encouraging message */}
      <section className="flex flex-col items-center text-center">
        <div className="relative w-36 h-36">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-slate-100"
            />
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              strokeWidth="2.5"
              strokeDasharray={`${result.score}, 100`}
              strokeLinecap="round"
              className={`${getScoreRingColor(result.score)} transition-[stroke-dasharray] duration-700`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className={`text-3xl font-bold tabular-nums ${getScoreColor(result.score)}`}
            >
              {result.score}
            </span>
          </div>
        </div>
        <p className="text-slate-600 font-medium mt-3">Overall Score</p>
        <p className="text-emerald-700 font-medium mt-1 text-sm">
          {getScoreMessage(result.score)}
        </p>
      </section>

      {/* Verbal summary + Listen again */}
      {result.summaryForSpeech && (
        <section>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
              Your summary
            </h2>
            <button
              type="button"
              onClick={() => speak(result.summaryForSpeech!)}
              disabled={isSpeaking}
              className="text-xs text-slate-500 hover:text-slate-700 disabled:opacity-50 flex items-center gap-1"
            >
              {isSpeaking ? "Speaking…" : "Listen again"}
            </button>
          </div>
          <p className="text-slate-700 leading-relaxed italic">
            "{result.summaryForSpeech}"
          </p>
        </section>
      )}

      {/* Strengths */}
      <section>
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-3">
          What you did well
        </h2>
        <ul className="space-y-2">
          {result.strengths.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-slate-700">
              <span className="text-emerald-500 mt-1 shrink-0">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Weaknesses / Areas to grow */}
      {weaknesses.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-3">
            Areas to grow
          </h2>
          <ul className="space-y-2">
            {weaknesses.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-700">
                <span className="text-amber-500 mt-1 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Improvement tips */}
      {tips.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-3">
            Tips for next time
          </h2>
          <ul className="space-y-2">
            {tips.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-700">
                <span className="text-violet-500 mt-1 shrink-0">→</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Summary */}
      <section>
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-3">
          Full feedback
        </h2>
        <p className="text-slate-700 leading-relaxed">{result.summary}</p>
      </section>

      {/* Actions */}
      <div className="pt-4 flex gap-3">
        <Link
          href="/"
          className="flex-1 py-3 px-4 rounded-lg bg-slate-800 text-white font-medium text-center hover:bg-slate-700 transition-colors"
        >
          Back to Interviews
        </Link>
      </div>
    </div>
  );
}
