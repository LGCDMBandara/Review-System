import { MessageSquareHeart, ShieldCheck } from "lucide-react";
import Link from "next/link";
import ReviewForm from "@/components/ReviewForm";

export default function HomePage() {
  return (
    <main className="min-h-dvh bg-gradient-to-b from-brand-100 via-slate-50 to-slate-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-xl">
        <header className="mb-6 text-center">
          <span className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg">
            <MessageSquareHeart className="size-7" aria-hidden />
          </span>
          <h1 className="text-2xl font-bold text-brand-900 sm:text-3xl">
            Submit a Review <span lang="si">(සමාලෝචනයක් ඉදිරිපත් කරන්න)</span>
          </h1>
          <p className="mt-2 text-sm text-slate-600">No account or sign-in needed.</p>
        </header>

        <ReviewForm />

        <footer className="mt-6 text-center">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-700"
          >
            <ShieldCheck className="size-4" aria-hidden /> Admin login
          </Link>
        </footer>
      </div>
    </main>
  );
}
