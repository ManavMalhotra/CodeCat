import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/AdminDashboard";

export const metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="admin">
      <View />
    </ProtectedRoute>
  );
}
