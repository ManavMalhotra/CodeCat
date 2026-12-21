"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { resetPassword } from "@/services/firebase";

export default function ForgotPasswordView() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter the email address linked to your account.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
      toast.success("Password reset link sent to your email.");
    } catch (err) {
      toast.error(err.message || "Could not send reset email. Please verify the address.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto">
      <Link
        href="/login"
        className="inline-flex items-center gap-2 text-sm font-medium text-light-text-secondary dark:text-surface-muted hover:text-brand-600 dark:hover:text-brand-300 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to sign in</span>
      </Link>

      <div className="rounded-3xl bg-light-card dark:bg-surface-card border border-light-border dark:border-surface-border p-7 sm:p-9 shadow-soft">
        <h1 className="text-3xl font-bold tracking-[-0.025em] text-light-text dark:text-surface-text">
          Reset password
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
          Enter the email address for your CodeCat account and we will send you
          a reset link.
        </p>

        {sent ? (
          <div className="mt-6 rounded-2xl bg-band-sage dark:bg-surface border border-light-border dark:border-surface-border p-5 space-y-2">
            <p className="font-display font-bold text-base text-light-text dark:text-surface-text">
              Check your inbox
            </p>
            <p className="text-sm text-light-text-secondary dark:text-surface-muted leading-relaxed">
              A reset link was requested for <strong>{email}</strong>. Follow
              the instructions in that email to choose a new password.
            </p>
          </div>
        ) : (
          <form onSubmit={handleReset} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
              >
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-base"
            >
              {loading ? "Sending link..." : "Send Reset Link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
