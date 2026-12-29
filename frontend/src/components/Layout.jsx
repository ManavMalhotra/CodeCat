"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutGrid,
  Search,
  BookOpen,
  TrendingUp,
  ClipboardList,
  Users,
  Clock,
  CreditCard,
  UserPlus,
  BarChart3,
  Headphones,
  Settings,
  Video,
  CalendarDays,
  CalendarClock,
  Menu,
  X,
  LogOut,
  PanelRightOpen,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import { CodeCatLogo } from "@/components/brand/CodeCatLogo";
import { Avatar } from "@/components/ui";
import NotificationBell from "@/components/NotificationBell";
import { formatDate, getTimezoneLabel } from "@/lib/format";

const NAV_GROUPS = {
  student: [
    {
      heading: "Learning",
      items: [
        { label: "Dashboard", path: "/student/dashboard", icon: LayoutGrid },
        { label: "Browse courses", path: "/student/courses", icon: Search },
        { label: "My courses", path: "/student/my-courses", icon: BookOpen },
        { label: "My progress", path: "/student/progress", icon: TrendingUp },
      ],
    },
    {
      heading: "Schedule & work",
      items: [
        { label: "Classes", path: "/student/classes", icon: Video },
        { label: "Assignments", path: "/student/assignments", icon: ClipboardList },
      ],
    },
  ],
  teacher: [
    {
      heading: "Teaching",
      items: [
        { label: "Overview", path: "/teacher/dashboard", icon: LayoutGrid },
        { label: "Classes", path: "/teacher/classes", icon: Video },
        { label: "Courses", path: "/teacher/courses", icon: BookOpen },
        { label: "Students", path: "/teacher/students", icon: Users },
      ],
    },
    {
      heading: "Operations",
      items: [
        { label: "Availability", path: "/teacher/availability", icon: Clock },
        { label: "Earnings", path: "/teacher/earnings", icon: CreditCard },
      ],
    },
  ],
  admin: [
    {
      heading: "Workspace",
      items: [
        { label: "Overview", path: "/admin/dashboard", icon: LayoutGrid },
        { label: "Calendar & hours", path: "/admin/calendar", icon: CalendarClock },
        { label: "Classes", path: "/admin/classes", icon: Video },
      ],
    },
    {
      heading: "People",
      items: [
        { label: "Users", path: "/admin/users", icon: Users },
        { label: "Teacher requests", path: "/admin/teacher-requests", icon: UserPlus },
      ],
    },
    {
      heading: "Management",
      items: [
        { label: "Courses", path: "/admin/courses", icon: BookOpen },
        { label: "Enrollments", path: "/admin/enrollments", icon: CalendarDays },
        { label: "Payments", path: "/admin/payments", icon: CreditCard },
        { label: "Analytics", path: "/admin/analytics", icon: BarChart3 },
        { label: "Support", path: "/admin/support", icon: Headphones },
        { label: "Settings", path: "/admin/settings", icon: Settings },
      ],
    },
  ],
};

const ROLE_LABELS = {
  student: "Student portal",
  teacher: "Teacher portal",
  admin: "Admin workspace",
};

