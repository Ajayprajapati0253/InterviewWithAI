"use client";

import type { Filters } from "@/lib/interviews";
import { CATEGORIES, DEFAULT_FILTERS } from "@/lib/interviews";

interface FilterBarProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
  companies: string[];
  roles: string[];
}

export default function FilterBar({
  filters,
  onFilterChange,
  companies,
  roles,
}: FilterBarProps) {
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, category: e.target.value });
  };

  const handleCompanyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, company: e.target.value });
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, role: e.target.value });
  };

  const handleClearAll = () => {
    onFilterChange({ ...DEFAULT_FILTERS });
  };

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-white rounded-lg shadow-sm border border-slate-200">
      <select
        className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
        value={filters.category}
        onChange={handleCategoryChange}
      >
        <option value="">All Categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
      <select
        className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
        value={filters.company}
        onChange={handleCompanyChange}
      >
        <option value="">Select Company</option>
        {companies.map((company) => (
          <option key={company} value={company}>
            {company}
          </option>
        ))}
      </select>
      <select
        className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
        value={filters.role}
        onChange={handleRoleChange}
      >
        <option value="">Select Role</option>
        {roles.map((role) => (
          <option key={role} value={role}>
            {role}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="px-4 py-2 rounded-lg border-2 border-red-500 text-red-500 font-medium hover:bg-red-50 transition-colors"
        onClick={handleClearAll}
      >
        Clear All
      </button>
    </div>
  );
}
