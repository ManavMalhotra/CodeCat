"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Home,
  Search,
  BookOpen,
  Gauge,
  Clipboard,
  Users,
  Clock,
  CreditCard,
  Airplay,
  BarChart3,
  Headphones,
  Settings,
  GraduationCap,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CodeCatLogo } from "@/components/brand/CodeCatLogo";
import ThemeToggle from "@/components/ui/ThemeToggle";

const NAV_ITEMS = {
  student: [
    { label: "Dashboard", path: "/student/dashboard", icon: Home },
    { label: "Browse Courses", path: "/student/courses", icon: Search },
    { label: "My Courses", path: "/student/my-courses", icon: BookOpen },
    { label: "My Progress", path: "/student/progress", icon: Gauge },
    { label: "Classes", path: "/student/classes", icon: GraduationCap },
    { label: "Assignments", path: "/student/assignments", icon: Clipboard },
  ],
  teacher: [
    { label: "Dashboard", path: "/teacher/dashboard", icon: Home },
    { label: "Courses", path: "/teacher/courses", icon: BookOpen },
    { label: "Classes", path: "/teacher/classes", icon: GraduationCap },
    { label: "Students", path: "/teacher/students", icon: Users },
    { label: "Availability", path: "/teacher/availability", icon: Clock },
    { label: "Earnings", path: "/teacher/earnings", icon: Gauge },
  ],
  admin: [
    { label: "Dashboard", path: "/admin/dashboard", icon: Home },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "Teacher Requests", path: "/admin/teacher-requests", icon: Clipboard },
    { label: "Courses", path: "/admin/courses", icon: BookOpen },
    { label: "Enrollments", path: "/admin/enrollments", icon: Airplay },
    { label: "Analytics", path: "/admin/analytics", icon: BarChart3 },
    { label: "Payments", path: "/admin/payments", icon: CreditCard },
    { label: "Support", path: "/admin/support", icon: Headphones },
    { label: "Settings", path: "/admin/settings", icon: Settings },
  ],
};

export default function Layout({ title, subtitle, actions, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { profile, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => pathname?.startsWith(path);
  const roleKey = profile?.role?.toLowerCase();
  const currentNavItems = NAV_ITEMS[roleKey] || [];

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="dashboard-shell min-h-screen bg-light-bg text-light-text dark:bg-surface dark:text-surface-text flex flex-col transition-colors duration-200">
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-64 bg-light-card dark:bg-surface-card border-r border-light-border dark:border-surface-border p-6 overflow-y-auto z-40">
        <Link href="/" className="mb-8 inline-flex items-center">
          <CodeCatLogo size={52} />
        </Link>

        <nav aria-label="Workspace" className="flex-1 space-y-1">
          {currentNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                href={item.path}
                aria-current={active ? "page" : undefined}
                className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-3 ${
                  active
                    ? "bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-800/35 dark:text-brand-200 dark:border-brand-700/50"
                    : "text-light-text-secondary hover:text-light-text hover:bg-light-hover dark:text-surface-muted dark:hover:text-white dark:hover:bg-surface-hover border border-transparent"
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-light-border dark:border-surface-border pt-5 mt-6 space-y-3">
          <div className="bg-light-bg dark:bg-surface p-3.5 rounded-xl border border-light-border dark:border-surface-border">
            <p className="font-semibold text-sm text-light-text dark:text-surface-text truncate">
              {profile?.name}
            </p>
            <p className="text-xs text-light-text-secondary dark:text-surface-muted truncate">
              {profile?.email}
            </p>
            {profile?.role && (
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">
                {profile.role}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-3 inline-flex items-center justify-center gap-2 text-red-700 hover:bg-red-50 rounded-xl transition-colors text-sm font-medium dark:text-red-400 dark:hover:bg-red-500/10"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64 flex flex-col">
        <div className="lg:hidden bg-light-card dark:bg-surface-card border-b border-light-border dark:border-surface-border px-4 h-16 flex items-center justify-between sticky top-0 z-50">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full hover:bg-light-hover dark:hover:bg-surface-hover"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
          <Link href="/" aria-label="CodeCat home">
            <CodeCatLogo size={44} />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <header className="px-6 lg:px-10 py-7 border-b border-light-border dark:border-surface-border bg-light-bg dark:bg-surface">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-[22px] sm:text-2xl font-semibold text-light-text dark:text-surface-text tracking-[-0.02em]">
                {title}
              </h1>
              {subtitle && (
                <p className="text-light-text-secondary dark:text-surface-muted mt-1.5 text-sm sm:text-base">
                  {subtitle}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <ThemeToggle />
              {actions}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-10 bg-light-bg dark:bg-surface">
          <div className="max-w-screen-2xl mx-auto w-full">{children}</div>
        </main>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40 pt-16">
          <div className="bg-light-card dark:bg-surface-card h-full overflow-y-auto p-5 space-y-1.5 border-t border-light-border dark:border-surface-border">
            {currentNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-medium ${
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-800/35 dark:text-brand-200"
                      : "text-light-text-secondary hover:bg-light-hover dark:text-surface-muted dark:hover:bg-surface-hover"
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
