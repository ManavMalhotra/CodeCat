import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/teacher/Availability";

export const metadata = {
  title: "Availability",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="teacher">
      <View />
    </ProtectedRoute>
  );
}
