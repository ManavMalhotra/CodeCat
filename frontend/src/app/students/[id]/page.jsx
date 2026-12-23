import React from "react";
import PublicProfile from "@/views/PublicProfile";

export const metadata = {
  title: "Student Profile",
  description: "Public learner profile on CodeCat.",
};

export default function StudentProfilePage({ params }) {
  return <PublicProfile userId={params.id} expectedRole="student" />;
}
