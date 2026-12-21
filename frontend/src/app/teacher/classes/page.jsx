import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/teacher/TeacherClasses";

export const metadata = {
  title: "Teacher Classes",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="teacher">
      <View />
    </ProtectedRoute>
  );
}
