"use client";

import { CircleCheckBig } from "lucide-react";
import { useEffect, useRef } from "react";

export default function SuccessModal({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // A native <dialog> gives focus trapping and Escape-to-close for free.
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="success-title"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl p-8 text-center shadow-2xl backdrop:bg-slate-900/60"
    >
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <CircleCheckBig className="size-9" aria-hidden />
      </span>
      <h2 id="success-title" className="mt-4 text-xl font-bold text-slate-900">
        Review submitted!
      </h2>
      <p lang="si" className="mt-1 text-slate-600">ඔබගේ සමාලෝචනය සාර්ථකව ඉදිරිපත් කරන ලදී.</p>
      <p className="mt-1 text-sm text-slate-500">Thank you for your feedback.</p>
      <button type="button" className="btn btn-primary mt-6 w-full" onClick={() => ref.current?.close()}>
        Done
      </button>
    </dialog>
  );
}
