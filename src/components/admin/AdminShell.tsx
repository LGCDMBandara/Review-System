"use client";

import { ExternalLink, LayoutDashboard, LogOut, Menu, MessageSquareHeart, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";

export default function AdminShell({ children }: { children: ReactNode }) {
  const { email, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const linkClass = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium";

  return (
    <div className="min-h-dvh lg:pl-64">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-brand-900 px-4 py-3 text-white lg:hidden">
        <span className="font-bold">Review Admin</span>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="rounded-lg p-1.5 hover:bg-white/10">
          <Menu className="size-6" />
        </button>
      </header>

      {open && <div className="fixed inset-0 z-30 bg-slate-900/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 p-4 text-brand-100 transition-all duration-200 lg:visible lg:translate-x-0 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="mb-8 flex items-center justify-between px-2">
          <span className="flex items-center gap-2.5 text-lg font-bold text-white">
            <MessageSquareHeart className="size-6" aria-hidden /> Review Admin
          </span>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg p-1 hover:bg-white/10 lg:hidden">
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          <Link href="/admin/dashboard" aria-current="page" onClick={() => setOpen(false)} className={`${linkClass} bg-white/10 text-white`}>
            <LayoutDashboard className="size-5" aria-hidden /> Reviews
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className={`${linkClass} hover:bg-white/10`}>
            <ExternalLink className="size-5" aria-hidden /> Public form
          </a>
        </nav>

        <div className="border-t border-white/10 pt-4">
          <p className="truncate px-3 text-xs text-brand-200" title={email}>{email}</p>
          <button type="button" onClick={logout} className={`${linkClass} mt-2 w-full hover:bg-white/10`}>
            <LogOut className="size-5" aria-hidden /> Sign out
          </button>
        </div>
      </aside>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
