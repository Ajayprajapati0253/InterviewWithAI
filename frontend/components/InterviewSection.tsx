"use client";

import { useMemo, useState } from "react";
import FilterBar from "./FilterBar";
import InterviewGrid from "./InterviewGrid";
import {
  DEFAULT_FILTERS,
  INTERVIEWS,
  filterInterviews,
  getUniqueCompanies,
  getUniqueRoles,
} from "@/lib/interviews";
import type { Filters } from "@/lib/interviews";

export default function InterviewSection() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const companies = useMemo(() => getUniqueCompanies(INTERVIEWS), []);
  const roles = useMemo(() => getUniqueRoles(INTERVIEWS), []);
  const filteredInterviews = useMemo(
    () => filterInterviews(INTERVIEWS, filters),
    [filters]
  );

  return (
    <>
      <section className="mb-10">
        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          companies={companies}
          roles={roles}
        />
      </section>

      <section>
        <InterviewGrid interviews={filteredInterviews} />
      </section>
    </>
  );
}
