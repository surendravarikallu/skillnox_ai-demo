import type { CareerApplication, Interview, InterviewQuestion } from "@shared/schema";
import { addDays, careerStatusForStage, isApplicationStage, stageUpdateError, todayInIndia, type ApplicationStage, type TrackedApplication } from "@shared/applicationTracking";
import { DAY, JOBS, KNOWN_SKILLS, RESUME_TEXT, SKILLS, daysAgo, pastInterviews, pastQuestions, questionsFor, resumeRecord, type DemoJob } from "./data";

/**
 * Stands in for the server and the AI interviewer. Requests to /api/ and the interview
 * connection are answered in the visitor's own browser, and progress is kept in
 * localStorage. Scores come from simple rules (keywords and length), not from an AI model.
 */

const KEY = "skillnox-ai-demo-v3";
interface State {
  signedIn: boolean; firstName: string; lastName: string | null;
  interviews: Interview[]; questions: Record<string, InterviewQuestion[]>;
  resumeName?: string; jds: any[]; tracked: TrackedApplication[]; applications: CareerApplication[]; pipelines: Record<string, { started: number; appId: string }>;
}
const track = (job: Pick<TrackedApplication, "scannedJobId" | "careerApplicationId" | "jobTitle" | "company" | "applyUrl">, steps: Array<[ApplicationStage, string, string?]>): TrackedApplication => ({
  id: crypto.randomUUID(), jobRef: `DEMO-${job.scannedJobId ?? crypto.randomUUID().slice(0, 6)}`.toUpperCase(), ...job, currentStage: steps[steps.length - 1][0], appliedOn: steps[0][1],
  events: steps.map(([stage, eventDate, note]) => ({ id: crypto.randomUUID(), stage, eventDate, note: note ?? null })),
});
function sampleTracked() {
  const day = (n: number) => addDays(todayInIndia(), n);
  const from = (id: string) => {
    const j = JOBS.find((x) => x.id === id)!;
    return { scannedJobId: j.id, careerApplicationId: null, jobTitle: j.title, company: j.company, applyUrl: `https://example.com/jobs/${j.id}` };
  };
  return [
    track(from("job-3"), [["applied", day(-12)], ["oa_received", day(-9)], ["oa_completed", day(-8)], ["interview_scheduled", day(3), "Technical round, 10:30 am"]]),
    track(from("job-4"), [["applied", day(-20)], ["rejected", day(-11)]]),
  ];
}
const fresh = (): State => {
  const interviews = pastInterviews();
  return {
    signedIn: false, firstName: "Demo", lastName: "Student", interviews, questions: Object.fromEntries(interviews.map((i) => [i.id, pastQuestions(i)])),
    jds: [], tracked: sampleTracked(), applications: [], pipelines: {},
  };
};
const state: State = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved?.interviews) return saved;
  } catch {}
  return fresh();
})();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
};
export function resetDemo() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem("skillnox_prefill_interview");
}

class Refused extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}
const now = () => new Date().toISOString();
const newId = () => crypto.randomUUID();
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
const average = (values: number[]) => (values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0);

const user = () => ({
  id: "demo-user", email: "demo@example.com", rollNumber: "DEMO-001", firstName: state.firstName, lastName: state.lastName, profileImageUrl: null, role: "student",
  year: 4, department: "Computer Science", college: "Sample Institute of Technology", slotDate: null, slotStartTime: null, slotEndTime: null, slotStatus: null, createdAt: daysAgo(40),
});

// ---------- Interviews ----------
const interviewOf = (id: string) => {
  const found = state.interviews.find((i) => i.id === id);
  if (!found) throw new Refused(404, "Interview not found");
  return found;
};
const bankOf = (i: Interview) => questionsFor(i.types);