export default function Layout({ title, subtitle, actions, rightRail, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { profile, timeZone, logout } = useAuth();
  const { teacherEarningsEnabled } = usePlatformConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);

  const roleKey = profile?.role?.toLowerCase();
  const earningsVisible =
    teacherEarningsEnabled !== false && profile?.earningsDisabled !== true;
  const navGroups = (NAV_GROUPS[roleKey] || []).map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !(roleKey === "teacher" && item.path === "/teacher/earnings" && !earningsVisible)
    ),
  }));
  const isActive = (path) => pathname === path || pathname?.startsWith(`${path}/`);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileRailOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setMobileRailOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const todayLabel = formatDate(new Date(), {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const renderSidebarNav = (onSelect) => (
    <nav aria-label="Workspace navigation" className="flex-1 space-y-5">
      {navGroups.map((group) => (
        <div key={group.heading}>
          <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#665E57]">
            {group.heading}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={onSelect}
                  aria-current={active ? "page" : undefined}
                  className={`w-full px-3 py-2 rounded-xl text-[13.5px] font-medium transition-colors flex items-center gap-2.5 ${
                    active
                      ? roleKey === "admin"
                        ? "bg-[#1F1B18] text-white"
                        : "bg-[#FFF0E5] text-[#9A3412] font-semibold"
                      : "text-[#524B45] hover:text-[#1F1B18] hover:bg-[#FAF7F2]"
                  }`}
                >
                  <Icon
                    className={`w-[17px] h-[17px] shrink-0 ${
                      active
                        ? roleKey === "admin"
                          ? "text-[#F3AB70]"
                          : "text-[#C2410C]"
                        : "text-[#665E57]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const renderUserFooter = (onSelect) => (
    <div className="border-t border-[#EFE9E0] pt-3.5 mt-6 space-y-1">
      <Link
        href="/profile"
        onClick={onSelect}
        aria-current={pathname === "/profile" ? "page" : undefined}
        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-colors ${
          pathname === "/profile"
            ? "bg-[#FFF0E5] text-[#9A3412]"
            : "hover:bg-[#FAF7F2]"
        }`}
      >
        <Avatar
          name={profile?.name || profile?.email}
          src={profile?.avatarUrl}
          role={roleKey}
          seed={profile?.name || profile?.id}
          size="sm"
          tone={roleKey === "admin" ? 4 : roleKey === "teacher" ? 0 : 1}
        />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[13px] text-[#1F1B18] truncate">
            {profile?.name || "Account"}
          </p>
          <p className="text-[11.5px] text-[#665E57] truncate">
            {profile?.email || ""}
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-[#665E57] shrink-0" aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="w-full py-2 px-3 inline-flex items-center gap-2 text-[#524B45] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-xl transition-colors text-[13px] font-medium"
      >
        <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Sign out</span>
      </button>
    </div>
  );

  return (
    <div className="dashboard-shell min-h-screen bg-[#FAF7F2] text-[#1F1B18] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-[236px] bg-white border-r border-[#E6DFD5] px-4 py-5 overflow-y-auto z-30">
        <Link href="/" className="px-2 mb-6 inline-flex items-center gap-2 shrink-0">
          <CodeCatLogo size={38} />
        </Link>
        {renderSidebarNav()}
        {renderUserFooter()}
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-[236px] min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E6DFD5] px-4 sm:px-6 lg:px-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#524B45] hover:bg-[#FAF7F2]"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <Link href="/" className="lg:hidden inline-flex items-center shrink-0" aria-label="CodeCat home">
            <CodeCatLogo size={32} />
          </Link>

          <span className="hidden lg:inline-block text-sm font-semibold text-[#524B45]">
            {ROLE_LABELS[roleKey] || "Workspace"}
          </span>

          <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#665E57] bg-[#FAF7F2] border border-[#E6DFD5] px-3 py-1.5 rounded-full tabular-nums">
              <CalendarDays className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
              {todayLabel} · {getTimezoneLabel(timeZone)}
            </span>

            <NotificationBell />

            {rightRail && (
              <button
                type="button"
                onClick={() => setMobileRailOpen(true)}
                aria-label="Open schedule panel"
                className="xl:hidden w-9 h-9 rounded-lg border border-[#E6DFD5] bg-white text-[#524B45] hover:bg-[#FAF7F2] inline-flex items-center justify-center"
              >
                <PanelRightOpen className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            <Link
              href="/profile"
              className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#EFE9E0] hover:opacity-85 transition-opacity"
            >
              <Avatar
                name={profile?.name || profile?.email}
                src={profile?.avatarUrl}
                role={roleKey}
                seed={profile?.name || profile?.id}
                size="sm"
                tone={roleKey === "admin" ? 4 : roleKey === "teacher" ? 0 : 1}
              />
              <div className="leading-tight hidden md:block">
                <div className="text-xs font-semibold text-[#1F1B18] max-w-[140px] truncate">
                  {profile?.name || "User"}
                </div>
                <div className="text-[11px] text-[#665E57] capitalize">
                  {profile?.role || "member"}
                </div>
              </div>
            </Link>
          </div>
        </header>

        {/* Content + Optional Right Rail */}
        <div className="flex-1 flex min-w-0">
          <main id="main-content" className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 lg:py-7">
            <div className={rightRail ? "max-w-[1040px] mx-auto w-full" : "max-w-[1380px] mx-auto w-full"}>
              {(title || actions) && (
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                  <div className="min-w-0">
                    {title && (
                      <h1 className="text-2xl font-semibold text-[#1F1B18] tracking-[-0.02em] leading-tight">
                        {title}
                      </h1>
                    )}
                    {subtitle && (
                      <p className="text-sm text-[#665E57] mt-1">{subtitle}</p>
                    )}
                  </div>
                  {actions && (
                    <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                      {actions}
                    </div>
                  )}
                </div>
              )}

              {children}
            </div>
          </main>

          {rightRail && (
            <aside
              aria-label="Schedule and summary"
              className="hidden xl:block w-[320px] 2xl:w-[344px] shrink-0 border-l border-[#E6DFD5] bg-[#FFFFFF]/65 px-5 py-6 space-y-5 overflow-y-auto"
            >
              {rightRail}
            </aside>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#1F1B18]/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="relative w-72 max-w-[85vw] bg-white h-full border-r border-[#E6DFD5] flex flex-col px-4 py-5 overflow-y-auto shadow-soft-lg"
          >
            <div className="flex items-center justify-between px-2 mb-6">
              <CodeCatLogo size={36} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#524B45] hover:bg-[#FAF7F2]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {renderSidebarNav(() => setMobileMenuOpen(false))}
            {renderUserFooter(() => setMobileMenuOpen(false))}
          </div>
        </div>
      )}

      {/* Mobile Right-Rail Drawer */}
      {rightRail && mobileRailOpen && (
        <div className="xl:hidden fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#1F1B18]/45 backdrop-blur-[1px]"
            onClick={() => setMobileRailOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Schedule and summary"
            className="relative w-[340px] max-w-[92vw] bg-[#FAF7F2] h-full border-l border-[#E6DFD5] px-5 py-5 overflow-y-auto space-y-5 shadow-soft-lg"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1F1B18]">Schedule & summary</span>
              <button
                type="button"
                onClick={() => setMobileRailOpen(false)}
                aria-label="Close schedule panel"
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#524B45] hover:bg-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {rightRail}
          </div>
        </div>
      )}
    </div>
  );
}
