export type ModuleId =
  | 'B1'
  | 'B2'
  | 'B3'
  | 'B4'
  | 'F1'
  | 'F3'
  | 'F2'
  | 'W1'
  | 'W3'
  | 'W2'
  | 'A1'
  | 'G2'
  | 'A2'
  | 'G1'
  | 'A3'
  | 'A4'
  | 'T1'
  | 'T2'
  | 'T3';

export type TierNumber = 0 | 1 | 2 | 3 | 4 | 5;

export type LabId =
  | 'code-or-ai'
  | 'token-temp'
  | 'email-json'
  | 'knowledge-compass'
  | 'error-chain'
  | 'rag-acl-guard'
  | 'io-contract-builder'
  | 'use-case-triage'
  | 'eval-threshold-sim'
  | 'automation-bias-game'
  | 'mcp-permission-firewall'
  | 'cfo-roi'
  | 'agent-loop-simulator'
  | 'ai-act-triage-game'
  | 'multi-agent-architect'
  | 'prompt-injection-defender'
  | 'adoption-change-sim'
  | 'coe-allocator'
  | 'capstone-portfolio-sim';

export type MasteryStatus = 'locked' | 'open' | 'review' | 'mastered';

export type CoachProvider = 'gemini' | 'openai' | 'anthropic' | 'local-rubric';

export interface DrillOption {
  id: string;
  label: string;
  rationale: string;
}

export interface DiagnosticDrill {
  id: string;
  question: string;
  context?: string;
  options: DrillOption[];
  correctOptionId: string;
  takeaway: string;
}

export interface PracticeTask {
  title: string;
  scenario: string;
  prompt: string;
  placeholder: string;
  successCriteria: string[];
  sampleSolution: string;
  evaluationKeywords: string[];
}

export interface FrameworkPillar {
  title: string;
  description: string;
  pmTakeaway: string;
}

export interface WorkedStep {
  stepNumber: number;
  title: string;
  detail: string;
  artifact?: string;
}

export interface AntiPattern {
  title: string;
  symptom: string;
  fix: string;
}

export interface CurriculumModule {
  id: ModuleId;
  tier: TierNumber;
  tierLabel: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  durationMinutes: number;
  prerequisites: ModuleId[];
  layout: {
    x: number;
    y: number;
  };
  labId?: LabId;
  labTitle?: string;
  plainExplanation: string[];
  analogy: {
    title: string;
    description: string;
  };
  keyTerms: string[];
  framework: {
    title: string;
    summary: string;
    pillars: FrameworkPillar[];
  };
  workedExample: {
    title: string;
    context: string;
    steps: WorkedStep[];
  };
  praxisScenario: {
    title: string;
    situation: string;
    challenge: string;
    solution: string;
  };
  antiPatterns: AntiPattern[];
  drills: [DiagnosticDrill, DiagnosticDrill];
  practiceTask: PracticeTask;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  letter: string;
  category:
    | 'Grundlagen'
    | 'Daten & Architektur'
    | 'Orchestrierung & Agenten'
    | 'Governance & Sicherheit'
    | 'Value & Transformation';
  shortDefinition: string;
  plainExplanation: string;
  analogy: string;
  moduleIds: ModuleId[];
}

export interface ModuleProgressState {
  moduleId: ModuleId;
  manualStatus: 'none' | 'review' | 'mastered';
  masteredAt: string | null;
  lastReviewedAt: string | null;
  memoryStrength: number; // 0 - 100
  reviewCount: number;
  drillAnswers: Record<string, string>;
  practiceDraft: string;
  checkedCriteria: Record<number, boolean>;
  lastCoachFeedback?: CoachEvaluation | null;
  lastSocraticCheck?: SocraticCheckRecord | null;
  codeChallengePassed?: boolean;
}

export interface UserProgressPayload {
  schemaVersion: 1;
  modules: Partial<Record<ModuleId, ModuleProgressState>>;
  simulatedDaysOffset: number;
  lastVisitedModuleId: ModuleId | null;
  onboardingDismissed: boolean;
  isDemoMode?: boolean;
  updatedAt: string;
}

export interface SocraticMessage {
  role: 'tutor' | 'user';
  content: string;
}

export type SocraticStatus = 'in_progress' | 'passed' | 'needs_review';

export interface SocraticTurnResponse {
  reply: string;
  status: SocraticStatus;
  round: number;
  maxRounds: number;
  coveredConcepts: string[];
  openGaps: string[];
  masterySummary?: string;
  provider: CoachProvider;
  modelName: string;
  fallbackNote?: string;
}

export interface SocraticCheckRecord {
  status: 'passed' | 'needs_review';
  roundsUsed: number;
  summary: string;
  coveredConcepts: string[];
  provider: CoachProvider;
  modelName: string;
  completedAt: string;
}

export interface CoachEvaluation {
  score: number;
  verdict: 'Stark' | 'Solide Basis' | 'Ausbaufähig';
  summary: string;
  metCriteria: string[];
  openCriteria: string[];
  strengths: string[];
  gaps: string[];
  nextTip: string;
  provider: CoachProvider;
  modelName: string;
  evaluatedAt: string;
  fallbackNote?: string;
}

export interface AuthUser {
  id: number;
  email: string;
  displayName: string;
  authProvider?: 'local' | 'google';
  avatarUrl?: string | null;
  createdAt: string;
}

export type PrimarySourceKind = 'paper' | 'docs' | 'repo' | 'standard' | 'guide';

export interface PrimarySource {
  id: string;
  title: string;
  authorsOrOrg: string;
  year: string;
  kind: PrimarySourceKind;
  url: string;
  relevance: string;
  keyTakeaway: string;
}

export type BlueprintFormat = 'json' | 'yaml' | 'text';

export interface DevTranslation {
  devSays: string;
  plainMeaning: string;
  businessImpact: string;
}

export interface BlueprintAnnotation {
  label: string;
  explanation: string;
}

export interface ArchitectureBlueprint {
  title: string;
  filename: string;
  format: BlueprintFormat;
  subtitle: string;
  code: string;
  annotations: BlueprintAnnotation[];
}

export interface MeetingQuestion {
  question: string;
  goodAnswer: string;
  redFlag: string;
}

export interface DevDialogueOption {
  id: string;
  label: string;
  rationale: string;
}

export interface DevDialogueScenario {
  id: string;
  speakerRole: string;
  statement: string;
  options: DevDialogueOption[];
  bestOptionId: string;
}

export interface DevDialogueCheckConfig {
  title: string;
  description: string;
  scenarios: [DevDialogueScenario, DevDialogueScenario, DevDialogueScenario];
}

export interface ModuleDeepDive {
  moduleId: ModuleId;
  architectureSummary: string;
  mustKnowTakeaways: string[];
  devTranslations: DevTranslation[];
  blueprint: ArchitectureBlueprint;
  meetingQuestions: MeetingQuestion[];
  dialogueCheck: DevDialogueCheckConfig;
  primarySources: PrimarySource[];
}