function createInterview(body: any): Interview {
  const types: string[] = body.types?.length ? body.types : ["technical"];
  const interview: Interview = {
    id: newId(), userId: "demo-user", type: types[0], types, difficulty: body.difficulty ?? "medium", status: "pending", company: body.company || null, simulationMode: "combined",
    questions: null, technicalScore: null, communicationScore: null, emotionScore: null, voiceScore: null, integrityScore: 100, overallScore: null,
    skillGraph: { _sessionConfig: { mode: "dynamic_two_way", targetTurns: questionsFor(types).length }, _jobContext: { targetRole: body.targetRole ?? "" } },
    evidenceQuotes: null, feedback: null, improvements: null, duration: null, startedAt: null, completedAt: null, shareToken: null, isShared: false, createdAt: now(),
  };
  state.interviews.unshift(interview);
  state.questions[interview.id] = questionsFor(types).map((b, n) => ({
    id: `${interview.id}-q${n}`, interviewId: interview.id, question: b.question, round: b.topic, expectedAnswer: b.hint, userAnswer: null, score: null, feedback: null, orderIndex: n,
  }));
  save();
  return interview;
}

function grade(answer: string, keywords: string[]) {
  const text = answer.toLowerCase();
  const found = keywords.filter((k) => text.includes(k));
  const words = text.split(/\s+/).filter(Boolean).length;
  const score = Math.min(96, Math.round(Math.min(1, words / 40) * 45 + Math.min(1, found.length / 4) * 51));
  return { score, found, words };
}

/** Saves one answer and returns what the interviewer says next. */
function takeTurn(id: string, answer: string) {
  const interview = interviewOf(id);
  const rows = state.questions[id];
  const index = rows.findIndex((r) => !r.userAnswer);
  if (index < 0) return { spokenQuestion: "Thank you. You have answered every question.", decision: "CONCLUSION", isComplete: true };
  const bank = bankOf(interview);
  const { score, found, words } = grade(answer, bank[index].keywords);
  rows[index] = {
    ...rows[index], userAnswer: answer, score,
    feedback: found.length ? `You covered: ${found.join(", ")}. ${bank[index].hint}` : `The answer missed the main ideas. ${bank[index].hint}`,
  };
  const next = rows[index + 1];
  const reaction = words < 12 ? "That was brief, so try to add an example next time." : found.length >= 3 ? "Good, that covers the main points." : "I see. A little more detail would make that stronger.";
  if (next) next.question = `${reaction} ${bank[index + 1].question}`;
  save();
  return next
    ? { spokenQuestion: next.question, decision: words < 12 ? "HINT" : found.length >= 3 ? "ADVANCE" : "PROBE", nextTopic: bank[index + 1].topic, isComplete: false, score }
    : { spokenQuestion: "Thank you. That was the last question, and your report is ready.", decision: "CONCLUSION", nextTopic: bank[index].topic, isComplete: true, score };
}

function complete(id: string) {
  const i = interviewOf(id);
  if (i.status === "completed") return i;
  const rows = state.questions[id];
  const answered = rows.filter((r) => r.userAnswer);
  const lengths = answered.map((r) => Math.min(100, (r.userAnswer!.split(/\s+/).length / 45) * 100));
  i.technicalScore = percent(rows.reduce((sum, r) => sum + (r.score ?? 0), 0), rows.length * 100);
  i.communicationScore = Math.round((average(lengths) * answered.length) / rows.length);
  i.overallScore = Math.round(i.technicalScore * 0.6 + i.communicationScore * 0.4);
  i.status = "completed";
  i.completedAt = now();
  i.duration = i.startedAt ? Math.round((Date.now() - new Date(i.startedAt).getTime()) / 1000) : 0;
  i.feedback = answered.length
    ? `You answered ${answered.length} of ${rows.length} questions. This demo scores answers by the main ideas they mention and by their length. The real platform uses an AI model.`
    : "No answers were recorded, so there is nothing to score yet.";
  i.improvements = rows.filter((r) => (r.score ?? 0) < 70).slice(0, 3).map((r) => r.expectedAnswer!);
  save();
  return i;
}

// ---------- Career tools ----------
const has = (text: string, skill: string) => new RegExp(`(^|[^a-z0-9+#])${skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9+#])`).test(text);
const isMine = (skill: string) => SKILLS.includes(skill);
const skillsIn = (text: string) => KNOWN_SKILLS.filter((s) => has(text.toLowerCase(), s));

