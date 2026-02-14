import InterviewSetupForm from "@/components/InterviewSetupForm";

interface PageProps {
  searchParams: { company?: string; role?: string };
}

export default function InterviewSetupPage({ searchParams }: PageProps) {
  const company = searchParams.company ?? "";
  const role = searchParams.role ?? "";

  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Interview Setup
        </h1>
        <p className="text-slate-600 mb-8">
          Configure your interview preferences.
        </p>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <InterviewSetupForm company={company} role={role} />
        </div>
      </div>
    </main>
  );
}
