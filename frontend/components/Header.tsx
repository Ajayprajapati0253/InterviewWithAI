import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Link
          href="/"
          className="text-xl font-bold text-slate-900 hover:text-slate-700 transition-colors"
        >
          InterviewAI
        </Link>
      </div>
    </header>
  );
}
