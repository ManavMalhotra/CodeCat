"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Award, BookOpen, CalendarDays, UserCircle2 } from "lucide-react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import { Avatar, Badge, CardSkeleton, EmptyState } from "@/components/ui";
import { getPublicProfile } from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import { formatDate } from "@/lib/format";

export default function PublicProfile({ userId, expectedRole = null }) {
  const profileQ = useQuery({
    queryKey: queryKeys.publicProfile(userId),
    enabled: Boolean(userId),
    staleTime: STALE.CATALOG,
    queryFn: () => getPublicProfile(userId).then((res) => res?.data || null),
  });

  const data = profileQ.data;
  const roleMismatch =
    Boolean(data && expectedRole && String(data.role || "").toLowerCase() !== expectedRole);
  const person = roleMismatch ? null : data;
  const loading = profileQ.isLoading;
  const notFound = !loading && (profileQ.isError || !person);

  const roleKey = String(person?.role || expectedRole || "student").toLowerCase();
  const isTeacher = roleKey === "teacher";
  const skills = (person?.skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="light-marketing min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Link
          href={isTeacher ? "/teachers" : "/"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#524B45] hover:text-[#1F1B18] mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {isTeacher ? "Back to teachers" : "Back to home"}
        </Link>

        {loading ? (
          <CardSkeleton lines={3} className="p-8" />
        ) : notFound || !person ? (
          <div className="surface-card bg-white border border-[#E6DFD5] rounded-2xl p-6">
            <EmptyState
              icon={<UserCircle2 />}
              title="Profile unavailable"
              description="This profile does not exist or has been set to private."
              action={
                <Link href={isTeacher ? "/teachers" : "/courses"} className="btn-primary">
                  {isTeacher ? "Browse teachers" : "Explore courses"}
                </Link>
              }
            />
          </div>
        ) : (
          <article className="bg-white border border-[#E6DFD5] rounded-2xl overflow-hidden shadow-soft">
            <div className="bg-[#FFF0E5] border-b border-[#F5D6BE] px-6 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center gap-5">
              <Avatar
                name={person.name || "Member"}
                src={person.avatarUrl}
                role={roleKey}
                seed={person.name || person.id}
                size="2xl"
                tone={isTeacher ? 0 : 1}
                className="ring-4 ring-white"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#1F1B18] tracking-[-0.02em]">
                    {person.name || (isTeacher ? "CodeCat Teacher" : "CodeCat Student")}
                  </h1>
                  <Badge variant={roleKey}>{roleKey}</Badge>
                </div>
                {person.experience && isTeacher && (
                  <p className="mt-1.5 text-sm font-medium text-[#7C2D12] inline-flex items-center gap-1.5">
                    <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {person.experience}
                  </p>
                )}
                {person.createdAt > 0 && (
                  <p className="mt-1.5 text-xs text-[#665E57] flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Member since {formatDate(person.createdAt, { month: "long", year: "numeric" })}
                  </p>
                )}
              </div>
              {isTeacher && (
                <div className="shrink-0">
                  <Link href="/book-free-class" className="btn-primary">
                    Book a free class
                  </Link>
                </div>
              )}
            </div>

            <div className="px-6 sm:px-8 py-7 space-y-6">
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#665E57] mb-2">
                  About
                </h2>
                <p className="text-[15px] text-[#3B3530] leading-relaxed whitespace-pre-line">
                  {person.bio ||
                    (isTeacher
                      ? "Approved educator helping learners build real projects at CodeCat."
                      : "Active learner on CodeCat.")}
                </p>
              </section>

              {isTeacher && skills.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#665E57] mb-2.5">
                    Subjects & skills
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF7F2] border border-[#E6DFD5] text-[#524B45]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {isTeacher && (
                <section className="pt-4 border-t border-[#EFE9E0] flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-sm text-[#524B45]">
                    <BookOpen className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
                    Explore live cohorts and self-paced tracks.
                  </div>
                  <Link href="/courses" className="btn-secondary">
                    Browse courses
                  </Link>
                </section>
              )}
            </div>
          </article>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
