import ResultDashboard from "@/components/ResultDashboard";

export default function InterviewResultPage() {
  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Your Interview Results
        </h1>
        <p className="text-slate-600 mb-8">
          Here’s how you did and how you can improve.
        </p>

        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
          <ResultDashboard />
        </div>
      </div>
    </main>
  );
}
