import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import CurriculumLab from "@/components/marketing/CurriculumLab";
import FaqAccordion from "@/components/marketing/FaqAccordion";
import heroMaker from "@/assets/images/hero-maker.png";
import AgeCurriculumTabs from "@/components/marketing/AgeCurriculumTabs";
import {
  HeroEntrance,
  SectionArrival,
} from "@/components/motion/MotionPrimitives";
import { FAQ_GROUPS } from "@/data/faqs";
import { AGE_BANDS, COURSES } from "@/data/courses";
import TinkeringLabShowcase from "@/components/marketing/TinkeringLabShowcase";
import { resolvePublicImage } from "@/lib/publicImage";
import { siteImages } from "@/data/siteImages";
import HeroClassroomStage from "@/components/media/HeroClassroomStage";
const CURRICULUM_CARDS = [
  {
    id: "blocks",
    title: "Block Tinkering",
    ages: "Ages 6–9",
    href: "/book-free-class?track=block-tinkering",
    summary:
      "Visual sequencing, loops, and playful debugging before typed syntax.",
    kind: "art-blocks",
  },
  {
    id: "coding",
    title: "Practical Coding",
    ages: "Ages 10–13",
    href: "/book-free-class?track=python-logic",
    summary:
      "Real Python games, interactive logic, and responsive pages built step by step.",
    kind: "photo",
    imageSrc: "/images/lab-python-games.jpg",
    imageAlt:
      "Laptop, wooden game controller, grid cards, and colored pencils arranged on a warm peach desk",
  },
  {
    id: "ai",
    title: "AI Mental Models",
    ages: "Ages 12–16",
    href: "/book-free-class?track=ai-mental-models",
    summary:
      "Hands-on experiments showing how data, patterns, and uncertainty shape predictions.",
    kind: "art-ai",
  },
];

const PORTAL_POINTS = [
  {
    title: "Illustrated playbooks",
    detail:
      "Short visual lesson guides and PDF notes learners revisit in minutes between classes.",
  },
  {
    title: "Weekly build prompts",
    detail:
      "One focused project each week, small enough for school calendars and concrete enough to share.",
  },
  {
    title: "Written parent notes",
    detail:
      "A concise summary after sessions showing what clicked and what comes next.",
  },
];

const MENTOR_PROMISES = [
  {
    label: "Engineering background",
    detail:
      "Working software builders who teach from first-hand habits rather than memorized scripts.",
  },
  {
    label: "Live sample lesson",
    detail:
      "Every applicant runs a live kid-demo audition reviewed for patience, clarity, and pacing.",
  },
  {
    label: "Real voices only",
    detail:
      "Founding mentor portraits and bios publish here as cohorts launch. Never stock models or fake quotes.",
  },
];

function EditorialCardMedia({ card }) {
  if (card.kind === "photo") {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2e2d4]">
        <Image
          src={card.imageSrc}
          alt={card.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 400px"
          className="object-cover saturate-[0.96] contrast-[1.02] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (card.kind === "art-blocks") {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ebe1d3] flex items-center justify-center p-8">
        <svg
          viewBox="0 0 280 200"
          fill="none"
          aria-hidden="true"
          className="w-full h-full max-w-[260px] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        >
          <rect x="24" y="28" width="128" height="44" rx="12" fill="#163029" />
          <circle cx="48" cy="50" r="7" fill="#f3ab70" />
          <rect
            x="66"
            y="45"
            width="66"
            height="10"
            rx="5"
            fill="#faf7f2"
            fillOpacity="0.88"
          />

          <rect x="56" y="82" width="148" height="44" rx="12" fill="#c2410c" />
          <rect x="78" y="96" width="16" height="16" rx="4" fill="#fff0e5" />
          <rect
            x="106"
            y="99"
            width="76"
            height="10"
            rx="5"
            fill="#ffffff"
            fillOpacity="0.92"
          />

          <rect x="88" y="136" width="164" height="44" rx="12" fill="#ffffff" />
          <circle cx="112" cy="158" r="8" fill="#163029" />
          <rect
            x="130"
            y="153"
            width="96"
            height="10"
            rx="5"
            fill="#1f1b18"
            fillOpacity="0.22"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#163029] flex items-center justify-center p-8">
      <svg
        viewBox="0 0 280 200"
        fill="none"
        aria-hidden="true"
        className="w-full h-full max-w-[260px] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      >
        <circle
          cx="140"
          cy="100"
          r="76"
          stroke="#faf7f2"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
        <circle
          cx="140"
          cy="100"
          r="52"
          stroke="#faf7f2"
          strokeOpacity="0.32"
          strokeWidth="1.5"
        />
        <circle cx="140" cy="100" r="28" fill="#c2410c" />
        <circle cx="140" cy="100" r="10" fill="#fff0e5" />
        <circle cx="140" cy="24" r="7" fill="#f3ab70" />
        <circle cx="206" cy="138" r="8" fill="#faf7f2" />
        <circle cx="74" cy="138" r="6" fill="#f3ab70" />
        <circle cx="188" cy="70" r="5" fill="#faf7f2" fillOpacity="0.8" />
        <circle cx="94" cy="74" r="5" fill="#faf7f2" fillOpacity="0.65" />
      </svg>
    </div>
  );
}

