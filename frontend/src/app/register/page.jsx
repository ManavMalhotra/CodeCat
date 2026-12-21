import React from "react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import RegisterView from "@/views/RegisterView";

export const metadata = {
  title: "Create Account",
  description: "Create a free CodeCat student account to browse courses, join live classes, and track progress.",
};

export default function RegisterPage() {
  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />
      <main id="main-content" className="flex-1 flex items-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <RegisterView />
      </main>
      <SiteFooter />
    </div>
  );
}
