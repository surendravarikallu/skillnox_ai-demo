import React from "react";
import { motion } from "framer-motion";
import { type Feedback } from "../lib/mockAI";
import { TrendingUp, Award, MessageSquare, Zap, CheckCircle, AlertTriangle, ArrowRight, RotateCcw } from "lucide-react";

interface FeedbackPageProps {
  feedback: Feedback;
  onRestart: () => void;
}

export const FeedbackPage: React.FC<FeedbackPageProps> = ({ feedback, onRestart }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-12 py-8 animate-in slide-in-from-bottom duration-700">
      {/* Header Results Section */}
      <div className="text-center space-y-4">
         <motion.div
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="inline-flex items-center gap-2 bg-green-500/10 text-green-600 px-4 py-2 rounded-full text-sm font-bold border border-green-500/20"
         >
           <Award className="w-4 h-4" />
           Mock Interview Completed Successfully
         </motion.div>
         <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Your Mock AI feedback</h1>
         <p className="text-lg text-muted-foreground">Detailed performance analysis based on your responses.</p>
      </div>

      {/* Score Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Overall Score Card */}
        <div className="md:col-span-1 p-8 bg-card border border-border rounded-3xl shadow-sm text-center flex flex-col items-center justify-center space-y-4 relative overflow-hidden group hover:border-primary/30 transition-all">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
          <div className="w-24 h-24 rounded-full border-8 border-primary/10 flex items-center justify-center relative shadow-inner">
             <div className="absolute inset-0 rounded-full border-b-8 border-primary animate-spin duration-3000 opacity-20" />
             <span className="text-4xl font-black text-primary">{feedback.overallScore}/10</span>
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold">Overall Performance</h3>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Aggregate Rating</p>
          </div>
        </div>

        {/* Detailed Scores Card */}
        <div className="md:col-span-2 p-8 bg-card border border-border rounded-3xl shadow-sm space-y-8">
           <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-primary" />
              <h3 className="text-xl font-bold">Skill Breakdown</h3>
           </div>

           <div className="space-y-6">
             {/* Technical Competency */}
             <div className="space-y-2">
               <div className="flex items-center justify-between font-bold text-sm">
                 <div className="flex items-center gap-2">
                   <Zap className="w-4 h-4 text-orange-500" />
                   Technical Competency
                 </div>
                 <span>{feedback.technicalScore * 10}%</span>
               </div>
               <div className="w-full h-3 bg-muted rounded-full overflow-hidden shadow-inner">
                 <motion.div
                   initial={{ width: 0 }}
                   animate={{ width: `${feedback.technicalScore * 10}%` }}
                   className="h-full bg-orange-500"
                 />
               </div>
             </div>

             {/* Communication & Impact */}
             <div className="space-y-2">
               <div className="flex items-center justify-between font-bold text-sm">
                 <div className="flex items-center gap-2">
                   <MessageSquare className="w-4 h-4 text-blue-500" />
                   Communication & Impact
                 </div>
                 <span>{feedback.communicationScore * 10}%</span>
               </div>
               <div className="w-full h-3 bg-muted rounded-full overflow-hidden shadow-inner">
                 <motion.div
                   initial={{ width: 0 }}
                   animate={{ width: `${feedback.communicationScore * 10}%` }}
                   className="h-full bg-blue-500"
                 />
               </div>
             </div>
           </div>
        </div>
      </div>

      {/* Strengths and Improvements Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         {/* Strengths Card */}
         <div className="p-8 bg-green-50/10 border border-green-500/20 rounded-3xl space-y-6 shadow-sm">
            <div className="flex items-center gap-2 text-green-600">
               <CheckCircle className="w-6 h-6" />
               <h3 className="text-xl font-bold">Key Strengths</h3>
            </div>
            <ul className="space-y-4">
               {feedback.strengths.map((str, idx) => (
                 <li key={idx} className="flex gap-3 text-sm font-medium leading-relaxed group">
                    <span className="w-6 h-6 shrink-0 rounded-full bg-green-500/10 flex items-center justify-center text-xs font-bold text-green-600 border border-green-500/20">
                      {idx + 1}
                    </span>
                    <span className="text-foreground/80">{str}</span>
                 </li>
               ))}
            </ul>
         </div>

         {/* Improvements Card */}
         <div className="p-8 bg-amber-50/10 border border-amber-500/20 rounded-3xl space-y-6 shadow-sm">
            <div className="flex items-center gap-2 text-amber-600">
               <AlertTriangle className="w-6 h-6" />
               <h3 className="text-xl font-bold">Areas for Growth</h3>
            </div>
            <ul className="space-y-4">
               {feedback.improvements.map((imp, idx) => (
                 <li key={idx} className="flex gap-3 text-sm font-medium leading-relaxed group">
                    <span className="w-6 h-6 shrink-0 rounded-full bg-amber-500/10 flex items-center justify-center text-xs font-bold text-amber-600 border border-amber-500/20">
                      {idx + 1}
                    </span>
                    <span className="text-foreground/80">{imp}</span>
                 </li>
               ))}
            </ul>
         </div>
      </div>

      {/* Action Footer */}
      <div className="text-center pt-8 flex flex-col md:flex-row gap-4 justify-center items-center">
         <button
           onClick={onRestart}
           className="px-8 py-3 bg-secondary text-secondary-foreground rounded-2xl font-bold hover:bg-secondary/80 active:scale-95 transition-all inline-flex items-center gap-2"
         >
           <RotateCcw className="w-5 h-5" />
           Try Again
         </button>
         <button
           onClick={() => window.location.href = "/"}
           className="px-8 py-3 bg-primary text-primary-foreground rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20 inline-flex items-center gap-2"
         >
           Back to Home
           <ArrowRight className="w-5 h-5" />
         </button>
      </div>

      {/* Professional Banner Quote */}
      <div className="p-12 bg-primary rounded-3xl text-primary-foreground/90 font-medium text-center relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
         <p className="text-xl italic mb-4">"The full version of SkillNox AI includes deep personality insights, facial emotion tracking, and realistic 3D avatar interaction."</p>
         <button className="px-6 py-2 bg-white text-primary rounded-full text-sm font-bold hover:bg-white/90 transition-all mt-4">Learn More bout Pro Version</button>
      </div>
    </div>
  );
};
