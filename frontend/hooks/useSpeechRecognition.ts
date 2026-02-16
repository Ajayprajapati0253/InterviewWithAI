"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const RecognitionConstructor =
  typeof window !== "undefined"
    ? (window as unknown as { SpeechRecognition?: new () => SpeechRecognition; webkitSpeechRecognition?: new () => SpeechRecognition }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition }).webkitSpeechRecognition
    : undefined;

export type SpeechLanguage = "english" | "hindi";

const LANG_MAP: Record<SpeechLanguage, string> = {
  english: "en-IN",
  hindi: "hi-IN",
};

export interface UseSpeechRecognitionOptions {
  language: SpeechLanguage;
  enabled?: boolean;
}

export interface UseSpeechRecognitionResult {
  /** Committed transcript (final results only). */
  transcript: string;
  /** Current interim (in-progress) phrase. */
  interimTranscript: string;
  isListening: boolean;
  error: string | null;
  /** Full text to send: transcript + interim, trimmed. */
  getFinalTranscript: () => string;
  /** Clear transcript and interim (e.g. when switching question). */
  reset: () => void;
}

export function useSpeechRecognition({
  language,
  enabled = true,
}: UseSpeechRecognitionOptions): UseSpeechRecognitionResult {
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const lang = LANG_MAP[language] ?? "en-IN";

  const getFinalTranscript = useCallback(() => {
    const full = [transcript, interimTranscript].filter(Boolean).join(" ").trim();
    return full;
  }, [transcript, interimTranscript]);

  const reset = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
  }, []);

  useEffect(() => {
    if (!RecognitionConstructor || !enabled) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new RecognitionConstructor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let final = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) {
          final += text;
        } else {
          interim += text;
        }
      }
      if (final) {
        setTranscript((prev) => (prev + " " + final).trim());
      }
      setInterimTranscript(interim);
    };

    recognition.onstart = () => {
      setError(null);
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
      if (enabled) {
        try {
          recognition.start();
        } catch {
          // already started or not allowed
        }
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "no-speech" || event.error === "aborted") return;
      setError(event.error === "not-allowed" ? "Microphone access denied." : event.error);
    };

    recognitionRef.current = recognition;

    if (enabled) {
      try {
        recognition.start();
      } catch (e) {
        setError("Could not start speech recognition.");
      }
    }

    return () => {
      try {
        recognition.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
      setIsListening(false);
    };
  }, [lang, enabled]);

  return {
    transcript,
    interimTranscript,
    isListening,
    error,
    getFinalTranscript,
    reset,
  };
}
