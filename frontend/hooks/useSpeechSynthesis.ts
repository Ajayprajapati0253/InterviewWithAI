"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type TTSLanguage = "english" | "hindi";

const LANG_PREF: Record<TTSLanguage, string[]> = {
  english: ["en-IN", "en_US", "en-GB", "en"],
  hindi: ["hi-IN", "hi"],
};

const DEFAULT_RATE = 0.92;
const DEFAULT_PITCH = 1;
const DELAY_BEFORE_SPEAK_MS = 400;

function getVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const list = typeof window !== "undefined" ? window.speechSynthesis.getVoices() : [];
    if (list.length > 0) {
      resolve(list);
      return;
    }
    if (typeof window === "undefined") {
      resolve([]);
      return;
    }
    window.speechSynthesis.onvoiceschanged = () => {
      resolve(window.speechSynthesis.getVoices());
    };
  });
}

function selectVoice(voices: SpeechSynthesisVoice[], lang: TTSLanguage): SpeechSynthesisVoice | null {
  const prefs = LANG_PREF[lang];
  for (const code of prefs) {
    const v = voices.find(
      (voice) => voice.lang.toLowerCase().replace("_", "-") === code.toLowerCase()
    );
    if (v) return v;
  }
  for (const code of prefs) {
    const v = voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(code.split("-")[0])
    );
    if (v) return v;
  }
  return voices[0] ?? null;
}

export interface UseSpeechSynthesisOptions {
  language: TTSLanguage;
  rate?: number;
  pitch?: number;
  delayBeforeSpeakMs?: number;
}

export interface UseSpeechSynthesisResult {
  speak: (text: string) => void;
  cancel: () => void;
  isSpeaking: boolean;
  isSupported: boolean;
  /** Called when the current utterance finishes (end or error). */
  onSpeakEnd: (fn: () => void) => void;
}

export function useSpeechSynthesis({
  language,
  rate = DEFAULT_RATE,
  pitch = DEFAULT_PITCH,
  delayBeforeSpeakMs = DELAY_BEFORE_SPEAK_MS,
}: UseSpeechSynthesisOptions): UseSpeechSynthesisResult {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const delayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onEndCallbackRef = useRef<(() => void) | null>(null);

  const onSpeakEnd = useCallback((fn: () => void) => {
    onEndCallbackRef.current = fn;
  }, []);

  useEffect(() => {
    if (!isSupported) return;
    getVoices().then((list) => {
      voicesRef.current = list;
    });
  }, [isSupported]);

  const cancel = useCallback(() => {
    if (typeof window === "undefined") return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!text.trim() || !isSupported) return;

      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
        delayTimeoutRef.current = null;
      }
      cancel();

      const delay = Math.max(0, delayBeforeSpeakMs);
      delayTimeoutRef.current = setTimeout(() => {
        delayTimeoutRef.current = null;
        const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
        const voice = selectVoice(voices, language);

        const u = new SpeechSynthesisUtterance(text.trim());
        u.rate = rate;
        u.pitch = pitch;
        if (voice) u.voice = voice;
        u.lang = language === "hindi" ? "hi-IN" : "en-IN";

        u.onstart = () => setIsSpeaking(true);
        u.onend = () => {
          setIsSpeaking(false);
          onEndCallbackRef.current?.();
          onEndCallbackRef.current = null;
        };
        u.onerror = () => {
          setIsSpeaking(false);
          onEndCallbackRef.current?.();
          onEndCallbackRef.current = null;
        };

        window.speechSynthesis.speak(u);
      }, delay);
    },
    [isSupported, language, rate, pitch, delayBeforeSpeakMs, cancel]
  );

  useEffect(() => {
    return () => {
      if (delayTimeoutRef.current) clearTimeout(delayTimeoutRef.current);
      cancel();
    };
  }, [cancel]);

  return { speak, cancel, isSpeaking, isSupported, onSpeakEnd };
}
