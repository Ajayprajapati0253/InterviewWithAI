"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SelectField from "./SelectField";

const DIFFICULTY_OPTIONS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

const LANGUAGE_OPTIONS = [
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi" },
];

interface InterviewSetupFormProps {
  company: string;
  role: string;
}

export default function InterviewSetupForm({ company, role }: InterviewSetupFormProps) {
  const router = useRouter();
  const [difficulty, setDifficulty] = useState("intermediate");
  const [language, setLanguage] = useState("english");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      company,
      role,
      difficulty,
      language,
    });
    router.push(`/interview/room?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg bg-slate-50 p-4 border border-slate-100">
        <p className="text-slate-600">
          <span className="font-medium text-slate-800">Company:</span> {company || "—"}
        </p>
        <p className="text-slate-600 mt-1">
          <span className="font-medium text-slate-800">Role:</span> {role || "—"}
        </p>
      </div>

      <SelectField
        id="difficulty"
        label="Difficulty"
        value={difficulty}
        options={DIFFICULTY_OPTIONS}
        onChange={setDifficulty}
      />

      <SelectField
        id="language"
        label="Language"
        value={language}
        options={LANGUAGE_OPTIONS}
        onChange={setLanguage}
      />

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 py-3 px-4 rounded-lg bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors"
        >
          Start Interview
        </button>
        <Link
          href="/"
          className="py-3 px-4 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
