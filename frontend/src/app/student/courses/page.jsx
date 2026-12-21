import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/student/BrowseCourses";

export const metadata = {
  title: "Browse Courses",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="student">
      <View />
    </ProtectedRoute>
  );
}
