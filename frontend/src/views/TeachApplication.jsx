"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import toast from "react-hot-toast";
import { applyAsTeacher } from "@/services/api";

const EXPECTATIONS = [
  "Platform admins review every teacher application manually.",
  "Approved teachers receive account access and can publish availability.",
  "Run scheduled live classes, structure course modules, and review submissions.",
];

export default function TeachApplication() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    skills: "",
    experience: "",
    bio: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await applyAsTeacher(form);
      setSubmitted(true);
      toast.success("Application submitted for admin review.");
    } catch (error) {
      toast.error(
        error.message || "Could not submit your application. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
      <div className="lg:col-span-5 lg:pt-4 space-y-5">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-light-text dark:text-surface-text">
          Teach on CodeCat
        </h1>
        <p className="text-base sm:text-lg text-light-text-secondary dark:text-surface-muted leading-relaxed">
          Share the subjects you love teaching. Tell us about your background,
          experience, and classroom approach so our team can review your profile.
        </p>

        <ul className="pt-2 space-y-3">
          {EXPECTATIONS.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted"
            >
              <Check
                className="w-4 h-4 mt-1 text-brand-600 dark:text-brand-300 shrink-0"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p className="pt-4 text-sm text-light-text-secondary dark:text-surface-muted">
          Looking to enroll as a learner?{" "}
          <Link
            href="/register"
            className="font-semibold text-brand-600 dark:text-brand-300 hover:underline"
          >
            Create a student account
          </Link>
          .
        </p>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-3xl bg-light-card dark:bg-surface-card border border-light-border dark:border-surface-border p-7 sm:p-10 shadow-soft">
          {submitted ? (
            <div className="py-8 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-light-text dark:text-surface-text">
                Application received
              </h2>
              <p className="text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                Thank you for applying to teach on CodeCat. An administrator
                will review your submission and reach out using the email
                address you provided.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="btn-primary px-6 py-3"
                >
                  Back to Home
                </button>
                <Link href="/teachers" className="btn-secondary px-6 py-3">
                  Visit Teachers Page
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="teach-name"
                    className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                  >
                    Full name
                  </label>
                  <input
                    id="teach-name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    autoComplete="name"
                    className="input-field"
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label
                    htmlFor="teach-email"
                    className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                  >
                    Email address
                  </label>
                  <input
                    id="teach-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    className="input-field"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="teach-phone"
                  className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                >
                  Phone number
                </label>
                <input
                  id="teach-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  autoComplete="tel"
                  className="input-field"
                  placeholder="Phone number with country code"
                />
              </div>

              <div>
                <label
                  htmlFor="teach-skills"
                  className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                >
                  Subjects or topics you teach
                </label>
                <input
                  id="teach-skills"
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="e.g. Mathematics Grades 5–10, Python"
                />
              </div>

              <div>
                <label
                  htmlFor="teach-experience"
                  className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                >
                  Teaching experience
                </label>
                <input
                  id="teach-experience"
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="e.g. 4 years teaching middle school math"
                />
              </div>

              <div>
                <label
                  htmlFor="teach-bio"
                  className="block text-sm font-semibold text-light-text dark:text-surface-text mb-2"
                >
                  Short introduction
                </label>
                <textarea
                  id="teach-bio"
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="input-field resize-y"
                  placeholder="Describe your teaching style, preferred grade levels, and what you enjoy helping students understand."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 text-base mt-2"
              >
                {loading ? "Submitting application..." : "Submit Application"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
