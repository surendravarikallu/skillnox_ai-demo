import type { Interview, InterviewQuestion } from "@shared/schema";

// Everything here is invented for the demo: the student, the companies, the jobs and the scores.

export const DAY = 86_400_000;
export const daysAgo = (n: number) => new Date(Date.now() - n * DAY).toISOString();

export interface BankQuestion { topic: string; question: string; keywords: string[]; hint: string; sample: string }

const q = (topic: string, question: string, keywords: string[], hint: string, sample: string): BankQuestion => ({ topic, question, keywords, hint, sample });

const technical = [
  q("Project Architecture", "Let's start with a project you know well. What does it do, and how is it put together?", ["frontend", "backend", "api", "database", "server", "react", "users", "data"],
    "Name the main parts and explain how data moves between them.", "I built a library app. The React frontend calls a Node API, and the API reads and writes a PostgreSQL database. Users can search for books and reserve them."),
  q("Database Indexing", "A search page became slow after the table grew to a million rows. How would you find the cause and fix it?", ["index", "explain", "query", "scan", "column", "cache", "pagination"],
    "Mention how you would inspect the query plan before you add an index.", "I would run explain on the query and look for a full table scan. Then I would add an index on the column we filter by, and use pagination so the page returns fewer rows."),
  q("Data Structures", "When would you choose a hash map, and when would a sorted structure be the better choice?", ["lookup", "constant", "order", "range", "tree", "key", "collision", "log"],
    "Compare lookup time with the need for order or ranges.", "A hash map gives constant time lookup by key, so I use it for counting and caching. A sorted tree is better when I need order or a range query, and its operations take log n time."),
  q("Concurrency", "Two people book the last seat at the same moment. How do you make sure that only one of them gets it?", ["transaction", "lock", "unique", "constraint", "atomic", "race", "retry"],
    "Think about what the database can guarantee, even when two requests arrive together.", "That is a race condition. I would do the booking in a transaction and add a unique constraint on the seat, so the second insert fails and that user sees a clear message."),
  q("Testing and Quality", "How do you check that a change is safe before it reaches users?", ["test", "review", "unit", "integration", "staging", "monitor", "rollback", "deploy"],
    "Cover what happens before the release and what happens after it.", "I write unit tests for the logic and an integration test for the main flow. Then a review, a deploy to staging, and after release I monitor errors and keep a rollback ready."),
];
const people = [
  q("Introduction", "Tell me about yourself and the kind of work you want to do.", ["student", "project", "learn", "team", "developer", "interest", "build"],
    "Keep it short: your background, one strength, and your goal.", "I am a final year student who likes to build web apps. I led a small team project last year, and I want to work as a backend developer and learn from an experienced team."),
  q("Teamwork", "Tell me about a disagreement in a team. What did you do, and how did it end?", ["listened", "discussed", "decided", "result", "team", "agreed", "compared"],
    "Describe the situation, your action and the result.", "Two of us wanted different databases. I listened to both sides, we compared them with a small test, and the team agreed on one. As a result we finished the project on time."),
  q("Handling Pressure", "Describe a time when a deadline was at risk. How did you handle it?", ["priorit", "deadline", "plan", "asked", "help", "finished", "scope"],
    "Explain how you decided what mattered most.", "A week before the deadline two features were not ready. I made a plan, prioritised the login feature, asked for help early and we reduced the scope of the other one. We finished on time."),
  q("Learning", "What is something difficult you learned recently, and how did you learn it?", ["practice", "course", "docs", "built", "mistake", "learned", "example"],
    "Say how you practised it, not only what you read.", "I learned Docker. I read the docs, followed an example and then built a container for my own project. My first mistake was a huge image, so I learned to use smaller base images."),
  q("Motivation", "Why this role, and what would you want to achieve in your first six months?", ["learn", "contribute", "team", "product", "role", "goal", "months"],
    "Connect your skills to what the role needs.", "This role works on a product that people use every day. In the first months I want to learn the codebase, contribute small fixes, and then own one feature with the team."),
];
export const questionsFor = (types: string[]) =>
  types.some((t) => ["hr", "behavioral", "communication", "gd"].includes(t)) ? people : technical;

