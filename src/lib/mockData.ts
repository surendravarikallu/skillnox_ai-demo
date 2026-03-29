export interface Question {
  id: string;
  text: string;
  category: "Technical" | "Behavioral";
}

export const MOCK_QUESTIONS: Question[] = [
  {
    id: "q1",
    text: "Explain closures in JavaScript and provide a practical use case.",
    category: "Technical",
  },
  {
    id: "q2",
    text: "Describe a challenging project you built. What were the technical hurdles and how did you overcome them?",
    category: "Behavioral",
  },
  {
    id: "q3",
    text: "How do you handle conflict in a team environment?",
    category: "Behavioral",
  },
];
