import { COURSES } from "@/data/courses";

// Verifiable platform facts derived from CodeCat's current catalog and workflows.
// Do not add unverified student counts, ratings, or completion rates here.
export const IS_SAMPLE_METRICS = false;

export const PLATFORM_FACTS = [
  {
    id: "grades",
    value: "KG–12",
    label: "Full school range",
    detail: "Core subjects alongside beginner-to-advanced CS",
  },
  {
    id: "courses",
    value: String(COURSES.length),
    label: "Structured courses",
    detail: "Math, Science, English, Python, Web, Java & intro ML",
  },
  {
    id: "format",
    value: "Live + Labs",
    label: "Connected format",
    detail: "Scheduled classes paired with video lessons, PDFs & quizzes",
  },
  {
    id: "review",
    value: "Admin-Vetted",
    label: "Teacher onboarding",
    detail: "Every instructor application is reviewed before teaching",
  },
];

export const WEEKLY_RHYTHM = [
  {
    id: "live",
    step: "1",
    title: "Live teacher session",
    detail: "Work through the week's concept together and ask questions in real time.",
  },
  {
    id: "notes",
    step: "2",
    title: "Video lessons & PDF notes",
    detail: "Revisit explanations and examples at home whenever something needs another look.",
  },
  {
    id: "practice",
    step: "3",
    title: "Quizzes & project tasks",
    detail: "Apply the concept in a short check-in or hands-on build inside the course.",
  },
  {
    id: "feedback",
    step: "4",
    title: "Progress & teacher feedback",
    detail: "Track completed modules and review submitted work together in the student account.",
  },
];
