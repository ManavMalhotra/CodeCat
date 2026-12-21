export const TRACKS = [
  {
    id: "school-core",
    title: "KG–12 School Core",
    shortTitle: "School Core",
    summary:
      "Clear concept classes in Mathematics, Science, and English paired with guided notes and assignments.",
    audience: "KG through Grade 12",
  },
  {
    id: "coding-cs",
    title: "Coding, AI & CS",
    shortTitle: "CS & AI",
    summary:
      "Hands-on programming, game logic, web building, and introductory ML concepts taught step by step.",
    audience: "Grades K–12 (beginner to advanced)",
  },
];

export const AGE_BANDS = [
  {
    id: "explorers",
    label: "Grades K–4",
    subtitle: "First logic steps alongside foundational math and science (plus English for KG–12)",
    courseSlugs: ["programming-fundamentals", "mathematics", "science"],
  },
  {
    id: "builders",
    label: "Grades 5–8",
    subtitle: "Python games, HTML/CSS websites, and confident reading & writing",
    courseSlugs: ["python", "web-development", "english"],
  },
  {
    id: "creators",
    label: "Grades 9–12",
    subtitle: "Introductory ML concepts, Java programming, and data structures & algorithms",
    courseSlugs: ["machine-learning", "java-programming", "data-structures-algorithms"],
  },
];

export const COURSES = [
  {
    slug: "programming-fundamentals",
    title: "Programming Fundamentals",
    track: "coding-cs",
    level: "Grades K–4",
    tag: "Logic & Tinkering",
    format: "Live classes, visual demos, guided challenges, and mini builds",
    summary:
      "Build working logic using loops, patterns, events, and clear step-by-step problem solving.",
    topics: [
      "Sequencing, patterns, and thinking like a builder",
      "Variables, conditionals, and loops made visual",
      "Debugging habits and simple interactive puzzles",
      "First mini-project presented live with teacher feedback",
    ],
  },
  {
    slug: "python",
    title: "Python & Games",
    track: "coding-cs",
    level: "Grades 5–9",
    tag: "Code & Play",
    format: "Live coding labs, video lessons, PDF guides, and game assignments",
    summary:
      "Write clean Python code by building quizzes, interactive stories, visual games, and practical mini-tools.",
    topics: [
      "Lists, dictionaries, loops, and reusable functions",
      "Game loops, scores, and interactive logic",
      "Files, text tools, and clean debugging",
      "Final Python game reviewed by your teacher",
    ],
  },
  {
    slug: "machine-learning",
    title: "AI & ML Concepts",
    track: "coding-cs",
    level: "Grades 9–12",
    tag: "Intro ML Lab",
    format: "Teacher-led live labs, concept lessons, small datasets, and projects",
    summary:
      "Explore how machine learning models learn from examples through small datasets, clear experiments, and responsible design.",
    topics: [
      "How data, features, and training loops work",
      "Hands-on classification and pattern experiments",
      "Testing accuracy, bias, and real-world limits",
      "Guided introductory ML project explained clearly",
    ],
  },
  {
    slug: "mathematics",
    title: "Mathematics",
    track: "school-core",
    level: "Grades K–12",
    tag: "School Core",
    format: "Live classes, visual examples, PDF notes, quizzes, and assignments",
    summary:
      "Build visual intuition and problem-solving speed from number sense and fractions through algebra and geometry.",
    topics: [
      "Number sense, mental math, and visual fractions",
      "Algebraic thinking, equations, and graphing",
      "Geometry, measurement, and word problems",
      "Regular checkpoints and teacher-reviewed work",
    ],
  },
  {
    slug: "science",
    title: "Science",
    track: "school-core",
    level: "Grades K–12",
    tag: "School Core",
    format: "Live classes, concept videos, PDF notes, and guided worksheets",
    summary:
      "Connect real-world experiments to physics, chemistry, and biology so concepts click naturally.",
    topics: [
      "Living systems, ecosystems, and human biology",
      "Matter, forces, electricity, and energy",
      "Observation skills and inquiry-based reasoning",
      "Concept checkpoints and structured reviews",
    ],
  },
  {
    slug: "english",
    title: "English",
    track: "school-core",
    level: "Grades K–12",
    tag: "School Core",
    format: "Live sessions, reading notes, quizzes, and writing feedback",
    summary:
      "Strengthen reading comprehension, grammar accuracy, and confident writing across school grades.",
    topics: [
      "Reading fluency and structured comprehension",
      "Grammar, sentence clarity, and vocabulary",
      "Persuasive essays, stories, and summaries",
      "Guided feedback on submitted writing",
    ],
  },
];

export function getCourseBySlug(slug) {
  return COURSES.find((c) => c.slug === slug) || null;
}

export function getCoursesByTrack(trackId) {
  return COURSES.filter((c) => c.track === trackId);
}
