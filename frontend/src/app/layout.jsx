import React from "react";
import { Inter, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = "https://www.codecatjunior.com";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CodeCat | Live Classes & Structured Courses for KG-12",
    template: "%s | CodeCat",
  },
  description:
    "CodeCat brings scheduled live classes, structured self-paced lessons, quizzes, and assignments together for KG-12 students and their teachers.",
  keywords: [
    "CodeCat",
    "coding classes for kids",
    "live online classes KG-12",
    "Python for kids",
    "AI concepts for students",
    "small-group coding classes",
    "online math science English tutoring",
  ],
  authors: [{ name: "CodeCat" }],
  creator: "CodeCat",
  publisher: "CodeCat",
  alternates: {
    canonical: "/",
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "CodeCat | Live Classes & Structured Courses for KG-12",
    description:
      "Scheduled live classes, clear self-paced modules, quizzes, and assignments in one calm learning platform for KG-12 students and teachers.",
    url: SITE_URL,
    type: "website",
    locale: "en_US",
    siteName: "CodeCat",
    images: [
      {
        url: "/images/hero-learning.jpg",
        width: 1200,
        height: 630,
        alt: "CodeCat live coding and academic classes for kids",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CodeCat | Live Classes & Structured Courses for KG-12",
    description:
      "Scheduled live classes, clear self-paced modules, quizzes, and assignments in one calm learning platform.",
    images: ["/images/hero-learning.jpg"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: "CodeCat",
      url: SITE_URL,
      logo: `${SITE_URL}/android-chrome-512x512.png`,
      description:
        "Live 1-on-1 and micro-cohort (max 5 students) classes in coding, AI concepts, Mathematics, Science, and English for KG-12 learners.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "CodeCat",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
  ],
};

export const viewport = {
  themeColor: "#FAF8F5",
};

const themeInitScript = `(function(){try{localStorage.setItem('theme','light');document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}catch(e){document.documentElement.classList.add('light');}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${bricolage.variable} ${jetbrainsMono.variable} light`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen bg-light-bg text-light-text dark:bg-surface dark:text-surface-text font-sans antialiased">
        <a
          href="#main-content"
          className="fixed top-3 left-3 z-[100] -translate-y-24 focus:translate-y-0 transition-transform px-4 py-2.5 rounded-xl bg-brand-600 text-white font-semibold shadow-soft-lg"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
