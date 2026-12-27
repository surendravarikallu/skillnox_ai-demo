import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Brain,
  Users,
  Briefcase,
  MessageSquare,
  FolderKanban,
  ArrowRight,
  Check,
  Building2,
  FileText,
  Network
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { BorderBeam } from "@/components/ui/border-beam";
import { COMPANIES } from "@shared/constants";
import type { User } from "@shared/schema";
import { cn } from "@/lib/utils";
import { pressable } from "@/lib/pressable";

const interviewTypes = [
  {
    id: 'technical',
    title: 'Technical Interview',
    description: 'Data structures, algorithms, coding problems, and system design questions',
    icon: Brain,
    color: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
    duration: '15-20 min'
  },
  {
    id: 'hr',
    title: 'HR Interview',
    description: 'Behavioral questions, culture fit, salary expectations, and career goals',
    icon: Users,
    color: 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300',
    duration: '15-20 min'
  },
  {
    id: 'behavioral',
    title: 'Behavioral Interview',
    description: 'STAR method questions about past experiences and situational responses',
    icon: MessageSquare,
    color: 'bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300',
    duration: '15-20 min'
  },
  {
    id: 'gd',
    title: 'Group Discussion',
    description: 'Practice GD rounds with AI-generated topics and real-time evaluation',
    icon: Users,
    color: 'bg-pink-100 dark:bg-pink-900 text-pink-600 dark:text-pink-300',
    duration: '15-20 min'
  },
  {
    id: 'project',
    title: 'Project Explanation',
    description: 'Explain your projects, architecture decisions, and technical challenges',
    icon: FolderKanban,
    color: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300',
    duration: '15-20 min'
  },
  {
    id: 'communication',
    title: 'Communication Skills',
    description: 'Verbal communication, clarity, tone, accent, pace, and articulation assessment',
    icon: MessageSquare,
    color: 'bg-teal-100 dark:bg-teal-900 text-teal-600 dark:text-teal-300',
    duration: '15-20 min'
  },
  {
    id: 'resume_based',
    title: 'Resume Based',
    description: 'AI generates personalized questions based on your uploaded resume skills and projects',
    icon: FileText,
    color: 'bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300',
    duration: '15-20 min'
  },
  {
    id: 'system_design',
    title: 'System Architecture',
    description: 'Design scalable systems, APIs, databases, and architectures for millions of users',
    icon: Network,
    color: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
    duration: '15-20 min'
  }
];

