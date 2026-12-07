"use client";

import { CircleAlert, CircleCheckBig, X } from "lucide-react";
import { useEffect } from "react";

export interface ToastMessage {
  kind: "success" | "error";
  text: string;
}

export default function Toast({ toast, onClose }: { toast: ToastMessage; onClose: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 6000);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  const success = toast.kind === "success";
  const Icon = success ? CircleCheckBig : CircleAlert;

  return (
    <div
      role={success ? "status" : "alert"}
      className={`fixed right-4 bottom-4 left-4 z-50 flex items-center gap-3 rounded-xl p-4 text-sm font-medium text-white shadow-lg sm:left-auto sm:max-w-sm ${
        success ? "bg-emerald-600" : "bg-rose-600"
      }`}
    >
      <Icon className="size-5 shrink-0" aria-hidden />
      <span className="flex-1">{toast.text}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss">
        <X className="size-4" />
      </button>
    </div>
  );
}
