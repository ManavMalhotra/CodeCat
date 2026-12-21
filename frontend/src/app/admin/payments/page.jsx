import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/admin/AdminPayments";

export const metadata = {
  title: "Payments",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="admin">
      <View />
    </ProtectedRoute>
  );
}
