"use client";

export type AIMode = "idle" | "listening" | "thinking" | "speaking";

const LABELS: Record<AIMode, string> = {
  idle: "Ready",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
};

const OVERLAY_STYLES: Record<AIMode, string> = {
  idle: "bg-slate-700/80 text-slate-200",
  listening: "bg-emerald-900/80 text-emerald-200",
  thinking: "bg-amber-900/80 text-amber-200",
  speaking: "bg-violet-900/80 text-violet-200",
};

interface AIAvatarProps {
  mode: AIMode;
  /** Optional: path to looped MP4 (e.g. /avatar.mp4). If not set, shows animated fallback. */
  videoSrc?: string;
  className?: string;
}

export default function AIAvatar({ mode, videoSrc, className = "" }: AIAvatarProps) {
  return (
    <div
      className={`relative aspect-video max-h-40 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 ${className}`}
    >
      {videoSrc ? (
        <video
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <AnimatedAvatarFallback mode={mode} />
      )}

      <div
        className={`absolute bottom-0 left-0 right-0 py-2 px-3 text-center text-sm font-medium transition-colors ${OVERLAY_STYLES[mode]}`}
      >
        {LABELS[mode]}
      </div>
    </div>
  );
}

/** Animated AI-style avatar: human-like but clearly synthetic (gradient orb + subtle face). */
function AnimatedAvatarFallback({ mode }: { mode: AIMode }) {
  const isListening = mode === "listening";
  const isThinking = mode === "thinking";
  const isSpeaking = mode === "speaking";
  const isIdle = mode === "idle";

  const glowClass =
    isListening
      ? "bg-emerald-500/30 animate-pulse"
      : isThinking
        ? "bg-amber-500/30 animate-pulse"
        : isSpeaking
          ? "bg-violet-500/30 animate-avatar-speak"
          : "bg-slate-500/20";

  const mouthClass =
    isListening
      ? "bg-emerald-400/80"
      : isThinking
        ? "bg-amber-400/80 animate-pulse"
        : "bg-violet-400/80 animate-avatar-mouth";

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800">
      <div className={`absolute w-24 h-24 rounded-full opacity-40 transition-all duration-500 ${glowClass}`} />
      <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 shadow-inner flex items-center justify-center border border-slate-500/50">
        <div className="absolute flex gap-4 -top-1">
          <div
            className={`w-2 h-2 rounded-full bg-slate-300 transition-all duration-300 ${
              isListening || isIdle ? "opacity-90" : "opacity-70 animate-blink"
            }`}
          />
          <div
            className={`w-2 h-2 rounded-full bg-slate-300 transition-all duration-300 ${
              isListening || isIdle ? "opacity-90" : "opacity-70 animate-blink"
            }`}
          />
        </div>
        <div
          className={`absolute bottom-4 w-4 h-1 rounded-full transition-all duration-300 ${mouthClass}`}
          style={{ transformOrigin: "center" }}
        />
      </div>
      {/* Grid overlay - subtle "digital" feel */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `
            linear-gradient(to right, white 1px, transparent 1px),
            linear-gradient(to bottom, white 1px, transparent 1px)
          `,
          backgroundSize: "20px 20px",
        }}
      />
    </div>
  );
}
