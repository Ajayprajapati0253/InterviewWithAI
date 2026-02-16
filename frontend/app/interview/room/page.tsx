import InterviewRoom from "@/components/InterviewRoom";

interface PageProps {
  searchParams: {
    company?: string;
    role?: string;
    difficulty?: string;
    language?: string;
  };
}

export default function InterviewRoomPage({ searchParams }: PageProps) {
  const language = (searchParams.language === "hindi" ? "hindi" : "english") as "english" | "hindi";
  const difficulty =
    searchParams.difficulty === "beginner" || searchParams.difficulty === "advanced"
      ? searchParams.difficulty
      : "intermediate";

  return (
    <main className="min-h-screen py-4 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <InterviewRoom
        company={searchParams.company}
        role={searchParams.role}
        language={language}
        difficulty={difficulty}
      />
    </main>
  );
}
