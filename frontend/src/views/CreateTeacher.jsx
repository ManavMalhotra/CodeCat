"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { SectionCard } from "@/components/ui";
import { createTeacher } from "@/services/api";
import { queryKeys } from "@/lib/queryClient";

export default function CreateTeacher() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: searchParams.get("email") || "",
  });

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) setForm((prev) => ({ ...prev, email: emailParam }));
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Please fill in both name and email.");
      return;
    }
    try {
      setLoading(true);
      await createTeacher({ name: form.name.trim(), email: form.email.trim() });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.allUsers }),
        queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard }),
      ]);
      toast.success("Teacher account created and invite sent");
      router.push("/admin/users");
    } catch (err) {
      toast.error(err?.message || "Failed to create teacher account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout
      title="Add teacher"
      subtitle="Provision a teacher account and send an onboarding invite link"
      actions={
        <Link href="/admin/users" className="btn-secondary">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to users
        </Link>
      }
    >
      <div className="max-w-xl">
        <SectionCard title="Teacher details">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="ct-name" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Full name
              </label>
              <input
                id="ct-name"
                name="name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Priya Sharma"
                className="input-field"
                required
              />
            </div>

            <div>
              <label htmlFor="ct-email" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Email address
              </label>
              <input
                id="ct-email"
                name="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="priya@example.com"
                className="input-field"
                required
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <Link href="/admin/users" className="btn-ghost">Cancel</Link>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? "Creating..." : "Create teacher account"}
              </button>
            </div>
          </form>
        </SectionCard>
      </div>
    </Layout>
  );
}
