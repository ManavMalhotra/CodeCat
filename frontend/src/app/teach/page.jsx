import React from "react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import TeachApplication from "@/views/TeachApplication";

export const metadata = {
  title: "Teach on CodeCat",
  description:
    "Apply to teach live classes and manage structured courses for KG–12 students on CodeCat.",
};

export default function TeachPage() {
  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />
      <main id="main-content" className="flex-1 px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <TeachApplication />
      </main>
      <SiteFooter />
    </div>
  );
}
