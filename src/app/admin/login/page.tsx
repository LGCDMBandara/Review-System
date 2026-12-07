"use client";

import { ArrowLeft, CircleAlert, Eye, EyeOff, LoaderCircle, LockKeyhole, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import SetupNotice from "@/components/SetupNotice";
import { useAuth } from "@/hooks/useAuth";
import { isFirebaseConfigured } from "@/lib/firebase";

export default function LoginPage() {
  const { status, error, login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (status === "admin") router.replace("/admin/dashboard");
  }, [status, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setFormError("Enter your email and password.");
      return;
    }
    setFormError("");
    setBusy(true);
    await login(email, password);
    setBusy(false);
  }

  const working = busy || status === "loading" || status === "admin";
  const message = formError || error;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-brand-900 to-brand-700 px-4 py-10">
      <div className="w-full max-w-sm">
        <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6 sm:p-8">
          <div className="text-center">
            <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <LockKeyhole className="size-6" aria-hidden />
            </span>
            <h1 className="text-xl font-bold text-slate-900">Admin Login</h1>
            <p className="mt-1 text-sm text-slate-500">Authorised staff only</p>
          </div>

          {!isFirebaseConfigured && <SetupNotice />}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label>
            <input id="email" type="email" className="field" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Password</label>
            <div className="relative">
              <input id="password" type={show ? "text" : "password"} className="field pr-11" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-600"
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {message && (
            <p role="alert" className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              <CircleAlert className="size-5 shrink-0" aria-hidden /> {message}
            </p>
          )}

          <button type="submit" className="btn btn-primary w-full" disabled={working || !isFirebaseConfigured}>
            {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <LogIn className="size-4" aria-hidden />}
            {working ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <Link href="/" className="mt-5 flex items-center justify-center gap-1.5 text-sm text-brand-100 hover:text-white">
          <ArrowLeft className="size-4" aria-hidden /> Back to review form
        </Link>
      </div>
    </main>
  );
}
