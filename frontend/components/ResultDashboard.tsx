"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { InterviewResult } from "@/lib/resultData";
import { DEFAULT_RESULT, SESSION_STORAGE_KEY } from "@/lib/resultData";

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-600";
  return "text-red-600";
}

function getScoreRingColor(score: number): string {
  if (score >= 80) return "stroke-emerald-500";
  if (score >= 60) return "stroke-amber-500";
  return "stroke-red-500";
}

export default function ResultDashboard() {
  const [result, setResult] = useState<InterviewResult | null>(null);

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
          summary: String(parsed.summary ?? ""),
          company: parsed.company,
          role: parsed.role,
        });
      } else {
        setResult(DEFAULT_RESULT);
      }
    } catch {
      setResult(DEFAULT_RESULT);
    }
  }, []);

  if (!result) {
    return (
      <div className="animate-pulse h-64 bg-slate-100 rounded-xl" />
    );
  }

  return (
    <div className="space-y-8">
      {result.company && result.role && (
        <p className="text-slate-600 text-sm">
          {result.company} • {result.role}
        </p>
      )}

      {/* Score */}
      <section className="flex flex-col items-center">
        <div className="relative w-32 h-32">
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
              className={`text-2xl font-bold tabular-nums ${getScoreColor(result.score)}`}
            >
              {result.score}
            </span>
          </div>
        </div>
        <p className="text-slate-600 font-medium mt-3">Overall Score</p>
      </section>

      {/* Strengths */}
      <section>
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-3">
          Strengths
        </h2>
        <ul className="space-y-2">
          {result.strengths.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-slate-700"
            >
              <span className="text-emerald-500 mt-1 shrink-0">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Improvement areas */}
      <section>
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-3">
          Areas for Improvement
        </h2>
        <ul className="space-y-2">
          {result.improvementAreas.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-slate-700"
            >
              <span className="text-amber-500 mt-1 shrink-0">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Summary */}
      <section>
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-3">
          Summary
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
