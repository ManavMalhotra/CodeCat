import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/admin/AdminEnrollments";

export const metadata = {
  title: "Enrollments",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="admin">
      <View />
    </ProtectedRoute>
  );
}
