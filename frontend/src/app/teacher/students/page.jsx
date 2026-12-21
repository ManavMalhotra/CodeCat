import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import View from "@/views/teacher/TeacherStudents";

export const metadata = {
  title: "Students",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute role="teacher">
      <View />
    </ProtectedRoute>
  );
}
