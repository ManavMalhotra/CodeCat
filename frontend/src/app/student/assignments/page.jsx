import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/student/StudentAssignments";

export const metadata = {
  title: "Assignments",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="student">
      <View />
    </ProtectedRoute>
  );
}
