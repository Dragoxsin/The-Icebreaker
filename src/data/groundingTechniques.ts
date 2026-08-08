import { BreathingPattern, GroundingTool } from "../types";

export const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: "physiological-sigh",
    name: "Physiological Sigh",
    tagline: "Fastest neuro-scientific reset for acute panic",
    description: "Two quick inhales through the nose followed by a long, slow exhale through the mouth. Drops heart rate in seconds.",
    benefits: "Offloads CO2 rapidly and activates the vagus nerve.",
    inhale: 3, // Includes 2-step inhale
    hold1: 1,
    exhale: 6,
    hold2: 0,
    isDoubleInhale: true,
    color: "from-teal-500/20 to-emerald-500/20",
  },
  {
    id: "box-breathing",
    name: "Box Breathing (4-4-4-4)",
    tagline: "Navy SEAL method for focus & overthinking control",
    description: "Inhale for 4 seconds, hold for 4, exhale for 4, hold empty for 4. Equal rhythm grounds erratic thoughts.",
    benefits: "Evens out autonomic nervous system arousal.",
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4,
    color: "from-cyan-500/20 to-blue-500/20",
  },
  {
    id: "4-7-8-relax",
    name: "4-7-8 Deep Relax",
    tagline: "Natural tranquilizer for anxiety & bedtime racing thoughts",
    description: "Inhale quietly through nose for 4s, hold breath for 7s, exhale completely through mouth with whoosh sound for 8s.",
    benefits: "Promotes deep relaxation and lowers blood pressure.",
    inhale: 4,
    hold1: 7,
    exhale: 8,
    hold2: 0,
    color: "from-indigo-500/20 to-purple-500/20",
  },
  {
    id: "coherence-55",
    name: "Heart Coherence (5-5)",
    tagline: "Optimal heart rate variability & steady calm",
    description: "Continuous 5-second inhale and 5-second exhale without pauses. Matches heart rate rhythm to respiration.",
    benefits: "Synchronizes heart and brain rhythms for emotional balance.",
    inhale: 5,
    hold1: 0,
    exhale: 5,
    hold2: 0,
    color: "from-emerald-500/20 to-teal-500/20",
  },
];

export const GROUNDING_TOOLS: GroundingTool[] = [
  {
    id: "54321-sensory",
    title: "5-4-3-2-1 Sensory Checklist",
    category: "sensory",
    description: "Anchor your mind in the physical room by identifying items for all 5 senses.",
    timeEstimate: "3-5 mins",
    iconName: "Eye",
  },
  {
    id: "thought-unravel",
    title: "Thought Unraveller & Dissolver",
    category: "thought-unravel",
    description: "Type out your spiraling thought, see it broken apart visually, and replace it with a calm truth.",
    timeEstimate: "2-3 mins",
    iconName: "Flame",
  },
  {
    id: "category-alphabet",
    title: "A-Z Category Focus Game",
    category: "cognitive",
    description: "Pick a fun category (Animals, Comfort Foods, Movies) and name one item for each letter to disrupt cognitive loops.",
    timeEstimate: "3-5 mins",
    iconName: "BrainCircuit",
  },
  {
    id: "physical-reset",
    title: "Physical Reset & Cold Water Touch",
    category: "physical",
    description: "Step-by-step physical shock & muscle tension release to break brain overdrive instantly.",
    timeEstimate: "2 mins",
    iconName: "Zap",
  },
  {
    id: "color-spotter",
    title: "Color & Texture Hunt",
    category: "sensory",
    description: "Interactive visual scan targeting specific colors and tactile textures around you right now.",
    timeEstimate: "2 mins",
    iconName: "Palette",
  },
];

export const CATEGORY_GAME_TOPICS = [
  "Comfort Foods & Desserts",
  "Animals & Wildlife",
  "Cities & Travel Destinations",
  "Movies & TV Shows",
  "Things That Smell Good",
  "Musical Artists & Songs",
  "Positive & Inspiring Words",
  "Things You Can See Outside",
];

export const SITUATION_PRESETS = [
  {
    title: "Overthinking a sent message or email",
    text: "I sent a text/email and haven't gotten a reply or worried I sounded wrong/stupid.",
    icon: "MessageSquare",
  },
  {
    title: "Anxiety before a presentation or event",
    text: "I have a meeting, interview, or social interaction coming up and my heart is racing.",
    icon: "Users",
  },
  {
    title: "Paralyzed by a hard decision",
    text: "I can't decide between options and I'm stuck in analysis paralysis and fear of making a mistake.",
    icon: "GitFork",
  },
  {
    title: "Late night spiral / Can't sleep",
    text: "Lying in bed overthinking past mistakes or future worries, mind won't shut off.",
    icon: "Moon",
  },
  {
    title: "Fear of making a mistake / Perfectionism",
    text: "Worried I messed up at work or school, replaying worst-case scenarios over and over.",
    icon: "AlertCircle",
  },
  {
    title: "Imposter Syndrome / Feeling incapable",
    text: "Feeling inadequate, like everyone else has it figured out and I'm going to fail.",
    icon: "ShieldAlert",
  },
];