export default function HomePage() {
  const homeFaqs = FAQ_GROUPS[0].items;
  const labImages = {
    aiLab: resolvePublicImage(siteImages.aiLab.src),
    pythonLab: resolvePublicImage(siteImages.pythonLab.src),
    webRoboticsLab: resolvePublicImage(siteImages.webRoboticsLab.src),
    scratchLab: resolvePublicImage(siteImages.scratchLab.src),
  };

  return (
    <div className="light-marketing min-h-screen flex flex-col overflow-x-clip">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Band 1: Centered dot-grid Hero with earlier little girl photo & subtle coding accents */}
        <section
          aria-label="Introduction"
          className="hero-dot-grid border-b border-[#1f1b18]/10 pt-8 sm:pt-11 pb-0 overflow-x-clip"
        >
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="font-display text-[clamp(2.2rem,4.3vw,3.45rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[#1f1b18]">
                Hands-on coding and AI thinking, taught live by{" "}
                <span className="relative inline-block text-brand-700">
                  <span>working engineers</span>
                  <svg
                    viewBox="0 0 280 14"
                    fill="none"
                    aria-hidden="true"
                    preserveAspectRatio="none"
                    className="absolute left-0 -bottom-1.5 w-full h-3 text-[#c2410c]/75"
                  >
                    <path
                      d="M3 10.5C74 3.5 196 2.5 277 9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-4 text-base sm:text-[18px] font-normal tracking-[-0.01em] leading-[1.55] text-[#524b45] max-w-[54ch] mx-auto">
                1-on-1 and micro-cohort (max 5) live coding, block tinkering,
                and AI mental models for ages 6–16.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/book-free-class"
                  className="btn-primary min-h-[48px] px-6 text-[15px]"
                >
                  Book a free class
                </Link>
                <Link
                  href="/#curriculum"
                  className="btn-secondary group min-h-[48px] px-6 text-[15px]"
                >
                  <span>Explore curriculum</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <div className="relative mx-auto mt-8 sm:mt-9 w-full max-w-[820px]">
              {/* Subtle warm backlight behind the hero portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-5 left-1/2 -z-0 h-40 w-3/4 -translate-x-1/2 rounded-full bg-transparent blur-3xl"
              />

              <div className="relative z-10 overflow-hidden">
                <div className="relative aspect-[16/9] max-h-[395px] w-full">
                  <Image
                    src={heroMaker}
                    alt="Smiling young student coding on a laptop with a beginner robotics kit at a wooden desk"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 820px"
                    className="object-cover object-[center_26%]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Wide asymmetric editorial split (no icon columns, no boxes) */}
        <section
          aria-label="Teaching philosophy"
          className="bg-white py-20 lg:py-24 border-b border-[#1f1b18]/10"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="font-display text-[clamp(2rem,3.3vw,2.75rem)] font-semibold tracking-[-0.025em] leading-[1.1] text-[#1f1b18]">
                Taught by working engineers, not textbook tutors.
              </h2>
              <p className="text-[17px] leading-[1.65] text-[#524b45] max-w-[48ch]">
                Most online classes hand students pre-recorded slides and
                crowded rooms. We keep every cohort 1-on-1 or capped at five so
                learners share their screen, ask questions openly, and leave
                each week with something they built and understand.
              </p>

              <div className="pt-5 border-t border-[#1f1b18]/12 flex flex-wrap gap-x-12 gap-y-5">
                <div>
                  <p className="font-display text-3xl font-bold text-[#1f1b18] tabular-nums">
                    Max 5
                  </p>
                  <p className="mt-0.5 text-sm text-[#665e57]">
                    students per live cohort
                  </p>
                </div>
                <div>
                  <p className="font-display text-3xl font-bold text-[#1f1b18] tabular-nums">
                    30 min
                  </p>
                  <p className="mt-0.5 text-sm text-[#665e57]">
                    free intro session first
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#f2e2d4] ring-1 ring-inset ring-[#1f1b18]/10">
                <Image
                  src="/images/lab-python-games.jpg"
                  alt="Silver laptop, wooden controller, pastel grid blocks, and colored pencils arranged neatly on a warm desk"
                  fill
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Band 3: 3 Tall Editorial Curriculum Cards (Airbnb-Experience style) */}
        <section
          id="curriculum"
          aria-label="Curriculum stages"
          className="scroll-mt-[72px] bg-[#faf7f2] py-20 lg:py-24"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div className="max-w-2xl">
                <h2 className="font-display text-[clamp(2rem,3.3vw,2.75rem)] font-semibold tracking-[-0.025em] leading-[1.1] text-[#1f1b18]">
                  Three stages that grow with your child
                </h2>
                <p className="mt-3 text-[17px] leading-[1.6] text-[#524b45]">
                  Every learner starts at the right pace, with no prior coding
                  required.
                </p>
              </div>
              <Link
                href="/courses"
                className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#9a3412] hover:underline shrink-0"
              >
                <span>View full course catalog</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {CURRICULUM_CARDS.map((card) => (
                <Link
                  key={card.id}
                  href={card.href}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(31,27,24,0.04),0_12px_28px_-14px_rgba(31,27,24,0.09)] transition-shadow duration-300 hover:shadow-[0_2px_6px_rgba(31,27,24,0.06),0_18px_36px_-14px_rgba(31,27,24,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  <EditorialCardMedia card={card} />
                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <p className="text-sm font-medium text-[#9a3412]">
                        {card.ages}
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#1f1b18]">
                        {card.title}
                      </h3>
                      <p className="mt-2.5 text-[15px] leading-[1.6] text-[#524b45]">
                        {card.summary}
                      </p>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f1b18] group-hover:text-[#9a3412] transition-colors">
                      <span>Book a free class</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-16 pt-14 border-t border-[#1f1b18]/10">
              <CurriculumLab />
            </div>
          </div>
        </section>

        {/* Age-Band Curriculum Tabs */}
        <section
          aria-label="Curriculum by age band"
          className="bg-white border-y border-[#1f1b18]/10 py-20 lg:py-24"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
            <SectionArrival>
              <AgeCurriculumTabs ageBands={AGE_BANDS} courses={COURSES} />
            </SectionArrival>
          </div>
        </section>

        {/* 4-Track Interactive Project Previews */}
        <section
          aria-label="Interactive tinkering labs"
          className="bg-[#faf7f2] py-20 lg:py-24"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
            <SectionArrival>
              <TinkeringLabShowcase />
            </SectionArrival>
          </div>
        </section>

        {/* Playable Live Studio Classroom Demo */}
        <section
          aria-label="Playable live classroom demo"
          className="bg-white border-t border-[#1f1b18]/10 pt-20 lg:pt-24 pb-0 overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-display text-[clamp(1.875rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] leading-[1.12] text-[#1f1b18]">
                Try the live block runner
              </h2>
              <p className="mt-2.5 text-[16px] leading-[1.6] text-[#524b45]">
                Press Run to watch CodeCat step through a real loop on the 4×4 grid.
              </p>
            </div>
            <HeroClassroomStage />
          </div>
        </section>

        {/* Band 4: Solid Matte Deep Forest Anchor (zero blur blobs, zero glass cards) */}
        <section
          id="portal"
          aria-label="Inside the learning portal"
          className="scroll-mt-[72px] bg-[#163029] text-[#faf7f2] py-20 lg:py-24"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[clamp(2rem,3.3vw,2.75rem)] font-semibold tracking-[-0.025em] leading-[1.1] text-[#faf7f2]">
                One calm workspace between live sessions
              </h2>
              <ul className="mt-8 divide-y divide-white/15 border-t border-white/15">
                {PORTAL_POINTS.map((point) => (
                  <li key={point.title} className="py-5">
                    <h3 className="font-display text-lg font-semibold text-[#faf7f2]">
                      {point.title}
                    </h3>
                    <p className="mt-1.5 text-[15px] leading-[1.6] text-[#d5e0da]">
                      {point.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#faf7f2] p-7 sm:p-10 text-[#1f1b18]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 border-b border-[#1f1b18]/12">
                  <p className="font-display text-xl font-semibold text-[#1f1b18]">
                    Sample session note
                  </p>
                  <p className="text-sm text-[#665e57]">
                    Illustrative weekly format
                  </p>
                </div>

                <dl className="divide-y divide-[#1f1b18]/10 text-[15px]">
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                    <dt className="sm:col-span-4 font-semibold text-[#1f1b18]">
                      Concept covered
                    </dt>
                    <dd className="sm:col-span-8 text-[#524b45]">
                      Loops, coordinates, and spotting off-by-one bugs inside a
                      maze game.
                    </dd>
                  </div>
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                    <dt className="sm:col-span-4 font-semibold text-[#1f1b18]">
                      Between-class build
                    </dt>
                    <dd className="sm:col-span-8 text-[#524b45]">
                      Add a second level with a score counter using the linked
                      playbook notes.
                    </dd>
                  </div>
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                    <dt className="sm:col-span-4 font-semibold text-[#1f1b18]">
                      Mentor takeaway
                    </dt>
                    <dd className="sm:col-span-8 text-[#524b45]">
                      Great instinct testing boundary cases independently. Ready
                      for functions next&nbsp;week.
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Band 5: Mentors (clean asymmetric editorial layout, no repeated icon cards) */}
        <section
          id="mentors"
          aria-label="Mentors and standards"
          className="scroll-mt-[72px] bg-white py-20 lg:py-24 border-b border-[#1f1b18]/10"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-display text-[clamp(2rem,3.3vw,2.75rem)] font-semibold tracking-[-0.025em] leading-[1.1] text-[#1f1b18]">
                Meet your mentor before you commit
              </h2>
              <p className="text-[17px] leading-[1.6] text-[#524b45]">
                Every founding cohort begins with a free 30-minute intro session
                so parents and students can meet their actual mentor first.
              </p>
              <Link
                href="/book-free-class"
                className="btn-primary min-h-[48px] px-6 text-[15px] mt-1"
              >
                Book a free class
              </Link>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#faf7f2] p-7 sm:p-9">
              <ul className="divide-y divide-[#1f1b18]/12">
                {MENTOR_PROMISES.map((item) => (
                  <li key={item.label} className="py-5 first:pt-0 last:pb-0">
                    <h3 className="font-display text-lg font-semibold text-[#1f1b18]">
                      {item.label}
                    </h3>
                    <p className="mt-1.5 text-[15px] leading-[1.6] text-[#524b45]">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Band 6: Calm FAQ + Warm Peach Closing CTA */}
        <section
          aria-labelledby="faq-heading"
          className="bg-[#faf7f2] py-20 lg:py-24"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 space-y-16 lg:space-y-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4">
                <h2
                  id="faq-heading"
                  className="font-display text-[clamp(1.875rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] leading-[1.12] text-[#1f1b18]"
                >
                  Common questions
                </h2>
                <p className="mt-2.5 text-[16px] leading-[1.6] text-[#524b45]">
                  Time zones, batch size, beginner readiness, and how booking
                  works.
                </p>
                <Link
                  href="/faq"
                  className="group mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#9a3412] hover:underline"
                >
                  <span>All FAQs</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
              <div className="lg:col-span-8">
                <FaqAccordion items={homeFaqs} />
              </div>
            </div>

            <div className="rounded-[28px] bg-[#fff0e5] px-6 py-12 sm:px-10 sm:py-16 text-center">
              <h2 className="font-display text-[clamp(1.95rem,3.4vw,2.75rem)] font-semibold tracking-[-0.025em] leading-[1.1] text-[#1f1b18] max-w-xl mx-auto">
                Try a 30-minute live class first
              </h2>
              <p className="mt-3 text-[16px] sm:text-[17px] leading-[1.6] text-[#524b45] max-w-md mx-auto">
                Matched to your child&apos;s age and time zone. No payment step,
                no cold calls.
              </p>
              <div className="mt-8 flex justify-center">
                <Link
                  href="/book-free-class"
                  className="btn-primary min-h-[48px] px-7 text-[15px]"
                >
                  Book a free class
                </Link>
              </div>
              <p className="mt-4 text-xs font-medium text-[#665e57]">
                Email or WhatsApp confirmation within 12 hours
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
