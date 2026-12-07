import { dayKey } from "@/lib/dates";
import type { Review, ReviewType, Shift } from "@/types/review";

export interface Filters {
  search: string;
  reviewType: ReviewType | "all";
  date: string;
  shift: Shift | "all";
}

export const DEFAULT_FILTERS: Filters = { search: "", reviewType: "all", date: "", shift: "all" };

// Ignore case, spaces and dots, so "was perera" finds "W.A.S. Perera".
const simplify = (text: string) => text.toLowerCase().replace(/[\s.]+/g, "");

export function applyFilters(reviews: Review[], filters: Filters): Review[] {
  const term = simplify(filters.search);
  return reviews.filter(
    (r) =>
      (!term || simplify(r.name).includes(term) || simplify(r.epfNumber).includes(term)) &&
      (filters.reviewType === "all" || r.reviewType === filters.reviewType) &&
      (filters.shift === "all" || r.shift === filters.shift) &&
      (!filters.date || dayKey(r.createdAt) === filters.date),
  );
}

export const hasActiveFilters = (f: Filters): boolean =>
  Boolean(f.search || f.date) || f.reviewType !== "all" || f.shift !== "all";
