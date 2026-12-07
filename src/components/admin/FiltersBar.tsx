import { RotateCcw, Search } from "lucide-react";
import { DEFAULT_FILTERS, hasActiveFilters, type Filters } from "@/lib/filters";
import { REVIEW_TYPES, SHIFTS, SHIFT_LABELS } from "@/types/review";

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function FiltersBar({ filters, onChange }: Props) {
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => onChange({ ...filters, [key]: value });
  const labelClass = "mb-1 block text-xs font-semibold tracking-wide text-slate-500 uppercase";

  return (
    <section aria-label="Filters" className="card grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1.4fr_auto] xl:items-end">
      <div className="sm:col-span-2 xl:col-span-1">
        <label htmlFor="search" className={labelClass}>Search</label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input id="search" type="search" className="field pl-9" placeholder="Name or EPF number" value={filters.search} onChange={(e) => set("search", e.target.value)} />
        </div>
      </div>

      <div>
        <label htmlFor="filter-type" className={labelClass}>Review type</label>
        <select id="filter-type" className="field" value={filters.reviewType} onChange={(e) => set("reviewType", e.target.value as Filters["reviewType"])}>
          <option value="all">All types</option>
          {REVIEW_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-date" className={labelClass}>Date</label>
        <input id="filter-date" type="date" className="field min-h-11 sm:min-h-0" value={filters.date} onChange={(e) => set("date", e.target.value)} />
      </div>

      <div>
        <label htmlFor="filter-shift" className={labelClass}>Shift</label>
        <select id="filter-shift" className="field" value={filters.shift} onChange={(e) => set("shift", e.target.value as Filters["shift"])}>
          <option value="all">All shifts</option>
          {SHIFTS.map((s) => (
            <option key={s} value={s}>
              {s === "morning" ? "Morning" : "Evening"} ({SHIFT_LABELS[s]})
            </option>
          ))}
        </select>
      </div>

      <button type="button" className="btn btn-secondary self-end" onClick={() => onChange(DEFAULT_FILTERS)} disabled={!hasActiveFilters(filters)}>
        <RotateCcw className="size-4" aria-hidden /> Reset
      </button>
    </section>
  );
}