const companyData = [
  // Indian IT Services
  { id: 'TCS', name: 'TCS', description: 'Tata Consultancy Services', pattern: 'Aptitude → Technical → HR', category: 'Indian IT Services' },
  { id: 'Infosys', name: 'Infosys', description: 'Infosys Limited', pattern: 'Aptitude → Technical + Coding → HR', category: 'Indian IT Services' },
  { id: 'Wipro', name: 'Wipro', description: 'Wipro Limited', pattern: 'Aptitude → Technical → HR', category: 'Indian IT Services' },
  { id: 'Accenture', name: 'Accenture', description: 'Accenture India', pattern: 'Cognitive → Technical → HR', category: 'Indian IT Services' },
  { id: 'Cognizant', name: 'Cognizant', description: 'Cognizant Technology', pattern: 'Aptitude → Technical → HR', category: 'Indian IT Services' },
  { id: 'Capgemini', name: 'Capgemini', description: 'Capgemini SE', pattern: 'Game-based → Technical → HR', category: 'Indian IT Services' },
  { id: 'HCL', name: 'HCL', description: 'HCL Technologies', pattern: 'Aptitude → Technical → HR', category: 'Indian IT Services' },
  { id: 'Tech Mahindra', name: 'Tech Mahindra', description: 'Tech Mahindra Limited', pattern: 'Aptitude → Technical → HR', category: 'Indian IT Services' },
  { id: 'L&T Infotech', name: 'L&T Infotech', description: 'LTIMindtree', pattern: 'Aptitude → Technical → HR', category: 'Indian IT Services' },
  { id: 'Mindtree', name: 'Mindtree', description: 'Mindtree (LTIMindtree)', pattern: 'Aptitude → Technical → HR', category: 'Indian IT Services' },
  { id: 'Zoho', name: 'Zoho', description: 'Zoho Corporation', pattern: 'Coding 1 → Coding 2 → Technical → HR', category: 'Indian IT Services' },

  // Global Tech
  { id: 'Google', name: 'Google', description: 'Google LLC', pattern: 'Coding 1 → Coding 2 → System Design → Googleyness', category: 'Global Tech' },
  { id: 'Microsoft', name: 'Microsoft', description: 'Microsoft Corporation', pattern: 'Online Assessment → Technical → Growth Mindset', category: 'Global Tech' },
  { id: 'Amazon', name: 'Amazon', description: 'Amazon.com Inc.', pattern: 'Coding → System Design → Leadership Principles', category: 'Global Tech' },
  { id: 'Meta', name: 'Meta', description: 'Meta Platforms Inc.', pattern: 'Coding 1 → System Design → Behavioral', category: 'Global Tech' },
  { id: 'IBM', name: 'IBM', description: 'IBM Corporation', pattern: 'Aptitude → Technical → HR', category: 'Global Tech' },

  // Indian Startups
  { id: 'Flipkart', name: 'Flipkart', description: 'Flipkart Internet', pattern: 'Online Coding → System Design → Cultural Fit', category: 'Indian Startups' },
  { id: 'Paytm', name: 'Paytm', description: 'Paytm Payments', pattern: 'Coding → Technical → HR', category: 'Indian Startups' },
  { id: 'Razorpay', name: 'Razorpay', description: 'Razorpay Software', pattern: 'Coding → System Design → Cultural Fit', category: 'Indian Startups' },
  { id: 'Freshworks', name: 'Freshworks', description: 'Freshworks Inc.', pattern: 'Coding → Technical + Design → HR', category: 'Indian Startups' },
  { id: 'CRED', name: 'CRED', description: 'Dreamplug Technologies', pattern: 'Coding → System Design → Craft & Culture', category: 'Indian Startups' },

  // BFSI
  { id: 'Goldman Sachs', name: 'Goldman Sachs', description: 'Goldman Sachs Group', pattern: 'HackerRank → Technical Deep Dive → Behavioral', category: 'BFSI' },
  { id: 'Deloitte', name: 'Deloitte', description: 'Deloitte Touche Tohmatsu', pattern: 'Aptitude → Technical → Case Study → HR', category: 'BFSI' },
];

