import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/student/MyCoursesPage";

export const metadata = {
  title: "My Courses",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="student">
      <View />
    </ProtectedRoute>
  );
}
