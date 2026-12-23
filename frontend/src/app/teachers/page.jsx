import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import TeacherReviews from "@/components/marketing/TeacherReviews";
import PublicTeacherDirectory from "@/components/marketing/PublicTeacherDirectory";
import OptionalPhotoFrame from "@/components/media/OptionalPhotoFrame";
import { teacherReviews } from "@/data/teacherReviews";
import { siteImages } from "@/data/siteImages";
import { resolvePublicImage } from "@/lib/publicImage";

export const metadata = {
  title: "Teachers & Reviews",
  description:
    "How CodeCat reviews and supports educators, alongside verified teacher reviews and real educator portraits.",
};

const STANDARDS = [
  "Every teacher submits subjects, experience, and a teaching introduction for review.",
  "Platform administrators verify applications before provisioning teacher access.",
  "Approved teachers publish open availability slots and manage scheduled live classes.",
  "Teacher reviews published on CodeCat use real quotes and educator-approved photos only.",
];

export default function TeachersPage() {
  const educatorSrc = resolvePublicImage(siteImages.educatorBand.src);

  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 lg:space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className={educatorSrc ? "lg:col-span-7" : "lg:col-span-8"}>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-light-text">
              Teachers at CodeCat
            </h1>
            <p className="mt-4 text-base sm:text-lg text-light-text-secondary leading-relaxed max-w-[60ch]">
              Great online learning starts with attentive educators. CodeCat
              keeps onboarding reviewed by administrators so families know
              classes are run by approved teachers.
            </p>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link href="/teach" className="btn-primary px-6 py-3">
                Apply to Teach
              </Link>
              <Link href="/how-it-works" className="btn-secondary px-6 py-3">
                How It Works
              </Link>
            </div>
          </div>

          {educatorSrc && (
            <div className="lg:col-span-5">
              <OptionalPhotoFrame
                imageSrc={educatorSrc}
                alt={siteImages.educatorBand.alt}
              />
            </div>
          )}
        </div>

        <section
          aria-labelledby="standards-heading"
          className="rounded-2xl bg-[#faf7f2] border border-[#1f1b18]/10 px-6 py-10 sm:px-10 sm:py-12"
        >
          <h2
            id="standards-heading"
            className="text-2xl sm:text-3xl font-bold text-light-text mb-6"
          >
            How we onboard educators
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
            {STANDARDS.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <Check
                  className="w-5 h-5 mt-0.5 text-brand-600 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-base text-light-text leading-relaxed">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <PublicTeacherDirectory />

        <section aria-label="Teacher reviews">
          <TeacherReviews
            reviews={teacherReviews}
            heading="Teacher reviews"
          />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