function preMatch(must: string[], nice: string[], years: number) {
  const matchedMustHaves = must.filter(isMine);
  const matchedNiceToHaves = nice.filter(isMine);
  return {
    preMatchScore: Math.round(percent(matchedMustHaves.length, must.length) * 0.85 + percent(matchedNiceToHaves.length, nice.length) * 0.15) - (years > 2 ? 15 : 0),
    matchedMustHaves, missingMustHaves: must.filter((s) => !isMine(s)), matchedNiceToHaves, mustHaveTotal: must.length, niceToHaveTotal: nice.length,
    yoeEligibility: years > 4 ? "senior_mismatch" : years > 2 ? "stretch" : "eligible", yearsLabel: years ? `${years}+ years` : "0–1 years", isHydrated: true,
  };
}
const jobUrl = (j: DemoJob) => `https://example.com/jobs/${j.id}`;
const jobText = (j: DemoJob) => `${j.title} at ${j.company}\n\n${j.about}\n\nYou need: ${j.must.join(", ")}.\nGood to have: ${j.nice.join(", ")}.\nExperience: ${j.years ? `${j.years}+ years` : "new graduates are welcome"}.\n\nThis is a sample job written for the demo.`;
const applicationFor = (jobId: string) => {
  const a = state.applications.find((x) => x.sourceUrl === `https://example.com/jobs/${jobId}`);
  return a ? { applicationId: a.id, careerOpsScore: a.careerOpsScore, baselineMatchScore: a.baselineMatchScore, tailoredMatchScore: a.tailoredMatchScore, decision: a.decision, decisionBand: a.decisionBand, status: a.status, hasTailoredPdf: !!a.tailoredPdfPath } : null;
};
const jobItem = (j: DemoJob) => ({
  id: j.id, canonicalUrl: jobUrl(j), sourceUrl: jobUrl(j), ats: j.ats, company: j.company, title: j.title, location: j.location, department: j.department, isRemote: j.remote, archetype: j.archetype,
  experienceBand: j.band, minYearsRequired: j.years, yearsDisplay: j.years ? `${j.years}+ yrs` : "0-1 yrs", mustHaveSkills: j.must, niceToHaveSkills: j.nice,
  postedAt: daysAgo(j.postedDaysAgo), lastScannedAt: new Date(Date.now() - DAY / 8).toISOString(), isPinned: false, clarityScore: 80, softVerbHeavy: false,
  preMatch: preMatch(j.must, j.nice, j.years), studentApplication: applicationFor(j.id),
});
const roleClarity = {
  counts: { present: 3, partial: 1, missing: 1 }, askBeforeYouCommit: true, softVerbs: { count: 1, heavy: false },
  points: [
    { id: "work", label: "Daily work", status: "present", evidence: ["The post describes the product and the team."] },
    { id: "skills", label: "Skills", status: "present", evidence: ["Required and optional skills are listed."] },
    { id: "experience", label: "Experience", status: "present", evidence: ["Years of experience are stated."] },
    { id: "team", label: "Team", status: "partial", evidence: ["The team is mentioned without its size."] },
    { id: "pay", label: "Pay", status: "missing", evidence: [] },
  ],
  questions: [{ id: "pay", status: "missing", question: "What is the salary range for this role?" }, { id: "team", status: "partial", question: "How large is the team, and who would guide me?" }],
};

