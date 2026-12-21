import React from "react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import ForgotPasswordView from "@/views/ForgotPasswordView";

export const metadata = {
  title: "Reset Password",
  description: "Request a password reset email for your CodeCat account.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />
      <main id="main-content" className="flex-1 flex items-center px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <ForgotPasswordView />
      </main>
      <SiteFooter />
    </div>
  );
}
