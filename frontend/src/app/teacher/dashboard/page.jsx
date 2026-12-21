import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/teacher/TeacherDashboard";

export const metadata = {
  title: "Teacher Dashboard",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="teacher">
      <View />
    </ProtectedRoute>
  );
}
