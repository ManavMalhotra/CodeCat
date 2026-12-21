import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/admin/AdminAnalytics";

export const metadata = {
  title: "Analytics",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="admin">
      <View />
    </ProtectedRoute>
  );
}
