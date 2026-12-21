"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Check, Globe } from "lucide-react";
import {
  AGE_BANDS,
  FOCUS_TRACKS,
  CLASS_FORMATS,
  TIME_WINDOWS,
  CONTACT_CHANNELS,
  resolveInitialTrack,
  isValidContact,
} from "@/lib/trialBooking";

export default function BookFreeClassForm({ defaultTrack = "Python & Logic" }) {
  const initialTrack = resolveInitialTrack(defaultTrack);

  const [form, setForm] = useState({
    ageBand: "Ages 9–11",
    track: initialTrack,
    classFormat: "Max 5 Group",
    parentName: "",
    contactChannel: "Email",
    contact: "",
    timeWindow: "Weekday evenings",
    timeZone: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) {
        setForm((prev) => (prev.timeZone ? prev : { ...prev, timeZone: tz }));
      }
    } catch {
      // Leave editable input blank if Intl API is unavailable.
    }
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedName = form.parentName.trim();
    const trimmedContact = form.contact.trim();

    if (!trimmedName) {
      setError("Please enter a parent name so we know who to reach.");
      return;
    }

    if (!isValidContact(trimmedContact, form.contactChannel)) {
      setError(
        form.contactChannel === "WhatsApp"
          ? "Please enter a valid WhatsApp number (include country code if needed)."
          : "Please enter a valid email address."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/trial-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          parentName: trimmedName,
          contact: trimmedContact,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Couldn't save your request right now.");
      }

      setSubmitted(true);
    } catch (err) {
      setError(
        err?.message ||
          "Couldn't save your request right now. Please try again in a moment."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="elevated-card rounded-[24px] p-8"
      >
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf4ec] text-[#15803d]">
          <Check className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[#1f1b18]">
          Request received
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5c4d40]">
          Thanks,{" "}
          <span className="font-semibold text-[#1f1b18]">{form.parentName.trim()}</span>.
          A mentor coordinator will message you on{" "}
          <span className="font-semibold text-[#1f1b18]">{form.contactChannel}</span> (
          <span className="font-semibold text-[#1f1b18]">{form.contact.trim()}</span>)
          within 12 hours to confirm your{" "}
          <span className="font-semibold text-[#1f1b18]">{form.track}</span> intro slot (
          {form.ageBand} · {form.classFormat} · {form.timeWindow.toLowerCase()}
          {form.timeZone ? ` · ${form.timeZone}` : ""}).
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/#curriculum"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1f1b18] px-5 text-sm font-semibold text-white transition hover:bg-[#332d28]"
          >
            Explore curriculum
          </Link>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#1f1b18]/15 px-4 text-sm font-medium text-[#1f1b18] transition hover:bg-[#faf8f5]"
          >
            Edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="elevated-card rounded-[24px] p-6 sm:p-8 space-y-5"
    >
      {/* 1. Age / Grade Band */}
      <fieldset>
        <legend className="text-sm font-semibold text-[#1f1b18]">
          Student&apos;s age group
        </legend>
        <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {AGE_BANDS.map((band) => {
            const active = form.ageBand === band;
            return (
              <button
                key={band}
                type="button"
                aria-pressed={active}
                onClick={() => setForm((f) => ({ ...f, ageBand: band }))}
                className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 ${
                  active
                    ? "border-[#1f1b18] bg-[#1f1b18] text-white"
                    : "border-[#1f1b18]/12 bg-[#faf8f5] text-[#1f1b18] hover:border-[#1f1b18]/30"
                }`}
              >
                {band}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 2. Focus Track */}
      <fieldset>
        <legend className="text-sm font-semibold text-[#1f1b18]">
          Focus track
        </legend>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {FOCUS_TRACKS.map((track) => {
            const active = form.track === track;
            return (
              <button
                key={track}
                type="button"
                aria-pressed={active}
                onClick={() => setForm((f) => ({ ...f, track }))}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 ${
                  active
                    ? "border-brand-600 bg-[#fff0e5] text-[#9a3412] font-semibold"
                    : "border-[#1f1b18]/12 bg-white text-[#1f1b18] hover:border-[#1f1b18]/30 hover:bg-[#faf8f5]"
                }`}
              >
                {track}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 3. Class Format */}
      <fieldset>
        <legend className="text-sm font-semibold text-[#1f1b18]">
          Class format
        </legend>
        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {CLASS_FORMATS.map((fmt) => {
            const active = form.classFormat === fmt;
            return (
              <button
                key={fmt}
                type="button"
                aria-pressed={active}
                onClick={() => setForm((f) => ({ ...f, classFormat: fmt }))}
                className={`min-h-[44px] whitespace-nowrap rounded-xl border px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 ${
                  active
                    ? "border-[#1f1b18] bg-[#1f1b18] text-white"
                    : "border-[#1f1b18]/12 bg-[#faf7f2] text-[#1f1b18] hover:border-[#1f1b18]/30"
                }`}
              >
                {fmt}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 4. Parent Name + Preferred Contact (Email default / WhatsApp toggle) */}
      <div className="space-y-4">
        <div>
          <label
            htmlFor="parent-name"
            className="block text-sm font-semibold text-[#1f1b18]"
          >
            Parent name
          </label>
          <input
            id="parent-name"
            type="text"
            autoComplete="name"
            required
            value={form.parentName}
            onChange={(e) => setForm((f) => ({ ...f, parentName: e.target.value }))}
            placeholder="e.g. Priya Sharma"
            className="mt-1.5 w-full min-h-[46px] rounded-xl border border-[#1f1b18]/18 bg-[#faf7f2]/70 px-3.5 text-base text-[#1f1b18] placeholder:text-[#665e57] transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="contact"
              className="whitespace-nowrap text-sm font-semibold text-[#1f1b18]"
            >
              {form.contactChannel === "WhatsApp" ? "WhatsApp number" : "Email address"}
            </label>
            <div
              role="group"
              aria-label="Preferred contact channel"
              className="inline-flex rounded-lg border border-[#1f1b18]/12 bg-[#faf7f2] p-0.5 shrink-0"
            >
              {CONTACT_CHANNELS.map((channel) => {
                const active = form.contactChannel === channel;
                return (
                  <button
                    key={channel}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setForm((f) => ({ ...f, contactChannel: channel, contact: "" }))
                    }
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition min-h-[28px] ${
                      active
                        ? "bg-[#1f1b18] text-white"
                        : "text-[#524b45] hover:text-[#1f1b18]"
                    }`}
                  >
                    {channel}
                  </button>
                );
              })}
            </div>
          </div>
          <input
            id="contact"
            type={form.contactChannel === "WhatsApp" ? "tel" : "email"}
            autoComplete={form.contactChannel === "WhatsApp" ? "tel" : "email"}
            required
            value={form.contact}
            onChange={(e) => setForm((f) => ({ ...f, contact: e.target.value }))}
            placeholder={
              form.contactChannel === "WhatsApp" ? "+1 555 019 2834" : "you@example.com"
            }
            className="mt-1.5 w-full min-h-[46px] rounded-xl border border-[#1f1b18]/18 bg-[#faf7f2]/70 px-3.5 text-base text-[#1f1b18] placeholder:text-[#665e57] transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </div>
      </div>

      {/* 5. Time Preference + Auto-Detected Editable Time Zone */}
      <fieldset>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="text-sm font-semibold text-[#1f1b18]">
            Preferred time
          </legend>
          <label className="inline-flex items-center gap-1.5 text-xs text-[#5c4d40]">
            <Globe className="h-3.5 w-3.5 text-[#9a3412] shrink-0" aria-hidden="true" />
            <span className="sr-only">Time zone</span>
            <input
              type="text"
              aria-label="Time zone"
              value={form.timeZone}
              onChange={(e) => setForm((f) => ({ ...f, timeZone: e.target.value }))}
              placeholder="e.g. America/New_York"
              className="w-40 rounded-md border border-[#1f1b18]/15 bg-[#faf8f5] px-2 py-1 font-mono text-[11px] text-[#1f1b18] focus:border-brand-600 focus:bg-white focus:outline-none"
            />
          </label>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {TIME_WINDOWS.map((slot) => {
            const active = form.timeWindow === slot;
            return (
              <button
                key={slot}
                type="button"
                aria-pressed={active}
                onClick={() => setForm((f) => ({ ...f, timeWindow: slot }))}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 ${
                  active
                    ? "border-[#1f1b18] bg-[#1f1b18] text-white"
                    : "border-[#1f1b18]/12 bg-[#faf8f5] text-[#1f1b18] hover:border-[#1f1b18]/30"
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full min-h-[48px] text-[15px]"
      >
        {submitting ? "Sending request..." : "Request free class"}
      </button>

      <p className="text-center text-xs leading-relaxed text-[#5c4d40]">
        No sales reps or cold calls. A mentor coordinator will message you personally within 12 hours to confirm your 30-minute slot.
      </p>
    </form>
  );
}
