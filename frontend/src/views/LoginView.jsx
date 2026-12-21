"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

export default function LoginView() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, profile } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both your email address and password.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back to CodeCat.");
    } catch (err) {
      toast.error(err.message || "Sign in failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!profile) return;
    const redirectTo = searchParams.get("from");
    if (redirectTo && redirectTo.startsWith("/")) {
      router.replace(redirectTo);
      return;
    }

    const role = profile.role?.toLowerCase();
    if (role === "admin") router.replace("/admin/dashboard");
    else if (role === "teacher") router.replace("/teacher/dashboard");
    else router.replace("/student/dashboard");
  }, [profile, router, searchParams]);

  return (
    <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
      <div className="lg:col-span-5 space-y-4">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-light-text dark:text-surface-text">
          Welcome back
        </h1>
        <p className="text-base sm:text-lg text-light-text-secondary dark:text-surface-muted leading-relaxed">
          Sign in to open your classes, course modules, assignments, and
          progress dashboard.
        </p>
        <div className="pt-2 flex items-center gap-2 text-sm text-light-text-secondary dark:text-surface-muted">
          <Lock className="w-4 h-4 text-brand-600 dark:text-brand-300 shrink-0" aria-hidden="true" />
          <span>Secured with Firebase Authentication</span>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-3xl bg-light-card dark:bg-surface-card border border-light-border dark:border-surface-border p-7 sm:p-10 shadow-soft">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-light-text dark:text-surface-text"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-brand-600 dark:text-brand-300 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-field"
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-base mt-2"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-light-border dark:border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-light-text-secondary dark:text-surface-muted">
            <span>New to CodeCat?</span>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 font-semibold text-brand-600 dark:text-brand-300 hover:underline"
            >
              <span>Create a student account</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