export default function InterviewStart() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [targetMode, setTargetMode] = useState<"single" | "branch" | "all" | "custom">("single");
  const [selectedTypes, setSelectedTypes] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlType = params.get('type');
      if (urlType) return [urlType];
    }
    return [];
  });
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [selectedCompany, setSelectedCompany] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlCompany = params.get('company');
      if (urlCompany) return urlCompany;
      if (params.get('type') === 'company') return 'TCS';
    }
    return null;
  });
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [customSearch, setCustomSearch] = useState<string>("");
  const [selectedMode, setSelectedMode] = useState<'full' | 'combined'>('combined');
  const [trendingEnabled, setTrendingEnabled] = useState<boolean>(true);
  const [prefillRole, setPrefillRole] = useState<{
    careerApplicationId?: string;
    company: string;
    role: string;
    jdSnippet?: string;
    archetype?: string;
  } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCompany = params.get("company")?.trim();
      const urlRole = params.get("role")?.trim();
      const urlAppId = params.get("appId")?.trim();
      const storedRaw = sessionStorage.getItem("skillnox_prefill_interview");
      const stored = storedRaw ? JSON.parse(storedRaw) : null;
      const comp = urlCompany || stored?.company;
      const role = urlRole || stored?.role;
      const appId = urlAppId || stored?.careerApplicationId;
      if (comp || role || appId) {
        return {
          careerApplicationId: appId || undefined,
          company: comp || "",
          role: role || "",
          jdSnippet: stored?.jdSnippet || "",
          archetype: stored?.archetype,
        };
      }
    } catch {
      // Ignore invalid JSON
    }
    return null;
  });

  // Fetch student's interviews if student
  const { data: studentInterviews, isLoading: loadingStudentInterviews } = useQuery<any[]>({
    queryKey: ['/api/interviews'],
    enabled: !!user && user.role === 'student',
    select: (data: any) => Array.isArray(data) ? data : (data?.interviews || []),
  });

  // Fetch student slot status
  const { data: slotInfo } = useQuery<{
    slotDate: string | null;
    slotStartTime: string | null;
    slotEndTime: string | null;
    isSlotActive: boolean;
    inWaitingRoom: boolean;
    lockReason: string | null;
  }>({
    queryKey: ['/api/slots/my-slot'],
    enabled: !!user && user.role === 'student',
  });

  // Auto-redirect student if active/pending interview exists
  const activeInterview = studentInterviews?.find(i => i.status === 'in_progress' || i.status === 'pending');

  const studentLaunchMutation = useMutation({
    mutationFn: async (payload: {
      types: string[];
      difficulty: string;
      company?: string;
      careerApplicationId?: string;
      targetRole?: string;
      jdText?: string;
    }) => {
      const response = await apiRequest('POST', '/api/interviews', {
        types: payload.types,
        difficulty: payload.difficulty,
        company: payload.company,
        careerApplicationId: payload.careerApplicationId,
        targetRole: payload.targetRole,
        jdText: payload.jdText,
        simulationMode: 'combined',
        trendingEnabled: true,
      });
      return await response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/interviews'] });
      const createdId = data.id || (Array.isArray(data) && data[0]?.id);
      if (createdId) {
        toast({
          title: "Live Two-Way Interview Ready",
          description: "Questions will adapt live from your conversation, resume, and target role.",
        });
        navigate(`/interview/${createdId}/room`);
      } else {
        navigate('/interviews');
      }
    },
    onError: (err: any) => {
      toast({
        title: "Session Initialization Failed",
        description: err?.message || "Could not start mock interview.",
        variant: "destructive",
      });
    },
  });

  if (user) {
    if (loadingStudentInterviews) {
      return (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      );
    }

    if (activeInterview) {
      navigate(`/interview/${activeInterview.id}/room`);
      return null;
    }

    const effectiveTypes = selectedTypes.length > 0 ? selectedTypes : ['technical'];

    return (
      <div className="max-w-4xl mx-auto space-y-8 py-8 px-4">
        {/* Pre-Flight Status & Track Config Card */}
        <Card className="rounded-[2.5rem] border border-border/80 bg-card/80 backdrop-blur-xl p-8 md:p-10 shadow-2xl relative overflow-hidden space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-border/40">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-mono font-bold tracking-wider uppercase">
                <Brain className="w-3.5 h-3.5" /> Socratic AI Pre-Flight Studio
              </div>
              <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Start a mock interview
              </h1>
              <p className="text-xs text-muted-foreground">
                Choose what to practise. The AI interviewer asks questions aloud and you answer by speaking.
              </p>
            </div>

            {slotInfo?.slotDate && (
              <Badge variant="outline" className="border-primary/30 text-primary font-mono text-xs px-3 py-1.5 shrink-0">
                Drive Slot: {slotInfo.slotDate}
              </Badge>
            )}
          </div>

          {prefillRole && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Career-Ops Role Pre-Selected
                </p>
                <p className="text-sm font-bold text-foreground">
                  {prefillRole.role || "Target Role"}{prefillRole.company ? ` @ ${prefillRole.company}` : ""}
                </p>
                {(prefillRole.careerApplicationId || prefillRole.jdSnippet) && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                    Job description &amp; skill gaps will be sent to the AI interviewer for role-specific questions.
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs rounded-lg self-start sm:self-auto"
                onClick={() => {
                  setPrefillRole(null);
                  try {
                    sessionStorage.removeItem("skillnox_prefill_interview");
                  } catch {
                    // ignore
                  }
                }}
              >
                Clear Pre-Fill
              </Button>
            </div>
          )}

          {/* Track Selector */}
          <div className="space-y-4">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
              1. Choose Interview Track
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { id: 'technical', title: 'Technical Socratic', desc: 'Data structures, algorithms, Bloom taxonomy', icon: Brain },
                { id: 'system_design', title: 'System Architecture', desc: 'Scalable APIs, database indexing & caching', icon: Network },

                { id: 'resume_based', title: 'Resume Deep-Dive', desc: 'Dynamic probing on uploaded resume skills', icon: FileText },
                { id: 'project', title: 'Project Explanation', desc: 'Architecture trade-offs and ownership', icon: FolderKanban },
                { id: 'communication', title: 'Communication Skills', desc: 'Verbal clarity, pacing, and articulation', icon: MessageSquare },
                { id: 'gd', title: 'Group Discussion', desc: 'Topic debate articulation & real-time evaluation', icon: Users },

                { id: 'hr', title: 'HR & Behavioral', desc: 'STAR method, culture fit, situational poise', icon: Users },
                { id: 'company', title: 'Company Simulator', desc: 'TCS, Infosys, Amazon, Wipro, Cognizant', icon: Briefcase },
              ].map((trk) => {
                const isSelected = effectiveTypes.includes(trk.id);
                return (
                  <div
                    key={trk.id}
                    {...pressable(() => {
                      if (trk.id === 'company') {
                        setSelectedTypes(['company']);
                        if (!selectedCompany) setSelectedCompany('TCS');
                      } else {
                        setSelectedTypes([trk.id]);
                      }
                    }, { pressed: isSelected })}
                    className={cn(
                      "p-4 rounded-2xl border cursor-pointer transition-colors duration-150 space-y-2 relative overflow-hidden",
                      isSelected
                        ? "bg-primary/10 border-primary/45 text-foreground shadow-sm"
                        : "bg-background/50 border-border/70 hover:bg-accent/60 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <trk.icon className={cn("w-5 h-5", isSelected ? "text-primary" : "text-muted-foreground")} />
                      {isSelected && <Check className="w-4 h-4 text-primary" />}
                    </div>
                    <div>
                      <h4 className="font-heading text-sm font-bold">{trk.title}</h4>
                      <p className="text-[11px] text-muted-foreground leading-snug mt-1">{trk.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Company Selector (if company track selected) */}
          {effectiveTypes.includes('company') && (
            <div className="space-y-3 p-4 rounded-2xl bg-muted/40 border border-border">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
                Target Recruiter Company Pattern
              </label>
              <div className="flex flex-wrap gap-2">
                {Array.from(
                  new Set([
                    ...(prefillRole?.company ? [prefillRole.company] : []),
                    'TCS', 'Infosys', 'Wipro', 'Cognizant', 'Accenture', 'Amazon', 'Microsoft', 'Google',
                  ])
                ).map((comp) => (
                  <Button
                    key={comp}
                    size="sm"
                    variant={selectedCompany === comp ? "default" : "outline"}
                    className={cn(
                      "rounded-xl text-xs font-bold",
                      selectedCompany === comp ? "bg-primary text-primary-foreground" : "border-border/80"
                    )}
                    onClick={() => setSelectedCompany(comp)}
                  >
                    {comp}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Difficulty & Hardware Pre-check HUD */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">Difficulty Level</span>
              <div className="flex gap-2">
                {(['easy', 'medium', 'hard'] as const).map((diff) => (
                  <Button
                    key={diff}
                    size="sm"
                    variant={selectedDifficulty === diff ? "default" : "ghost"}
                    className={cn(
                      "flex-1 capitalize rounded-xl text-xs font-bold",
                      selectedDifficulty === diff ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                    )}
                    onClick={() => setSelectedDifficulty(diff)}
                  >
                    {diff}
                  </Button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-muted/50 border border-border space-y-1 text-sm">
              <p className="font-semibold text-foreground">Before you start</p>
              <p className="text-muted-foreground">You will need a microphone and a camera. Both are checked in the next step.</p>
            </div>
          </div>

          {/* Launch Action */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/40">
            <Link href="/interviews" className="text-xs font-mono text-muted-foreground hover:text-foreground">
              ← View past interviews
            </Link>

            <Button
              size="lg"
              className="rounded-xl px-8 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs shadow-sm transition-colors"
              disabled={studentLaunchMutation.isPending}
              onClick={() => {
                studentLaunchMutation.mutate({
                  types: effectiveTypes,
                  difficulty: selectedDifficulty,
                  company: effectiveTypes.includes('company') ? (selectedCompany || 'TCS') : undefined,
                  careerApplicationId: prefillRole?.careerApplicationId,
                  targetRole: prefillRole?.role || undefined,
                  jdText: prefillRole?.jdSnippet || undefined,
                });
              }}
            >
              {studentLaunchMutation.isPending ? "Starting Live Session..." : "Start Live Two-Way Interview →"}
            </Button>
          </div>

          <BorderBeam size={320} duration={12} colorFrom="#2563EB" colorTo="#10B981" />
        </Card>
      </div>
    );
  }

  return null;
}
