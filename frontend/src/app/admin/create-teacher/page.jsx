import React, { Suspense } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/CreateTeacher";

export const metadata = {
  title: "Create Teacher",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="admin">
      <Suspense fallback={null}>
        <View />
      </Suspense>
    </ProtectedRoute>
  );
}