function evaluate(input: { title: string; company: string; url: string | null; text: string; archetype?: string; scannedJobId?: string; tailor: boolean }): CareerApplication {
  const asked = skillsIn(input.text);
  const matched = asked.filter(isMine);
  const missing = asked.filter((s) => !isMine(s));
  const before = percent(matched.length, asked.length);
  const decision = before >= 70 ? "Apply" : before >= 45 ? "Consider" : asked.length ? "Skip" : "Research first";
  const app: CareerApplication = {
    id: newId(), jobTitle: input.title || "Untitled role", company: input.company || "Unknown company", sourceUrl: input.url, jdText: input.text, archetype: input.archetype ?? "Software Engineer",
    careerOpsScore: Math.round((1 + before / 25) * 10) / 10, decision, decisionBand: null, confidenceTier: "High", legitimacyTier: "Sample posting",
    baselineMatchScore: before, tailoredMatchScore: null, tailoredCareerOpsScore: null, keywordCoverageBefore: before, keywordCoverageAfter: null, matchedKeywords: matched, missingKeywords: missing,
    evaluationMarkdown: `## Fit\n\nYour resume shows ${matched.length} of the ${asked.length} skills in this job.\n\n## Strengths\n\n${matched.map((s) => `- ${s}`).join("\n") || "- None of the listed skills were found."}\n\n## Gaps\n\n${missing.map((s) => `- ${s}`).join("\n") || "- No gaps found."}\n`,
    evaluationReport: {
      verdictLabel: decision, roleClarity,
      targetedImprovements: missing.length ? missing.slice(0, 3).map((s) => `If you have used ${s}, add the project where you used it.`) : ["Put your closest project first."],
      draftAnswers: [
        { question: "Why are you interested in this role?", answer: `The work at ${input.company || "your company"} fits what I have built so far${matched.length ? `, especially with ${matched.slice(0, 2).join(" and ")}` : ""}.` },
        { question: "Describe a relevant project.", answer: "I built a library reservation app with React, Node.js and PostgreSQL. Adding an index cut search time from 1.8 s to 0.3 s." },
      ],
    },
    tailoredPdfPath: null, tailoredPlainText: null, factGateResult: null, scannedJobId: input.scannedJobId ?? null, status: "Evaluated", notes: null, createdAt: now(), updatedAt: now(),
  };
  if (input.tailor) tailor(app);
  return app;
}
function tailor(app: CareerApplication) {
  const before = app.baselineMatchScore ?? 0;
  app.tailoredMatchScore = Math.min(98, before + 6);
  app.tailoredCareerOpsScore = Math.min(5, Math.round(((app.careerOpsScore ?? 1) + 0.2) * 10) / 10);
  app.keywordCoverageAfter = Math.min(100, before + 6);
  app.tailoredPdfPath = "/demo/sample-cv.pdf";
  app.tailoredPlainText = RESUME_TEXT;
  app.status = app.status === "Evaluated" ? "CV Ready" : app.status;
  app.factGateResult = { passed: true, pdfCheck: { textReadable: true, fontsVerified: true }, titleCheck: { autoRestoredCount: 0 }, atsAudit: { score: 92, grade: "A", pass: true, issues: [] } };
  app.updatedAt = now();
}
function startPipeline(app: CareerApplication) {
  state.applications.unshift(app);
  const jobId = newId();
  state.pipelines[jobId] = { started: Date.now(), appId: app.id };
  save();
  return { jobId, stage: "evaluating", pct: 20, message: "Comparing the job with your resume..." };
}
const applicationOf = (id: string) => {
  const a = state.applications.find((x) => x.id === id);
  if (!a) throw new Refused(404, "Evaluation not found");
  return a;
};
const boards = () =>
  [...new Map(JOBS.map((j) => [j.company, j])).values()].map((j) => ({ ats: j.ats, board: j.company.toLowerCase().replace(/\W+/g, "-"), name: j.company, careers_url: "https://example.com/careers", region: "India" }));

function sampleSkillGaps() {
  const entry = JOBS.filter((j) => j.years <= 1);
  const collect = (mine: boolean) => {
    const seen = new Map<string, DemoJob[]>();
    for (const j of entry) for (const s of [...j.must, ...j.nice]) if (isMine(s) === mine) seen.set(s, [...(seen.get(s) ?? []), j]);
    return [...seen].sort((a, b) => b[1].length - a[1].length);
  };
  const scores = state.applications.map((a) => a.careerOpsScore ?? 0);
  return {
    totalEvaluated: state.applications.length, averageScore: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0, highFitCount: scores.filter((s) => s >= 4).length,
    gaps: collect(false).map(([skill, jobs]) => ({ skill, count: jobs.length, weight: jobs.length, tier: jobs.some((j) => j.must.includes(skill)) ? "must-have" : "nice-to-have", companies: [...new Set(jobs.map((j) => j.company))], roles: jobs.map((j) => j.title) })),
    strengths: collect(true).map(([skill, jobs]) => ({ skill, count: jobs.length })),
  };
}

// ---------- Routes ----------
type Handler = (args: string[], body: any, query: URLSearchParams) => unknown;
const routes: Array<[string, RegExp, Handler, boolean]> = [];
const on = (method: string, path: string, handler: Handler, open = false) => routes.push([method, new RegExp(`^${path.replace(/:\w+/g, "([^/]+)")}$`), handler, open]);
const inDemo = (what: string) => () => {
  throw new Refused(400, `${what} is not part of this demo.`);
};

