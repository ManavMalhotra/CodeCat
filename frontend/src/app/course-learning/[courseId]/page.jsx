import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/student/CourseLearning";

export const metadata = {
  title: "Course Learning",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="student">
      <View />
    </ProtectedRoute>
  );
}
