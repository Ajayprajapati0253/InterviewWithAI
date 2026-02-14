"use client";

import Link from "next/link";

interface InterviewCardProps {
  companyName: string;
  roleTitle: string;
}

export default function InterviewCard({ companyName, roleTitle }: InterviewCardProps) {
  const params = new URLSearchParams({
    company: companyName,
    role: roleTitle,
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-200">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-lg bg-slate-200 flex items-center justify-center text-slate-500 font-semibold text-sm">
          {companyName.slice(0, 2)}
        </div>
        <div>
          <h3 className="font-semibold text-slate-800">{roleTitle}</h3>
          <p className="text-sm text-slate-500">{companyName}</p>
        </div>
      </div>
      <Link
        href={`/interview/setup?${params.toString()}`}
        className="block w-full py-2.5 px-4 rounded-lg bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors text-center"
      >
        Start Interview
      </Link>
    </div>
  );
}
