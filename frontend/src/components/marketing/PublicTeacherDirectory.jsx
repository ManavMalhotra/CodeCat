"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Avatar } from "@/components/ui";
import { getPublicTeachers } from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";

export default function PublicTeacherDirectory() {
  const { data: teachers = [] } = useQuery({
    queryKey: queryKeys.publicTeachers,
    staleTime: STALE.CATALOG,
    retry: false,
    queryFn: () => getPublicTeachers().then((res) => (Array.isArray(res?.data) ? res.data : [])),
  });

  if (teachers.length === 0) return null;

  return (
    <section aria-labelledby="directory-heading" className="space-y-6">
      <div>
        <h2
          id="directory-heading"
          className="text-2xl sm:text-3xl font-bold text-light-text"
        >
          Meet our teachers
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-light-text-secondary">
          Select an educator to view their public profile, subjects, and experience.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {teachers.map((t) => {
          const skills = (t.skills || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 3);
          return (
            <Link
              key={t.id}
              href={`/teachers/${t.id}`}
              className="group rounded-2xl bg-white border border-[#E6DFD5] p-5 hover:border-[#F5D6BE] hover:shadow-soft transition-all flex flex-col gap-4"
            >
              <div className="flex items-center gap-3.5">
                <Avatar name={t.name} src={t.avatarUrl} role="teacher" seed={t.name || t.id} size="lg" tone={0} />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-[#1F1B18] group-hover:text-[#9A3412] truncate">
                    {t.name || "CodeCat Teacher"}
                  </h3>
                  {t.experience && (
                    <p className="text-xs text-[#665E57] truncate">{t.experience}</p>
                  )}
                </div>
              </div>
              {t.bio && (
                <p className="text-sm text-[#524B45] line-clamp-2 leading-relaxed">{t.bio}</p>
              )}
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E6DFD5] text-xs font-medium text-[#524B45]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-[#9A3412]">
                View profile
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
