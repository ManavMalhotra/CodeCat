import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/teacher/Earnings";

export const metadata = {
  title: "Earnings",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="teacher">
      <View />
    </ProtectedRoute>
  );
}
