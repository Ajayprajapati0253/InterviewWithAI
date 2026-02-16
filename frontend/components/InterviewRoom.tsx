"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { SESSION_STORAGE_KEY, DEFAULT_RESULT } from "@/lib/resultData";
import { fetchInterviewComplete } from "@/lib/api";
import { useMediaStream } from "@/hooks/useMediaStream";
import { useSpeechRecognition, type SpeechLanguage } from "@/hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { useInterviewLoop } from "@/hooks/useInterviewLoop";
import AIAvatar from "./AIAvatar";

interface InterviewRoomProps {
  company?: string;
  role?: string;
  language?: SpeechLanguage;
  difficulty?: string;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

const API_ENABLED = typeof window !== "undefined" && !!process.env.NEXT_PUBLIC_API_URL;

export default function InterviewRoom({
  company,
  role,
  language = "english",
  difficulty = "intermediate",
}: InterviewRoomProps) {
  const router = useRouter();
  const [micMuted, setMicMuted] = useState(false);
  const hasStartedRef = useRef(false);

  const {
    phase,
    question,
    questionIndex,
    previousQA,
    completed,
    timeRemainingSec,
    startInterview,
    submitAnswer,
    setPhase,
    error: loopError,
  } = useInterviewLoop({
    company: company || "Company",
    role: role || "Role",
    difficulty,
    language,
    durationSec: 15 * 60,
    apiEnabled: API_ENABLED,
  });

  const { speak: speakQuestion, isSpeaking: isTTSSpeaking, onSpeakEnd } = useSpeechSynthesis({
    language,
    rate: 0.92,
    delayBeforeSpeakMs: 500,
  });

  const {
    videoRef: setVideoRef,
    error: mediaError,
    isReady: mediaReady,
  } = useMediaStream({ video: true, audio: true });

  const {
    transcript,
    interimTranscript,
    isListening,
    error: speechError,
    getFinalTranscript,
    reset: resetSpeech,
  } = useSpeechRecognition({ language, enabled: !micMuted && phase === "listening" });

  const displayAnswer = [transcript, interimTranscript].filter(Boolean).join(" ").trim();

  useEffect(() => {
    if (phase === "speaking" && question) {
      speakQuestion(question);
    }
  }, [phase, question, speakQuestion]);

  useEffect(() => {
    if (phase !== "speaking") return;
    onSpeakEnd(() => setPhase("listening"));
  }, [phase, onSpeakEnd, setPhase]);

  const hasNavigatedRef = useRef(false);

  const saveResultAndNavigate = async (qa: Array<{ question: string; answer: string }>) => {
    if (hasNavigatedRef.current) return;
    hasNavigatedRef.current = true;
    setPhase("idle");

    try {
      if (API_ENABLED && qa.length > 0) {
        const ev = await fetchInterviewComplete({
          company: company || "Company",
          role: role || "Role",
          difficulty,
          language,
          previousQA: qa,
        });
        sessionStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({
            score: ev.score,
            strengths: ev.strengths,
            improvementAreas: ev.weaknesses,
            weaknesses: ev.weaknesses,
            improvementTips: ev.improvementTips,
            summary: ev.summary,
            summaryForSpeech: ev.summaryForSpeech,
            company,
            role,
            language,
          })
        );
      } else {
        sessionStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ ...DEFAULT_RESULT, company, role, language })
        );
      }
    } catch {
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ ...DEFAULT_RESULT, company, role, language })
      );
    }
    router.push("/interview/result");
  };

  useEffect(() => {
    if (timeRemainingSec === 0 && phase !== "idle") {
      saveResultAndNavigate(previousQA);
    }
  }, [timeRemainingSec, phase, previousQA]);

  useEffect(() => {
    if (completed) {
      saveResultAndNavigate(previousQA);
    }
  }, [completed, previousQA]);

  const handleStart = async () => {
    hasStartedRef.current = true;
    resetSpeech();
    await startInterview();
  };

  const handleSubmitAnswer = async () => {
    const text = getFinalTranscript();
    resetSpeech();
    await submitAnswer(text || "");
  };

  const avatarMode: "idle" | "listening" | "thinking" | "speaking" =
    phase === "thinking"
      ? "thinking"
      : isTTSSpeaking
        ? "speaking"
        : phase === "listening"
          ? "listening"
          : phase === "idle"
            ? "idle"
            : "listening";

  if (phase === "idle" && !hasStartedRef.current) {
    return (
      <div className="flex flex-col min-h-[600px] w-full max-w-6xl mx-auto rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
        <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8">
          <h2 className="text-xl font-semibold text-slate-800">Ready to start?</h2>
          <p className="text-slate-600 text-center max-w-md">
            You have 15 minutes. The AI will ask questions and listen to your answers.
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="px-6 py-3 rounded-lg bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors"
          >
            Start Interview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[600px] w-full max-w-6xl mx-auto rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center justify-between py-4 px-4 border-b border-slate-200 bg-white shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-600">
            {company && role ? `${company} • ${role}` : "Interview"}
          </span>
          <span className="text-sm text-slate-400">
            Question {questionIndex + 1}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg">
            <span className="text-slate-500 text-sm">⏱</span>
            <span className="font-mono font-medium text-slate-700 tabular-nums">
              {formatTime(timeRemainingSec)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMicMuted((m) => !m)}
            className={`p-2.5 rounded-lg border transition-colors ${
              !micMuted
                ? "bg-red-50 border-red-200 text-red-600"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100"
            }`}
            title={micMuted ? "Mic off" : "Mic on"}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M12 2a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4Z" />
              <path d="M5 10v1a7 7 0 0 0 14 0v-1h2v1a9 9 0 0 1-18 0v-1h2Z" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        <div className="flex-1 flex flex-col min-w-0 border-r border-slate-200">
          <div className="flex-1 flex flex-col gap-6 p-6 overflow-auto">
            <section className="shrink-0">
              <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">
                AI Interviewer
              </h2>
              <AIAvatar mode={avatarMode} />
            </section>

            <section>
              <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">
                Question
              </h2>
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-100 min-h-[100px]">
                <p className="text-slate-800 text-lg leading-relaxed">
                  {question || "—"}
                </p>
              </div>
              {phase === "speaking" && (
                <button
                  type="button"
                  onClick={() => question && speakQuestion(question)}
                  disabled={isTTSSpeaking}
                  className="text-xs text-slate-500 hover:text-slate-700 disabled:opacity-50 mt-1"
                >
                  {isTTSSpeaking ? "Speaking…" : "Listen again"}
                </button>
              )}
            </section>

            <section className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide">
                  Your answer
                </h2>
                {phase === "listening" && isListening && (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-600">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    Listening
                  </span>
                )}
              </div>
              {(loopError || speechError) && (
                <p className="text-sm text-amber-600 mb-2">{loopError || speechError}</p>
              )}
              <div className="flex-1 min-h-[120px] p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 overflow-auto">
                {displayAnswer ? (
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {transcript && <span>{transcript}</span>}
                    {interimTranscript && <span className="text-slate-500"> {interimTranscript}</span>}
                  </p>
                ) : (
                  <p className="text-slate-400 italic">
                    {phase === "listening"
                      ? `Speak your answer. Language: ${language === "hindi" ? "Hindi" : "English"}.`
                      : phase === "thinking"
                        ? "Evaluating your answer…"
                        : "—"}
                  </p>
                )}
              </div>
            </section>

            <div className="flex justify-between pt-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sessionStorage.setItem(
                    SESSION_STORAGE_KEY,
                    JSON.stringify({ ...DEFAULT_RESULT, company, role })
                  );
                  router.push("/interview/result");
                }}
                className="px-5 py-2.5 rounded-lg border-2 border-red-500 text-red-600 font-medium hover:bg-red-50 transition-colors"
              >
                End Interview
              </button>
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={phase !== "listening"}
                className="px-5 py-2.5 rounded-lg bg-slate-800 text-white font-medium hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Submit answer
              </button>
            </div>
          </div>
        </div>

        <aside className="w-80 lg:w-96 shrink-0 flex flex-col bg-slate-50 border-l border-slate-200">
          <div className="p-3 border-b border-slate-200">
            <h2 className="text-sm font-medium text-slate-600">You</h2>
          </div>
          <div className="flex-1 min-h-0 p-3 relative flex items-center justify-center bg-slate-900/5">
            {mediaError ? (
              <div className="text-center p-4 text-red-600 text-sm">{mediaError}</div>
            ) : (
              <>
                <video
                  ref={setVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-video object-cover rounded-xl border border-slate-200 bg-slate-900"
                  style={{ transform: "scaleX(-1)" }}
                />
                {!mediaReady && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-slate-800/80 text-white text-sm">
                    Starting camera…
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
