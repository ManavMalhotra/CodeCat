import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/student/StudentDashboard";

export const metadata = {
  title: "Student Dashboard",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="student">
      <View />
    </ProtectedRoute>
  );
}
