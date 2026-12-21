import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/student/ProgressDashboard";

export const metadata = {
  title: "My Progress",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="student">
      <View />
    </ProtectedRoute>
  );
}
