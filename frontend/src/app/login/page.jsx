import React, { Suspense } from "react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import LoginView from "@/views/LoginView";

export const metadata = {
  title: "Sign In",
  description: "Sign in to your CodeCat student, teacher, or admin account.",
};

export default function LoginPage() {
  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />
      <main id="main-content" className="flex-1 flex items-center px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <Suspense
          fallback={
            <div className="max-w-5xl w-full mx-auto text-center text-light-text-secondary dark:text-surface-muted">
              Loading sign-in form...
            </div>
          }
        >
          <LoginView />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