on("GET", "/api/auth/user", () => {
  if (!state.signedIn) throw new Refused(401, "Unauthorized");
  return user();
}, true);
on("POST", "/api/auth/login", (_a, body) => {
  if (String(body.identifier).trim().toLowerCase() !== "demo" || body.password !== "demo") throw new Refused(401, "This is a demo. Sign in with demo as the name and demo as the password.");
  state.signedIn = true;
  save();
  return { user: user() };
}, true);
on("POST", "/api/auth/logout", () => {
  state.signedIn = false;
  save();
  return { message: "Logged out" };
}, true);
on("PATCH", "/api/user/profile", (_a, body) => {
  state.firstName = body.firstName;
  state.lastName = body.lastName;
  save();
  return user();
});
on("PATCH", "/api/user/password", inDemo("Changing the password"));
on("GET", "/api/slots/my-slot", () => ({ slotDate: null, slotStartTime: null, slotEndTime: null, isSlotActive: true, isSlotPast: false, isSlotCompleted: false, inWaitingRoom: false, secondsUntilStart: 0, lockReason: null }));

on("GET", "/api/interviews", () => state.interviews);
on("POST", "/api/interviews", (_a, body) => createInterview(body));
on("GET", "/api/interviews/:id", ([id]) => interviewOf(id));
on("GET", "/api/interviews/:id/questions", ([id]) => {
  interviewOf(id);
  return state.questions[id];
});
on("POST", "/api/interviews/:id/start", ([id]) => {
  const i = interviewOf(id);
  if (i.status === "pending") Object.assign(i, { status: "in_progress", startedAt: now() });
  save();
  return i;
});
on("POST", "/api/interviews/:id/complete", ([id]) => complete(id));
on("POST", "/api/interviews/:id/share", ([id]) => {
  const i = interviewOf(id);
  i.isShared = !i.isShared;
  i.shareToken ??= newId();
  save();
  return { isShared: i.isShared, shareToken: i.shareToken, message: i.isShared ? "In this demo the link opens only in this browser." : "The report is private again." };
});
on("POST", "/api/agent/interview-turn", (_a, body) => takeTurn(body.interview_id, String(body.candidate_answer)));
/** The page asks for this only when no words were heard, so the demo offers its sample answer. */
on("POST", "/api/transcribe", () => {
  const open = state.interviews.find((i) => i.status === "in_progress");
  const index = open ? state.questions[open.id].findIndex((r) => !r.userAnswer) : -1;
  return { text: open && index >= 0 ? bankOf(open)[index].sample : "" };
});
on("POST", "/api/tts", inDemo("The studio voice"));
on("GET", "/api/public/interviews/:token", ([token]) => {
  const i = state.interviews.find((x) => x.shareToken === token && x.isShared);
  if (!i) throw new Refused(404, "Report not found or set to private");
  return { interview: i, candidate: { name: `${state.firstName} ${state.lastName ?? ""}`.trim(), college: user().college, department: user().department }, questions: state.questions[i.id] };
}, true);

on("GET", "/api/resume", () => resumeRecord(state.resumeName));
on("POST", "/api/resume/upload", async (_a, body) => {
  await new Promise((r) => setTimeout(r, 2500));
  const file = body instanceof FormData ? body.get("resume") : null;
  state.resumeName = `Sample analysis (${file instanceof File ? file.name : "your file"} was not read)`;
  save();
  return resumeRecord(state.resumeName);
});
on("GET", "/api/job-descriptions", () => state.jds);
on("POST", "/api/job-descriptions", (_a, body) => {
  const asked = skillsIn(body.description);
  if (!asked.length) throw new Refused(400, "No known skills were found in this text. Try a job that names languages or tools.");
  state.jds.unshift({ id: newId(), title: body.title, company: body.company || null, description: body.description, matchScore: percent(asked.filter(isMine).length, asked.length), skillGaps: asked.filter((s) => !isMine(s)), createdAt: now() });
  save();
  return state.jds[0];
});
on("GET", "/api/personality", () => ({
  id: "demo-personality", introvertExtrovert: 0.2, thinkerFeeler: -0.45, logicalCreative: -0.3, plannerSpontaneous: -0.55, dominantTraits: ["Analytical", "Organised", "Curious"],
  summary: "You explain problems step by step and plan before you build. You speak with confidence about your own projects. This is a sample profile.", createdAt: daysAgo(3), updatedAt: daysAgo(3),
}));
on("GET", "/api/placement-probability", () => {
  const done = state.interviews.filter((i) => i.status === "completed").slice(0, 5);
  const technical = average(done.map((i) => i.technicalScore ?? 0));
  const communication = average(done.map((i) => i.communicationScore ?? 0));
  const base = Math.round(technical * 0.45 + communication * 0.25 + 76 * 0.3);
  return {
    id: "demo-placement", probability30Days: Math.max(5, base - 24), probability60Days: Math.max(8, base - 10), probability90Days: Math.min(95, base + 3), confidence: 70,
    factors: { technical, communication, resume: 76, market: 68 }, recommendations: ["Practise one question about trade-offs every day.", "Add Docker or AWS to a project.", "Take one more HR interview this week."], updatedAt: now(),
  };
});

