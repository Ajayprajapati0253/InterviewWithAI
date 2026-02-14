export interface Interview {
  companyName: string;
  roleTitle: string;
  category: string;
}

export const INTERVIEWS: Interview[] = [
  { companyName: "TCS", roleTitle: "Software Engineer", category: "Tech" },
  { companyName: "Deloitte", roleTitle: "Data Analyst", category: "Tech" },
  { companyName: "EY", roleTitle: "Data Analyst", category: "Tech" },
  { companyName: "Fractal", roleTitle: "Data Analyst", category: "Tech" },
  { companyName: "TCS", roleTitle: "QA Engineer", category: "Tech" },
  { companyName: "Infosys", roleTitle: "QA Engineer", category: "Tech" },
];

export interface Filters {
  category: string;
  company: string;
  role: string;
}

export const DEFAULT_FILTERS: Filters = {
  category: "Tech",
  company: "",
  role: "",
};

export const CATEGORIES = ["Tech"];

export function getUniqueCompanies(interviews: Interview[]): string[] {
  return Array.from(new Set(interviews.map((i) => i.companyName))).sort();
}

export function getUniqueRoles(interviews: Interview[]): string[] {
  return Array.from(new Set(interviews.map((i) => i.roleTitle))).sort();
}

export function filterInterviews(
  interviews: Interview[],
  filters: Filters
): Interview[] {
  return interviews.filter((interview) => {
    if (filters.category && interview.category !== filters.category)
      return false;
    if (filters.company && interview.companyName !== filters.company)
      return false;
    if (filters.role && interview.roleTitle !== filters.role) return false;
    return true;
  });
}
