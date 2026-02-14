import InterviewSection from "@/components/InterviewSection";

export default function Home() {
  return (
    <main className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <section className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
          Get Interview-ready for top roles!
        </h1>
      </section>

      <InterviewSection />
    </main>
  );
}
