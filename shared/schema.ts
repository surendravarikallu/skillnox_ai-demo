/** The record fields that the student screens read. Dates arrive as text. */
type When = string | null;

export interface User {
  id: string; email: string | null; rollNumber: string | null; firstName: string | null; lastName: string | null;
  profileImageUrl: string | null; role: string; year: number | null; department: string | null; college: string | null;
  slotDate: string | null; slotStartTime: string | null; slotEndTime: string | null; slotStatus: string | null; createdAt: When;
}

export interface Interview {
  id: string; userId: string; type: string; types: string[]; difficulty: string; status: string; company: string | null;
  simulationMode: string | null; questions: any[] | null; technicalScore: number | null; communicationScore: number | null;
  emotionScore: number | null; voiceScore: number | null; integrityScore: number | null; overallScore: number | null;
  skillGraph: any; evidenceQuotes: any; feedback: string | null; improvements: string[] | null; duration: number | null;
  startedAt: When; completedAt: When; shareToken: string | null; isShared: boolean; createdAt: When;
}

export interface InterviewQuestion {
  id: string; interviewId: string; question: string; round: string | null; expectedAnswer: string | null;
  userAnswer: string | null; score: number | null; feedback: string | null; orderIndex: number;
}

export interface Resume {
  id: string; userId: string; fileName: string; fileUrl: string | null; parsedData: unknown; skills: string[] | null;
  experience: unknown; education: unknown; overallScore: number | null; createdAt: When;
}

export interface JobDescription {
  id: string; title: string; company: string | null; description: string; matchScore: number | null; skillGaps: string[] | null; createdAt: When;
}

export interface CareerApplication {
  id: string; scannedJobId: string | null; jobTitle: string; company: string; sourceUrl: string | null; jdText: string; archetype: string | null;
  careerOpsScore: number | null; decision: string; decisionBand: string | null; confidenceTier: string | null; legitimacyTier: string | null;
  baselineMatchScore: number | null; tailoredMatchScore: number | null; tailoredCareerOpsScore: number | null;
  keywordCoverageBefore: number | null; keywordCoverageAfter: number | null; matchedKeywords: string[] | null; missingKeywords: string[] | null;
  evaluationMarkdown: string | null; evaluationReport: unknown; tailoredPdfPath: string | null; tailoredPlainText: string | null;
  factGateResult: unknown; status: string; notes: string | null; createdAt: When; updatedAt: When;
}

export interface PersonalityAssessment {
  id: string; introvertExtrovert: number | null; thinkerFeeler: number | null; logicalCreative: number | null; plannerSpontaneous: number | null;
  dominantTraits: string[] | null; summary: string | null; createdAt: When; updatedAt: When;
}

export interface PlacementProbability {
  id: string; probability30Days: number | null; probability60Days: number | null; probability90Days: number | null;
  confidence: number | null; factors: unknown; recommendations: string[] | null; updatedAt: When;
}
