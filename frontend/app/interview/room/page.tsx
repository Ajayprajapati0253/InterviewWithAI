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
  return (
    <main className="min-h-screen py-4 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <InterviewRoom
        company={searchParams.company}
        role={searchParams.role}
      />
    </main>
  );
}
