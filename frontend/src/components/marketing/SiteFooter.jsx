import React from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { CodeCatLogo } from "@/components/brand/CodeCatLogo";

const LEARN_LINKS = [
  { href: "/#curriculum", label: "Curriculum" },
  { href: "/courses", label: "All courses" },
  { href: "/faq", label: "FAQ" },
];

const EDUCATOR_LINKS = [
  { href: "/teachers", label: "Mentors" },
  { href: "/teach", label: "Teach at CodeCat" },
];

const LEGAL_LINKS = [
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

export default function SiteFooter() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  const hasRealEmail =
    supportEmail && !supportEmail.includes("yourdomain.com");

  return (
    <footer className="bg-[#1f1b18] text-[#f5efe6] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
              aria-label="CodeCat home"
            >
              <CodeCatLogo size={64} inverted />
            </Link>
            <p className="text-[#c9bcae] text-sm leading-relaxed max-w-sm">
              1-on-1 and micro-cohort (max 5) live coding, block tinkering, and AI mental models for ages 6 to 16, taught by practicing engineers.
            </p>
            {hasRealEmail ? (
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center min-h-[44px] gap-2 text-sm text-[#f3ab70] hover:text-[#fdfaf5] transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{supportEmail}</span>
              </a>
            ) : (
              <Link
                href="/contact"
                className="group inline-flex items-center min-h-[44px] gap-1.5 text-sm font-medium text-[#f3ab70] hover:text-[#fdfaf5] transition-colors"
              >
                <span>Message our team</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <nav aria-label="Learn">
              <h3 className="font-sans text-sm font-semibold text-[#fdfaf5] mb-3">
                Learn
              </h3>
              <ul className="space-y-1">
                {LEARN_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center min-h-[40px] py-1 text-sm text-[#c9bcae] hover:text-[#fdfaf5] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Educators">
              <h3 className="font-sans text-sm font-semibold text-[#fdfaf5] mb-3">
                Mentors
              </h3>
              <ul className="space-y-1">
                {EDUCATOR_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center min-h-[40px] py-1 text-sm text-[#c9bcae] hover:text-[#fdfaf5] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Support and legal">
              <h3 className="font-sans text-sm font-semibold text-[#fdfaf5] mb-3">
                Support &amp; Legal
              </h3>
              <ul className="space-y-1">
                {LEGAL_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center min-h-[40px] py-1 text-sm text-[#c9bcae] hover:text-[#fdfaf5] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#c2b5a7]">
          <p>© {new Date().getFullYear()} CodeCat. Learn. Grow. Excel.</p>
          <p>Live sessions across US · UK · UAE · Singapore · India</p>
        </div>
      </div>
    </footer>
  );
}
