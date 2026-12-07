"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import Dashboard from "@/components/admin/Dashboard";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardPage() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "signedOut") router.replace("/admin/login");
  }, [status, router]);

  // This guard is for navigation only. The data itself is protected by firestore.rules.
  if (status !== "admin") {
    return (
      <div className="flex min-h-dvh items-center justify-center gap-3 text-slate-500" role="status">
        <LoaderCircle className="size-6 animate-spin" aria-hidden /> Checking access…
      </div>
    );
  }

  return (
    <AdminShell>
      <Dashboard />
    </AdminShell>
  );
}
