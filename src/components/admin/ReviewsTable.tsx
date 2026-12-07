import ReviewTypeBadge from "@/components/admin/ReviewTypeBadge";
import { formatDate, formatTime } from "@/lib/dates";
import { SHIFT_LABELS, type Review } from "@/types/review";

const commentClass = "whitespace-pre-wrap wrap-anywhere";

export default function ReviewsTable({ reviews }: { reviews: Review[] }) {
  return (
    <>
      {/* Phones and tablets: one card per review */}
      <ul className="grid gap-3 md:grid-cols-2 xl:hidden">
        {reviews.map((r) => (
          <li key={r.id} className="card min-w-0 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold wrap-anywhere text-slate-900">{r.name}</p>
                <p className="text-sm text-slate-500">EPF {r.epfNumber}</p>
              </div>
              <ReviewTypeBadge type={r.reviewType} />
            </div>
            <p className={`mt-3 text-sm text-slate-700 ${commentClass}`}>{r.comment}</p>
            <p className="mt-3 flex flex-wrap justify-between gap-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span>{formatDate(r.createdAt)}, {formatTime(r.createdAt)}</span>
              <span>{SHIFT_LABELS[r.shift]}</span>
            </p>
          </li>
        ))}
      </ul>

      {/* Wide screens: table */}
      <div className="card hidden overflow-x-auto xl:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              {["Submitted", "Name with initials", "EPF No.", "Review", "Shift", "Comment"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reviews.map((r) => (
              <tr key={r.id} className="align-top hover:bg-slate-50">
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(r.createdAt)}
                  <span className="block text-xs text-slate-500">{formatTime(r.createdAt)}</span>
                </td>
                <td className="max-w-56 min-w-44 px-4 py-3 font-medium break-words text-slate-900">{r.name}</td>
                <td className="px-4 py-3 whitespace-nowrap">{r.epfNumber}</td>
                <td className="px-4 py-3"><ReviewTypeBadge type={r.reviewType} /></td>
                <td className="px-4 py-3 whitespace-nowrap">{SHIFT_LABELS[r.shift]}</td>
                <td className={`w-full min-w-64 px-4 py-3 text-slate-600 ${commentClass}`}>{r.comment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