on("GET", "/api/career-ops/applications", () => state.applications);
on("GET", "/api/career-ops/engine-info", () => ({ version: "2.0.0", upstreamCommit: "sample data", upstreamDate: daysAgo(1), providerCount: 4, employerBoardCount: boards().length, boardFamilies: 4 }));
on("GET", "/api/career-ops/upskill", sampleSkillGaps);
on("GET", "/api/career-ops/scanned-jobs", (_a, _b, query) => {
  const is = (name: string, value: string) => [null, "", "all", value].includes(query.get(name));
  const text = (query.get("q") ?? "").toLowerCase();
  const others = JOBS.filter((j) => is("archetype", j.archetype) && is("company", j.company) && (!text || jobText(j).toLowerCase().includes(text)) &&
    (query.get("remoteOnly") !== "true" || j.remote) && (query.get("eligibleOnly") !== "true" || j.years <= 2) && (!query.get("freshDays") || j.postedDaysAgo <= Number(query.get("freshDays"))));
  const items = others.filter((j) => is("experienceBand", j.band)).map(jobItem)
    .sort((a, b) => (query.get("sort") === "recent" ? b.postedAt.localeCompare(a.postedAt) : b.preMatch.preMatchScore - a.preMatch.preMatchScore));
  const count = (band?: string) => JOBS.filter((j) => !band || j.band === band).length;
  const tally = (key: "company" | "archetype") => [...new Set(JOBS.map((j) => j[key]))].map((v) => ({ [key]: v, count: JOBS.filter((j) => j[key] === v).length }));
  return {
    items, total: items.length, page: 1, limit: 12, totalPages: 1, hasResume: true, studentSkillsCount: SKILLS.length,
    stats: {
      totalActive: JOBS.length, totalExpired: 0, totalArchived: 0, totalHydrated: JOBS.length, pinnedCount: 0, remoteCount: JOBS.filter((j) => j.remote).length, lastScannedAt: new Date(Date.now() - DAY / 8).toISOString(),
      byBand: { all: count(), fresher_entry: count("fresher_entry"), intern: count("intern"), mid: count("mid"), senior: count("senior") }, topCompanies: tally("company"), archetypes: tally("archetype"),
    },
  };
});
const jobOf = (id: string) => {
  const j = JOBS.find((x) => x.id === id);
  if (!j) throw new Refused(404, "Job not found");
  return j;
};
on("GET", "/api/career-ops/scanned-jobs/:id", ([id]) => ({ ...jobItem(jobOf(id)), cleanJdText: jobText(jobOf(id)), roleClarity }));
on("POST", "/api/career-ops/scanned-jobs/:id/match", ([id], body) => {
  const j = jobOf(id);
  const existing = state.applications.find((a) => a.sourceUrl === jobUrl(j));
  if (existing && !body.forceRefresh) return { jobId: newId(), stage: "completed", pct: 100, message: "Ready", cacheHit: true, applicationId: existing.id, application: existing };
  state.applications = state.applications.filter((a) => a !== existing);
  return startPipeline(evaluate({ title: j.title, company: j.company, url: jobUrl(j), text: jobText(j), archetype: j.archetype, scannedJobId: j.id, tailor: !!body.autoTailor }));
});
on("POST", "/api/career-ops/pipeline-start", (_a, body) => startPipeline(evaluate({ title: body.title, company: body.company, url: body.sourceUrl || null, text: String(body.description ?? ""), tailor: !!body.autoTailor })));
on("GET", "/api/career-ops/jobs/:id", ([id]) => {
  const p = state.pipelines[id];
  if (!p) throw new Refused(404, "Job not found");
  if (Date.now() - p.started < 4000) return { jobId: id, stage: "tailoring", pct: 70, message: "Writing the tailored CV..." };
  return { jobId: id, stage: "completed", pct: 100, message: "Ready", application: applicationOf(p.appId) };
});
on("POST", "/api/career-ops/applications/:id/tailor-cv", ([id]) => {
  tailor(applicationOf(id));
  save();
  return applicationOf(id);
});
on("POST", "/api/career-ops/applications/:id/cover-letter", ([id]) => {
  const a = applicationOf(id);
  a.evaluationReport = { ...(a.evaluationReport as object), coverLetterRelPath: "/demo/sample-cover-letter.pdf" };
  save();
  return a;
});
on("PATCH", "/api/career-ops/applications/:id/status", ([id], body) => {
  applicationOf(id).status = body.status;
  save();
  return applicationOf(id);
});
on("DELETE", "/api/career-ops/applications/:id", ([id]) => {
  state.applications = state.applications.filter((a) => a.id !== id);
  save();
  return { ok: true };
});
/** Keeps the status on the evaluation in step with the tracked application. */
const syncStatus = (t: TrackedApplication, removed = false) => {
  const a = state.applications.find((x) => x.id === t.careerApplicationId);
  if (a) a.status = removed ? (a.tailoredPdfPath ? "CV Ready" : "Evaluated") : careerStatusForStage(t.currentStage);
  save();
  return t;
};
const trackedOf = (id: string) => {
  const t = state.tracked.find((x) => x.id === id);
  if (!t) throw new Refused(404, "Application not found.");
  return t;
};
on("GET", "/api/job-applications", () => state.tracked);
on("POST", "/api/job-applications", (_a, body) => {
  const evaluation = body.careerApplicationId ? applicationOf(body.careerApplicationId) : state.applications.find((a) => body.scannedJobId && a.scannedJobId === body.scannedJobId);
  const job = body.scannedJobId ? jobOf(body.scannedJobId) : null;
  const url = evaluation?.sourceUrl ?? (job ? jobUrl(job) : body.url ?? null);
  const existing = state.tracked.find((t) => url && t.applyUrl === url);
  if (existing) {
    existing.careerApplicationId ??= evaluation?.id ?? null;
    return syncStatus(existing);
  }
  const added = track({
    scannedJobId: evaluation?.scannedJobId ?? job?.id ?? null, careerApplicationId: evaluation?.id ?? null,
    jobTitle: evaluation?.jobTitle ?? job?.title ?? body.title, company: evaluation?.company ?? job?.company ?? body.company, applyUrl: url,
  }, [["applied", todayInIndia()]]);
  state.tracked.unshift(added);
  return syncStatus(added);
});
on("POST", "/api/job-applications/:id/updates", ([id], body) => {
  const t = trackedOf(id);
  const problem = isApplicationStage(body.stage) ? stageUpdateError(t.events, body.stage, body.eventDate, todayInIndia()) : "Choose an update.";
  if (problem) throw new Refused(400, problem);
  t.events.push({ id: newId(), stage: body.stage, eventDate: body.eventDate, note: body.note ?? null });
  t.currentStage = body.stage;
  return syncStatus(t);
});
on("DELETE", "/api/job-applications/:id/updates/:event", ([id, event]) => {
  const t = trackedOf(id);
  if (t.events.length < 2 || t.events[t.events.length - 1].id !== event) throw new Refused(409, "Only the last update can be undone.");
  t.events.pop();
  t.currentStage = t.events[t.events.length - 1].stage;
  return syncStatus(t);
});
on("DELETE", "/api/job-applications/:id", ([id]) => {
  syncStatus(trackedOf(id), true);
  state.tracked = state.tracked.filter((t) => t.id !== id);
  save();
  return { ok: true };
});
on("GET", "/api/career-ops/boards", (_a, _b, query) => {
  const text = (query.get("q") ?? "").toLowerCase();
  const all = boards();
  const found = all.filter((b) => b.name.toLowerCase().includes(text) && [null, "all", b.ats].includes(query.get("ats")));
  return { totalMatched: found.length, totalBoards: all.length, families: [...new Set(all.map((b) => b.ats))].map((ats) => ({ ats, count: all.filter((b) => b.ats === ats).length })), boards: found };
});
on("POST", "/api/career-ops/boards/fetch-jobs", (_a, body) => ({
  jobs: JOBS.filter((j) => j.company === body.name).map((j) => ({ id: j.id, scannedJobId: j.id, title: j.title, url: jobUrl(j), company: j.company, location: j.location, department: j.department, description: jobText(j), yearsDisplay: j.years ? `${j.years}+ yrs` : "0-1 yrs", mustHaveSkills: j.must, fromCache: true, preMatch: preMatch(j.must, j.nice, j.years) })),
}));
on("POST", "/api/career-ops/fetch-url", () => {
  throw new Refused(400, "The demo cannot read links. Paste the job text instead.");
});
on("POST", "/api/career-ops/check-posting", () => ({ verdict: "sample", live: "active", isAggregator: false, employerUrl: null, board: null, evidence: "This is a sample posting, so there is no live page to check." }));

