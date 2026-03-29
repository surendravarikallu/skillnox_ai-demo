import React from "react";
import { Brain } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Demo Disclaimer Banner */}
      <div className="bg-primary/10 border-b border-primary/20 py-2 px-4 text-center">
        <p className="text-xs md:text-sm font-medium text-primary">
          This is a demo version. The full SkillNox AI system includes advanced AI evaluation and is used in a controlled environment.
        </p>
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 w-full bg-background/80 backdrop-blur-md border-b border-border z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.href = "/"}>
              <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold tracking-tight">Skillnox AI</span>
            </div>
            <div className="flex items-center gap-4">
               {/* Nav links could go here if needed */}
               <span className="text-sm font-medium text-muted-foreground mr-4">Demo Version</span>
               <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">JD</div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 relative">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold">Skillnox AI</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Skillnox AI Demo. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
