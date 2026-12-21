import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/TeacherRequests";

export const metadata = {
  title: "Teacher Requests",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="admin">
      <View />
    </ProtectedRoute>
  );
}
