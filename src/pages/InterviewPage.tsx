import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MOCK_QUESTIONS } from "../lib/mockData";
import { ArrowRight, User, Brain, SkipForward, Clock } from "lucide-react";

interface InterviewPageProps {
  onFinish: (answers: string[]) => void;
}

export const InterviewPage: React.FC<InterviewPageProps> = ({ onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(new Array(MOCK_QUESTIONS.length).fill(""));
  const [currentAnswer, setCurrentAnswer] = useState("");

  const currentQuestion = MOCK_QUESTIONS[currentIndex];
  const progress = ((currentIndex + 1) / MOCK_QUESTIONS.length) * 100;

  const handleNext = () => {
    const updatedAnswers = [...answers];
    updatedAnswers[currentIndex] = currentAnswer;
    setAnswers(updatedAnswers);

    if (currentIndex < MOCK_QUESTIONS.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCurrentAnswer(answers[currentIndex + 1] || "");
    } else {
      onFinish(updatedAnswers);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Mock Interview Session</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
             <div className="flex items-center gap-1 font-medium bg-secondary px-2 py-0.5 rounded text-secondary-foreground">
               <Clock className="w-4 h-4" />
               Real-time simulation
             </div>
             <span>Question {currentIndex + 1} of {MOCK_QUESTIONS.length}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded-full uppercase tracking-wider">
             {currentQuestion.category} Round
           </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
           initial={{ width: 0 }}
           animate={{ width: `${progress}%` }}
           className="h-full bg-primary"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="p-8 bg-card border border-border rounded-2xl shadow-sm relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Brain className="w-24 h-24" />
               </div>
               <div className="space-y-4">
                  <div className="flex items-center gap-2 text-primary">
                    <Brain className="w-5 h-5" />
                    <span className="text-sm font-semibold uppercase tracking-wider">Interviewer</span>
                  </div>
                  <h2 className="text-2xl font-semibold leading-relaxed">
                    {currentQuestion.text}
                  </h2>
               </div>
            </div>

            {/* Answer Input Area */}
            <div className="space-y-4">
               <div className="flex items-center gap-2 text-muted-foreground ml-1">
                 <User className="w-4 h-4" />
                 <span className="text-sm font-medium uppercase tracking-wider">Your Answer</span>
               </div>
               <div className="relative group">
                  <textarea
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    placeholder="Type your detailed answer here... (Minimum 2-3 sentences recommended for better simulation scoring)"
                    className="w-full h-48 p-6 bg-background border-2 border-border rounded-2xl focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none resize-none text-lg leading-relaxed placeholder:text-muted-foreground/50"
                  />
                  <div className="absolute bottom-4 right-4 text-xs font-medium text-muted-foreground bg-muted p-1 px-2 rounded-lg">
                    {currentAnswer.length} characters
                  </div>
               </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4">
               <button
                 onClick={() => {
                   if (currentIndex > 0) {
                     setCurrentIndex(currentIndex - 1);
                     setCurrentAnswer(answers[currentIndex - 1]);
                   }
                 }}
                 disabled={currentIndex === 0}
                 className="px-6 py-3 text-sm font-semibold text-muted-foreground hover:text-foreground disabled:opacity-0 transition-all flex items-center gap-2"
               >
                 Previous Question
               </button>
               <button
                 onClick={handleNext}
                 className="px-8 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center gap-2 group"
               >
                  {currentIndex === MOCK_QUESTIONS.length - 1 ? "Finish Interview" : "Next Question"}
                  {currentIndex === MOCK_QUESTIONS.length - 1 ? <SkipForward className="w-4 h-4" /> : <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
               </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* AI Simulation Hint */}
      <div className="p-4 bg-muted/50 rounded-xl border border-border text-center">
         <p className="text-xs font-medium text-muted-foreground flex items-center justify-center gap-2">
           <Brain className="w-3 h-3" />
           The simulation quality increases with the depth of your answers.
         </p>
      </div>
    </div>
  );
};
