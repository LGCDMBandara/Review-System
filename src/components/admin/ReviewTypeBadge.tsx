import { ThumbsDown, ThumbsUp } from "lucide-react";
import type { ReviewType } from "@/types/review";

export default function ReviewTypeBadge({ type }: { type: ReviewType }) {
  const good = type === "Good";
  const Icon = good ? ThumbsUp : ThumbsDown;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        good ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"
      }`}
    >
      <Icon className="size-3.5" aria-hidden /> {type}
    </span>
  );
}
