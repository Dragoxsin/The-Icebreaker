export type TabType =
  | "ai-icebreaker"
  | "decision-matrix"
  | "hobby-music"
  | "breathing"
  | "grounding"
  | "toolkit";

export interface BreathingPattern {
  id: string;
  name: string;
  tagline: string;
  description: string;
  benefits: string;
  inhale: number;
  hold1: number;
  exhale: number;
  hold2: number;
  isDoubleInhale?: boolean;
  color: string;
}

export interface GroundingTool {
  id: string;
  title: string;
  category: "sensory" | "cognitive" | "physical" | "thought-unravel";
  description: string;
  timeEstimate: string;
  iconName: string;
}

export interface AIIcebreakerResult {
  id: string;
  createdAt: string;
  situation: string;
  moodLevel: number;
  summary: string;
  cbtReframing: {
    title: string;
    insight: string;
    exercisePrompt: string;
  };
  microAction: {
    title: string;
    action: string;
    whyItWorks: string;
  };
  hobbyPivot: {
    title: string;
    activity: string;
    sensoryFocus: string;
  };
  groundingMantra: string;
}

export interface DecisionOption {
  id: string;
  title: string;
  shortTermComfort: number; // 1-10
  longTermPeace: number; // 1-10
  bestCase: string;
  worstCase: string;
  valuesAlignment: "Fear-Driven" | "Growth & Values" | "Neutral";
  emotionalToll: number; // 1-10
  proPoints: string[];
  conPoints: string[];
  netScore?: number;
}

export interface DecisionMatrixResult {
  id: string;
  createdAt: string;
  dilemma: string;
  options: DecisionOption[];
  verdict: {
    recommendedOptionTitle: string;
    headline: string;
    reasoning: string;
    clarityMantra: string;
  };
}

export interface SessionLog {
  id: string;
  timestamp: string;
  type: "breathing" | "grounding" | "ai-icebreaker" | "decision-matrix" | "hobby-music";
  toolName: string;
  preAnxiety: number;
  postAnxiety?: number;
  durationSeconds: number;
}
