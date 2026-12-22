"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

const INCLUDED = [
  "Browse available KG–12 School Core and Coding & CS courses",
  "Request enrollment and view scheduled live classes",
  "Work through video lessons, PDF notes, quizzes, and assignments",
  "Track lesson completion from your student dashboard",
];

export default function RegisterView() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword } = form;

    if (!name.trim() || !email.trim() || !password) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, "student");
      setSuccess(true);
      toast.success("Student account created.");
      setTimeout(() => {
        router.push("/student/dashboard");
      }, 1400);
    } catch (err) {
      toast.error(err.message || "Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
      <div className="lg:col-span-5 lg:pt-6 space-y-5">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-light-text dark:text-surface-text">
          Create a student account
        </h1>
        <p className="text-base sm:text-lg text-light-text-secondary dark:text-surface-muted leading-relaxed">
          Start with a student account. No card is required during signup. Parents
          and guardians are encouraged to help younger learners register.
        </p>

        <ul className="pt-2 space-y-3">
          {INCLUDED.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted">
              <Check className="w-4 h-4 mt-1 text-brand-600 dark:text-brand-300 shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p className="pt-4 text-sm text-light-text-secondary dark:text-surface-muted">
          Looking to teach instead?{" "}
          <Link href="/teach" className="font-semibold text-brand-600 dark:text-brand-300 hover:underline">
            Apply on the educator page
          </Link>
          .
        </p>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-3xl bg-light-card dark:bg-surface-card border border-light-border dark:border-surface-border p-7 sm:p-10 shadow-soft">
          {success ? (
            <div className="py-10 text-center space-y-3">
              <h2 className="text-2xl font-bold text-light-text dark:text-surface-text">
                Account created
              </h2>
              <p className="text-base text-light-text-secondary dark:text-surface-muted">
                Redirecting you to your student dashboard...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                >
                  Full name
                </label>
                <input
                  id="reg-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Student full name"
                  autoComplete="name"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                >
                  Email address
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                  >
                    Password
                  </label>
                  <input
                    id="reg-password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                    minLength={6}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                  >
                    Confirm password
                  </label>
                  <input
                    id="reg-confirm"
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    minLength={6}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 text-base mt-2"
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>
          )}

          <div className="mt-7 pt-6 border-t border-light-border dark:border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-light-text-secondary dark:text-surface-muted">
            <span>Already have an account?</span>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 font-semibold text-brand-600 dark:text-brand-300 hover:underline"
            >
              <span>Sign in</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
