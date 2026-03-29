import { useState } from "react";
import { Layout } from "./components/Layout";
import { LandingPage } from "./pages/LandingPage";
import { InterviewPage } from "./pages/InterviewPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { generateFeedback, type Feedback } from "./lib/mockAI";

type View = "landing" | "interview" | "feedback";

function App() {
  const [view, setView] = useState<View>("landing");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const handleStart = () => {
    setView("interview");
  };

  const handleFinish = (answers: string[]) => {
    const results = generateFeedback(answers);
    setFeedback(results);
    setView("feedback");
  };

  const handleRestart = () => {
    setFeedback(null);
    setView("landing");
  };

  return (
    <Layout>
      {view === "landing" && <LandingPage onStart={handleStart} />}
      {view === "interview" && <InterviewPage onFinish={handleFinish} />}
      {view === "feedback" && feedback && (
        <FeedbackPage feedback={feedback} onRestart={handleRestart} />
      )}
    </Layout>
  );
}

export default App;
