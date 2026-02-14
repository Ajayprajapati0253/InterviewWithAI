import type { Interview } from "@/lib/interviews";
import InterviewCard from "./InterviewCard";

interface InterviewGridProps {
  interviews: Interview[];
}

export default function InterviewGrid({ interviews }: InterviewGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {interviews.map((interview, index) => (
        <InterviewCard
          key={`${interview.companyName}-${interview.roleTitle}-${index}`}
          companyName={interview.companyName}
          roleTitle={interview.roleTitle}
        />
      ))}
    </div>
  );
}
