export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-slate-500">
          © {new Date().getFullYear()} InterviewAI. Practice for top roles.
        </p>
      </div>
    </footer>
  );
}
