import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-6">
        <Link
          href="/"
          className="text-xl font-bold text-slate-900 hover:text-slate-700 transition-colors"
        >
          InterviewAI
        </Link>
        <Link
          href="/setup/device"
          className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          Device setup
        </Link>
      </div>
      </div>
    </header>
  );
}
