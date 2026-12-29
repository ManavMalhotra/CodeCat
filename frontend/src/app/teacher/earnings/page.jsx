import React from "react";
import { redirect } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/teacher/Earnings";
import { TEACHER_EARNINGS_UI } from "@/lib/features";

export const metadata = {
  title: "Earnings",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (!TEACHER_EARNINGS_UI) redirect("/teacher/dashboard");
  return (
    <ProtectedRoute role="teacher">
      <View />
    </ProtectedRoute>
  );
}