const past = (id: string, ago: number, types: string[], company: string | null, scores: [number, number, number, number], extra: Partial<Interview> = {}): Interview => ({
  id, userId: "demo-user", type: types[0], types, difficulty: "medium", status: "completed", company, simulationMode: "combined", questions: null,
  technicalScore: scores[0], communicationScore: scores[1], emotionScore: scores[2], voiceScore: scores[3], integrityScore: 100,
  overallScore: Math.round(scores.reduce((a, b) => a + b, 0) / 4), skillGraph: null, evidenceQuotes: null,
  feedback: "Clear explanations with a good structure. Answers were strongest when you described your own project, and weaker when a question asked for trade-offs.",
  improvements: ["Say why you chose an approach, and name one alternative.", "Add a number to each result, such as time saved or users served."],
  duration: 880, startedAt: daysAgo(ago), completedAt: daysAgo(ago), shareToken: null, isShared: false, createdAt: daysAgo(ago), ...extra,
});

export const pastInterviews = (): Interview[] => [
  past("sample-3", 3, ["technical"], null, [78, 74, 80, 76], { shareToken: "demo-report", isShared: true }),
  past("sample-2", 9, ["hr"], null, [70, 77, 75, 72]),
  past("sample-1", 16, ["company"], "Infosys", [64, 69, 71, 68]),
];

export const pastQuestions = (i: Interview): InterviewQuestion[] =>
  questionsFor(i.types).map((b, n) => ({
    id: `${i.id}-q${n}`, interviewId: i.id, question: b.question, round: b.topic, expectedAnswer: b.hint, userAnswer: b.sample,
    score: Math.round((i.technicalScore ?? 70) + [6, -8, 3, -5, 4][n]), feedback: `A relevant answer. ${b.hint}`, orderIndex: n,
  }));

export const SKILLS = ["JavaScript", "TypeScript", "React", "Node.js", "Express", "PostgreSQL", "Python", "Git", "REST API", "HTML", "CSS", "SQL"];
export const KNOWN_SKILLS = [...SKILLS, "Java", "C++", "Docker", "Kubernetes", "AWS", "Redis", "GraphQL", "MongoDB", "Linux", "Kafka", "Testing", "CI/CD", "System Design", "Machine Learning", "Go", "Spring Boot", "Tableau", "Excel", "Figma"];

const section = (score: number, max: number, feedback: string, extra = {}) => ({ score, max, status: score / max >= 0.8 ? "pass" : score / max >= 0.45 ? "warning" : "critical", feedback, ...extra });
export const RESUME_TEXT = `DEMO STUDENT
demo.student@example.com

SUMMARY
Final-year computer science student who builds web applications.

SKILLS
${SKILLS.join(", ")}

EXPERIENCE
Web Development Intern, Sample Software Studio
- Built a booking page used by 300 visitors a week
- Worked on bug fixes

PROJECTS
Library Reservation App: React, Node.js, PostgreSQL
- Cut search time from 1.8 s to 0.3 s by adding an index
- Added automated tests for the reservation flow

EDUCATION
B.Tech, Computer Science, Sample Institute of Technology`;
export const resumeRecord = (fileName = "demo-student-resume.pdf") => ({
  id: "demo-resume", userId: "demo-user", fileName, fileUrl: "/demo/sample-cv.pdf", skills: SKILLS, overallScore: 76, createdAt: daysAgo(12),
  experience: [{ title: "Web Development Intern", company: "Sample Software Studio" }, { title: "Library Reservation App", company: "Student project" }],
  education: [{ degree: "B.Tech, Computer Science", institution: "Sample Institute of Technology" }],
  parsedData: {
    raw: RESUME_TEXT,
    suggestions: ["Add a result to \"Worked on bug fixes\", such as how many bugs or how much faster.", "Mention where your projects are deployed.", "Add Docker if you have used it. Many entry roles ask for it."],
    atsEvaluation: {
      ats_score: 76,
      sections: {
        contact_info: section(9, 10, "Name and email are easy to find.", { improvements: ["Add a link to your code."] }),
        summary: section(7, 10, "Short and clear.", { improvements: ["Name the role you want."] }),
        experience: section(14, 20, "Relevant, but one line has no result."),
        projects: section(17, 20, "Shows a measured improvement."),
        skills: section(12, 15, "Good match for web roles.", { missing_keywords: ["Docker", "AWS"] }),
        education: section(9, 10, "Complete."),
        formatting: section(5, 10, "A few lines are longer than two rows.", { issues: ["Keep each bullet under two rows."] }),
        readability: section(4, 5, "Plain words and short sentences."),
      },
      bullet_point_analysis: { total_bullets: 4, with_metrics: 2, with_action_verbs: 3, weak_bullets: ["Worked on bug fixes"] },
      keyword_density: { missing: ["Docker", "AWS", "CI/CD"] },
    },
    hiringAgentEvaluation: {
      scores: {
        open_source: { score: 12, max: 35, evidence: "No public contributions are listed" }, self_projects: { score: 24, max: 30, evidence: "Cut search time from 1.8 s to 0.3 s by adding an index" },
        production: { score: 14, max: 25, evidence: "Built a booking page used by 300 visitors a week" }, technical_skills: { score: 8, max: 10, evidence: "React, Node.js, PostgreSQL" },
      },
      bonus_points: { total: 5, breakdown: "Automated tests in a student project" }, deductions: { total: 0, reasons: "None" },
    },
  },
});

