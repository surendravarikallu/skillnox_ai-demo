export interface Feedback {
  overallScore: number;
  communicationScore: number;
  technicalScore: number;
  strengths: string[];
  improvements: string[];
}

export function generateFeedback(answers: string[]): Feedback {
  const totalLength = answers.reduce((acc, curr) => acc + curr.length, 0);
  const avgLength = totalLength / answers.length;

  // Simple heuristic: longer answers get better scores, up to a point
  let technicalScore = Math.min(Math.floor((avgLength / 100) * 10), 10);
  let communicationScore = Math.min(Math.floor((avgLength / 120) * 10), 10);

  // Add some randomness for realism
  technicalScore = Math.max(4, Math.min(10, technicalScore + (Math.random() > 0.5 ? 1 : -1)));
  communicationScore = Math.max(4, Math.min(10, communicationScore + (Math.random() > 0.5 ? 1 : -1)));

  const overallScore = Math.round((technicalScore + communicationScore) / 2);

  const strengths = [];
  const improvements = [];

  if (communicationScore > 7) {
    strengths.push("Clear and concise communication style.");
  } else {
    improvements.push("Practice articulating complex ideas more fluently.");
  }

  if (technicalScore > 7) {
    strengths.push("Demonstrated strong theoretical understanding.");
  } else {
    improvements.push("Deepen your knowledge of platform-specific internals.");
  }

  if (avgLength > 200) {
    strengths.push("Provided detailed and relevant examples.");
  } else {
    improvements.push("Elaborate more on your past experiences and projects.");
  }

  return {
    overallScore,
    communicationScore,
    technicalScore,
    strengths,
    improvements,
  };
}
