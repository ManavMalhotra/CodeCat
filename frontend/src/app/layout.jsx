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

export const metadata = {
  title: {
    default: "CodeCat — Live Classes & Structured Courses for KG–12",
    template: "%s | CodeCat",
  },
  description:
    "CodeCat brings scheduled live classes, structured self-paced lessons, quizzes, and assignments together for KG–12 students and their teachers.",
  openGraph: {
    title: "CodeCat — Live Classes & Structured Courses for KG–12",
    description:
      "Scheduled live classes, clear self-paced modules, quizzes, and assignments in one calm learning platform for KG–12 students and teachers.",
    type: "website",
    siteName: "CodeCat",
  },
  twitter: {
    card: "summary_large_image",
    title: "CodeCat — Live Classes & Structured Courses for KG–12",
    description:
      "Scheduled live classes, clear self-paced modules, quizzes, and assignments in one calm learning platform.",
  },
};

export const viewport = {
  themeColor: "#FAF8F5",
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'?'dark':'light';document.documentElement.classList.remove('light','dark');document.documentElement.classList.add(d);}catch(e){document.documentElement.classList.add('light');}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${bricolage.variable} ${jetbrainsMono.variable} light`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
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