export interface DemoJob {
  id: string; company: string; title: string; location: string; ats: string; band: "fresher_entry" | "intern" | "mid" | "senior"; years: number; remote: boolean;
  archetype: string; department: string; must: string[]; nice: string[]; postedDaysAgo: number; about: string;
}
const job = (id: string, company: string, title: string, location: string, ats: string, band: DemoJob["band"], years: number, remote: boolean, archetype: string, must: string[], nice: string[], postedDaysAgo: number, about: string): DemoJob =>
  ({ id, company, title, location, ats, band, years, remote, archetype, department: "Engineering", must, nice, postedDaysAgo, about });
export const JOBS: DemoJob[] = [
  job("job-1", "Sample Cloud Co", "Associate Software Engineer", "Hyderabad", "greenhouse", "fresher_entry", 0, false, "Full Stack", ["JavaScript", "React", "Node.js", "SQL"], ["Docker", "AWS"], 1, "Build pages and services for a customer dashboard with a team of six."),
  job("job-2", "Example Robotics", "Backend Engineer, New Grad", "Bengaluru", "lever", "fresher_entry", 1, true, "Backend", ["Python", "PostgreSQL", "REST API", "Linux"], ["Redis", "Kafka"], 2, "Build the services that plan work for warehouse robots."),
  job("job-3", "Demo Learning", "Frontend Developer", "Remote, India", "ashby", "fresher_entry", 1, true, "Frontend", ["TypeScript", "React", "CSS"], ["Figma", "Testing"], 3, "Improve the lesson player that students use every day."),
  job("job-4", "Placeholder Analytics", "Data Analyst", "Pune", "greenhouse", "fresher_entry", 0, false, "Data", ["SQL", "Python", "Excel"], ["Tableau"], 5, "Turn sales data into weekly reports and answer questions from the business."),
  job("job-5", "Sample Cloud Co", "Platform Engineer", "Hyderabad", "greenhouse", "mid", 3, false, "DevOps", ["Kubernetes", "AWS", "Linux", "CI/CD"], ["Go"], 4, "Run the platform that other teams deploy to."),
  job("job-6", "Example Robotics", "Software Engineering Intern", "Bengaluru", "lever", "intern", 0, false, "Backend", ["Python", "Git"], ["Docker", "SQL"], 6, "A six-month internship on test tools for robots."),
  job("job-7", "Demo Learning", "Web Development Intern", "Remote, India", "ashby", "intern", 0, true, "Frontend", ["JavaScript", "HTML", "CSS"], ["React"], 8, "Build small features for the lesson player with a mentor."),
  job("job-8", "Placeholder Analytics", "Senior Data Engineer", "Pune", "greenhouse", "senior", 6, false, "Data", ["Python", "Kafka", "AWS", "System Design"], ["Kubernetes"], 9, "Lead the design of the data pipeline."),
  job("job-9", "Acme Sample Bank", "Graduate Engineer Trainee", "Chennai", "workday", "fresher_entry", 0, false, "Full Stack", ["Java", "SQL", "Git"], ["Spring Boot", "Testing"], 2, "A one-year programme with training in three teams."),
];
