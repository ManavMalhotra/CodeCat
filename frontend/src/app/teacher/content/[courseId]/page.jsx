import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/admin/AdminContentManager";

export const metadata = {
  title: "Course Content",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="teacher">
      <View />
    </ProtectedRoute>
  );
}
