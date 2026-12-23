import React from "react";
import PublicProfile from "@/views/PublicProfile";

export const metadata = {
  title: "Teacher Profile",
  description: "Public educator profile on CodeCat.",
};

export default function TeacherProfilePage({ params }) {
  return <PublicProfile userId={params.id} expectedRole="teacher" />;
}
