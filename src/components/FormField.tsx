import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  id: string;
  label: string;
  sinhala: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export default function FormField({ id, label, sinhala, error, hint, children }: Props) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label} <span lang="si" className="font-medium text-slate-500">({sinhala})</span>
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-sm text-rose-600">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-right text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
}
