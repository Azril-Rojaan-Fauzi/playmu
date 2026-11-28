"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import {
  LayoutDashboard,
  BookOpen,
  LogOut,
  Menu,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  TeacherHeader — Navigation: dashboard, kelola konten/soal, logout */
/* ------------------------------------------------------------------ */

export interface TeacherHeaderProps {
  teacherName: string;
  onSignOut?: () => void | Promise<void>;
  className?: string;
}

const navLinks = [
  { href: "/teacher/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/teacher/cms", label: "Kelola Konten & Soal", icon: BookOpen },
] as const;

export function TeacherHeader({
  teacherName,
  onSignOut,
  className,
}: TeacherHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-playmu-navy text-white shadow-md",
        className,
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        {/* brand */}
        <Link
          href="/teacher"
          className="flex items-center gap-2 font-extrabold text-lg tracking-tight"
        >
          <span className="text-playmu-gold">Play</span>
          <span>MU</span>
          <span className="text-xs font-normal text-playmu-sky opacity-80 ml-1 hidden sm:inline">
            Guru
          </span>
        </Link>

        {/* desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>

        {/* right side */}
        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-sm text-playmu-sky truncate max-w-[160px]">
            {teacherName}
          </span>

          <Button
            variant="ghost"
            size="sm"
            onClick={onSignOut}
            className="hidden md:inline-flex text-white/80 hover:text-white hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Keluar</span>
          </Button>

          {/* mobile menu toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* mobile nav */}
      {menuOpen && (
        <nav className="md:hidden border-t border-white/10 px-4 pb-3 pt-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
          <button
            onClick={() => {
              setMenuOpen(false);
              onSignOut?.();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-red-300 hover:bg-white/10 hover:text-red-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </nav>
      )}
    </header>
  );
}
