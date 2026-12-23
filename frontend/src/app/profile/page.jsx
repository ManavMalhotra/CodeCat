import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/ProfileSettings";

export const metadata = {
  title: "My Profile",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute>
      <View />
    </ProtectedRoute>
  );
}
