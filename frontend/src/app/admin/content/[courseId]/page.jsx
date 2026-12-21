import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/admin/AdminContentManager";

export const metadata = {
  title: "Content Manager",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="admin">
      <View />
    </ProtectedRoute>
  );
}
