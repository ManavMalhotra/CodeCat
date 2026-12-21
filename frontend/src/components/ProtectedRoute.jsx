"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function ProtectedRoute({ children, role = null }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const userRole = profile?.role?.toLowerCase();
  const requiredRole = role?.toLowerCase();

  useEffect(() => {
    if (loading || (user && !profile)) return;

    if (!user) {
      const query = pathname ? `?from=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${query}`);
      return;
    }

    if (requiredRole && userRole !== requiredRole) {
      if (userRole === "admin") router.replace("/admin/dashboard");
      else if (userRole === "teacher") router.replace("/teacher/dashboard");
      else if (userRole === "student") router.replace("/student/dashboard");
      else router.replace("/login");
    }
  }, [loading, user, profile, userRole, requiredRole, router, pathname]);

  if (loading || (user && !profile) || !user || (requiredRole && userRole !== requiredRole)) {
    return (
      <div className="min-h-screen bg-light-bg dark:bg-surface flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto rounded-full border-4 border-light-border dark:border-surface-border border-t-brand-600 animate-spin mb-3" />
          <p className="text-sm text-light-text-secondary dark:text-surface-muted">
            Loading workspace...
          </p>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
