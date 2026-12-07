"use client";

import { CircleAlert, FileDown, Inbox, LoaderCircle, RefreshCw } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import FiltersBar from "@/components/admin/FiltersBar";
import Pagination from "@/components/admin/Pagination";
import ReviewsTable from "@/components/admin/ReviewsTable";
import StatsCards from "@/components/admin/StatsCards";
import Toast, { type ToastMessage } from "@/components/Toast";
import { useReviews } from "@/hooks/useReviews";
import { applyFilters, DEFAULT_FILTERS, type Filters } from "@/lib/filters";
import { fetchAllReviews } from "@/lib/reviews";

const PAGE_SIZE = 20;

export default function Dashboard() {
  const { reviews, loading, error, retry } = useReviews();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const filtered = useMemo(() => applyFilters(reviews, filters), [reviews, filters]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const closeToast = useCallback(() => setToast(null), []);

  function changeFilters(next: Filters) {
    setFilters(next);
    setPage(1);
  }

  async function handleExport() {
    setExporting(true);
    setToast(null);
    try {
      // Always export every record, regardless of the filters on screen.
      const all = await fetchAllReviews();
      if (all.length === 0) {
        setToast({ kind: "error", text: "There are no reviews to export yet." });
        return;
      }
      // Loaded on demand so the PDF libraries do not slow down the first load.
      const { exportReviewsPdf } = await import("@/lib/pdf");
      await exportReviewsPdf(all);
      setToast({ kind: "success", text: `PDF created with all ${all.length} reviews.` });
    } catch (err) {
      console.error(err);
      setToast({ kind: "error", text: "PDF export failed. Check your connection and try again." });
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>
          <p className="text-sm text-slate-500">Updates automatically as new reviews arrive.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleExport} disabled={exporting || loading || Boolean(error)}>
          {exporting ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <FileDown className="size-4" aria-hidden />}
          {exporting ? "Preparing PDF…" : "Export PDF (all records)"}
        </button>
      </div>

      {error ? (
        <div role="alert" className="card flex flex-col items-center gap-3 p-10 text-center">
          <CircleAlert className="size-8 text-rose-500" aria-hidden />
          <p className="text-slate-600">{error}</p>
          <button type="button" className="btn btn-secondary" onClick={retry}>
            <RefreshCw className="size-4" aria-hidden /> Try again
          </button>
        </div>
      ) : loading ? (
        <div role="status" className="card flex items-center justify-center gap-3 p-16 text-slate-500">
          <LoaderCircle className="size-6 animate-spin" aria-hidden /> Loading reviews…
        </div>
      ) : (
        <>
          <StatsCards reviews={reviews} />
          <FiltersBar filters={filters} onChange={changeFilters} />
          <p className="text-sm text-slate-500" aria-live="polite">
            Showing {filtered.length} of {reviews.length} reviews
          </p>
          {filtered.length === 0 ? (
            <div className="card flex flex-col items-center gap-2 p-12 text-center text-slate-500">
              <Inbox className="size-8" aria-hidden />
              <p>{reviews.length === 0 ? "No reviews have been submitted yet." : "No reviews match these filters."}</p>
            </div>
          ) : (
            <ReviewsTable reviews={visible} />
          )}
          <Pagination page={currentPage} pageCount={pageCount} onChange={setPage} />
        </>
      )}

      {toast && <Toast toast={toast} onClose={closeToast} />}
    </div>
  );
}
