import { TriangleAlert } from "lucide-react";

export default function SetupNotice() {
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <TriangleAlert className="size-5 shrink-0" aria-hidden />
      <p>
        Firebase is not configured yet. Copy <code>.env.local.example</code> to{" "}
        <code>.env.local</code>, add your project keys and restart the server.
      </p>
    </div>
  );
}
