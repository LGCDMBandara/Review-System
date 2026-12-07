import { ClipboardList, ThumbsDown, ThumbsUp } from "lucide-react";
import type { Review } from "@/types/review";

export default function StatsCards({ reviews }: { reviews: Review[] }) {
  const good = reviews.filter((r) => r.reviewType === "Good").length;
  const cards = [
    { label: "Total", value: reviews.length, Icon: ClipboardList, tone: "bg-brand-50 text-brand-600" },
    { label: "Good", value: good, Icon: ThumbsUp, tone: "bg-emerald-50 text-emerald-600" },
    { label: "Bad", value: reviews.length - good, Icon: ThumbsDown, tone: "bg-rose-50 text-rose-600" },
  ];

  return (
    <dl className="grid grid-cols-3 gap-3 sm:gap-4">
      {cards.map(({ label, value, Icon, tone }) => (
        <div key={label} className="card flex flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          <span className={`flex size-9 items-center justify-center rounded-xl sm:size-12 ${tone}`}>
            <Icon className="size-5 sm:size-6" aria-hidden />
          </span>
          <div>
            <dt className="text-xs text-slate-500 sm:text-sm">{label}</dt>
            <dd className="text-xl font-bold text-slate-900 sm:text-2xl">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