async function answer(method: string, url: URL, body: any): Promise<Response> {
  const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  try {
    for (const [m, path, handler, open] of routes) {
      const match = m === method && url.pathname.match(path);
      if (!match) continue;
      if (!open && !state.signedIn) throw new Refused(401, "Unauthorized");
      return json(await handler(match.slice(1).map(decodeURIComponent), body ?? {}, url.searchParams));
    }
    return json({ message: "This part is not in the demo." }, 404);
  } catch (error) {
    if (error instanceof Refused) return json({ message: error.message }, error.status);
    console.error(error);
    return json({ message: "Something went wrong in the demo." }, 500);
  }
}

/** Speaks the same messages as the real interview connection. */
class DemoInterviewSocket {
  readyState = 0;
  onopen: ((e: any) => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: ((e: { code: number }) => void) | null = null;
  onerror: ((e: any) => void) | null = null;
  private readonly id: string;

  constructor(url: string) {
    this.id = new URL(url).searchParams.get("interviewId") ?? "";
    setTimeout(() => {
      if (this.readyState !== 0) return;
      this.readyState = 1;
      this.onopen?.({});
      const rows = state.questions[this.id] ?? [];
      const done = rows.filter((r) => r.userAnswer);
      const next = rows.find((r) => !r.userAnswer);
      this.say({
        type: "SESSION_READY", integrityScore: 100, currentTopic: next?.round, totalQuestions: rows.length, answeredCount: done.length, isCompleted: !next,
        initialQuestion: next?.question, dialogueHistory: done.map((r) => ({ interviewer: r.question, candidate: r.userAnswer })),
      });
    }, 150);
  }
  private say(message: object) {
    if (this.readyState === 1) this.onmessage?.({ data: JSON.stringify(message) });
  }
  send(text: string) {
    const message = JSON.parse(text);
    if (message.type !== "CANDIDATE_UTTERANCE") return;
    this.say({ type: "AI_THINKING" });
    setTimeout(() => this.say({ type: "AI_RESPONSE", turnId: message.turnId, ...takeTurn(this.id, message.transcript) }), 1200);
  }
  close() {
    if (this.readyState === 3) return;
    this.readyState = 3;
    this.onclose?.({ code: 1000 });
  }
}

export function installDemoBackend() {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.origin);
    if (url.origin !== window.location.origin || !url.pathname.startsWith("/api/")) return realFetch(input, init);
    await new Promise((resolve) => setTimeout(resolve, 80));
    const body = typeof init?.body === "string" ? JSON.parse(init.body) : init?.body;
    return answer((init?.method ?? "GET").toUpperCase(), url, body);
  };
  window.WebSocket = new Proxy(window.WebSocket, {
    construct: (Real, args) => (String(args[0]).includes("/ws/interview") ? new DemoInterviewSocket(args[0]) : new Real(args[0], args[1])),
  });
}
