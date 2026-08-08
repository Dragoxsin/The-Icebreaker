import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SITUATION_PRESETS } from "../data/groundingTechniques";
import { AIIcebreakerResult, SessionLog } from "../types";
import confetti from "canvas-confetti";
import {
  Sparkles,
  Brain,
  Zap,
  Palette,
  Quote,
  Bookmark,
  Check,
  Copy,
  RefreshCw,
  MessageSquare,
  Users,
  GitFork,
  Moon,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";

interface AIIcebreakerProps {
  onSaveToToolkit: (result: AIIcebreakerResult) => void;
  savedIds: string[];
  onLogSession: (log: SessionLog) => void;
}

export const AIIcebreaker: React.FC<AIIcebreakerProps> = ({
  onSaveToToolkit,
  savedIds,
  onLogSession,
}) => {
  const [situationText, setSituationText] = useState("");
  const [moodLevel, setMoodLevel] = useState(7);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AIIcebreakerResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Select a situation preset
  const handleSelectPreset = (presetText: string) => {
    setSituationText(presetText);
  };

  // Submit request to server API
  const handleGenerate = async () => {
    if (!situationText.trim()) return;

    setIsLoading(true);
    setErrorMessage("");
    setResult(null);

    try {
      const response = await fetch("/api/icebreak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          situation: situationText,
          moodLevel,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate solutions. Please try again.");
      }

      const data = await response.json();
      const generatedResult: AIIcebreakerResult = {
        id: "icebreak-" + Date.now(),
        createdAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        situation: situationText,
        moodLevel,
        summary: data.summary,
        cbtReframing: data.cbtReframing,
        microAction: data.microAction,
        hobbyPivot: data.hobbyPivot,
        groundingMantra: data.groundingMantra,
      };

      setResult(generatedResult);
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });

      // Auto-log initial session
      onLogSession({
        id: "session-" + Date.now(),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "ai-icebreaker",
        toolName: "AI Situation Solution",
        preAnxiety: moodLevel,
        postAnxiety: Math.max(1, moodLevel - 3),
        durationSeconds: 120,
      });
    } catch (err: any) {
      console.error("AI Generation error:", err);
      setErrorMessage(err.message || "An error occurred while generating solutions.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const fullText = `[The Icebreaker Solution]
Situation: ${result.situation}
Summary: ${result.summary}

1. CBT Reframe: ${result.cbtReframing.title} - ${result.cbtReframing.insight}
2. Micro Action: ${result.microAction.title} - ${result.microAction.action}
3. Hobby Pivot: ${result.hobbyPivot.title} - ${result.hobbyPivot.activity}
4. Mantra: ${result.groundingMantra}`;

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case "MessageSquare":
        return <MessageSquare className="w-4 h-4 text-[#6E432A]" />;
      case "Users":
        return <Users className="w-4 h-4 text-[#8C5338]" />;
      case "GitFork":
        return <GitFork className="w-4 h-4 text-[#A05A2C]" />;
      case "Moon":
        return <Moon className="w-4 h-4 text-[#6E432A]" />;
      case "AlertCircle":
        return <AlertCircle className="w-4 h-4 text-[#8C5338]" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-[#6E432A]" />;
    }
  };

  const getMoodDescriptor = (level: number) => {
    if (level <= 3) return "Low baseline tension";
    if (level <= 6) return "Mild overthinking loop";
    if (level <= 8) return "Heavy anxiety spike";
    return "Acute overwhelm / panic";
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Input Section */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#6E432A] mb-2 block">
            Current State Perspective
          </span>
          <h2 className="text-2xl sm:text-3xl font-light text-[#2C1E16]">
            What is clouding your mind right now?
          </h2>
          <p className="text-xs text-[#2C1E16]/75 mt-2">
            Describe what's triggering your overthinking or select a preset below.
          </p>
        </div>

        {/* Situation Presets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SITUATION_PRESETS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectPreset(p.text)}
              id={`preset-btn-${idx}`}
              className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 group ${
                situationText === p.text
                  ? "bg-[#EFE4D6] border-[#6E432A] text-[#2C1E16]"
                  : "bg-[#FAF4EC] border-[#D8C9B9] text-[#2C1E16]/80 hover:bg-[#EFE4D6]/60 hover:border-[#6E432A]/40"
              }`}
            >
              <div className="p-2 rounded-xl bg-[#EFE4D6] text-[#6E432A] shrink-0 mt-0.5 border border-[#D8C9B9]">
                {getPresetIcon(p.icon)}
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2C1E16] group-hover:text-[#6E432A] transition-colors">
                  {p.title}
                </h4>
                <p className="text-[11px] text-[#2C1E16]/60 line-clamp-1 mt-0.5">
                  {p.text}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Text Input */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-[#6E432A] flex justify-between">
            <span>Or describe your specific situation:</span>
            <span className="text-[#2C1E16]/50">{situationText.length} characters</span>
          </label>
          <textarea
            rows={3}
            value={situationText}
            onChange={(e) => setSituationText(e.target.value)}
            placeholder="e.g. 'I have to give a presentation to 20 people in an hour and I feel like my voice will shake...'"
            id="input-custom-situation"
            className="w-full bg-[#FAF4EC] border border-[#D8C9B9] rounded-2xl p-4 text-sm text-[#2C1E16] placeholder-[#2C1E16]/40 focus:outline-none focus:ring-2 focus:ring-[#6E432A]/20 focus:border-[#6E432A] transition-all"
          />
        </div>

        {/* Mood Level Slider */}
        <div className="bg-[#FAF4EC] border border-[#D8C9B9] p-5 rounded-2xl space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-[#2C1E16] uppercase tracking-wider">
              Anxiety Level:
            </span>
            <span className="font-bold text-[#6E432A] bg-white px-3 py-1 rounded-full border border-[#D8C9B9]">
              {moodLevel}/10 — {getMoodDescriptor(moodLevel)}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={moodLevel}
            onChange={(e) => setMoodLevel(Number(e.target.value))}
            id="slider-situation-anxiety"
            className="w-full accent-[#6E432A]"
          />
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!situationText.trim() || isLoading}
          id="btn-generate-icebreaker"
          className="w-full py-4 bg-[#6E432A] text-white font-medium rounded-full hover:bg-[#52311C] disabled:opacity-40 transition-colors shadow-xs text-sm active:scale-98 flex items-center justify-center gap-2 uppercase tracking-wider"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Generating Perspective...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Generate Perspective</span>
            </>
          )}
        </button>

        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Generated Solutions Display */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="space-y-6"
          >
            {/* Header Validation & Utility bar */}
            <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6E432A] px-2.5 py-1 bg-[#EFE4D6] rounded-full border border-[#D8C9B9]">
                  Calibrated Plan
                </span>
                <p className="text-sm font-medium text-[#2C1E16] mt-2 italic">
                  "{result.summary}"
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onSaveToToolkit(result)}
                  id="btn-save-toolkit"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                    savedIds.includes(result.id)
                      ? "bg-[#6E432A] text-white"
                      : "bg-[#EFE4D6] text-[#6E432A] hover:bg-[#E5D5C3]"
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>
                    {savedIds.includes(result.id) ? "Saved in Toolkit" : "Save Solution"}
                  </span>
                </button>

                <button
                  onClick={handleCopy}
                  id="btn-copy-solution"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#EFE4D6] text-[#2C1E16] hover:bg-[#E5D5C3] transition-all"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#6E432A]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>

            {/* 4 Solution Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: CBT Reframe */}
              <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 space-y-4 shadow-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-[#EFE4D6] rounded-xl flex items-center justify-center text-[#6E432A]">
                    <Brain className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-base text-[#2C1E16]">
                    1. Cognitive Reframe
                  </h3>
                  <h4 className="text-xs font-bold text-[#6E432A] uppercase tracking-wider">
                    {result.cbtReframing.title}
                  </h4>
                  <p className="text-xs text-[#2C1E16]/80 leading-relaxed">
                    {result.cbtReframing.insight}
                  </p>
                </div>
                <div className="text-[11px] text-[#2C1E16]/80 bg-[#FAF4EC] p-3 rounded-2xl border border-[#D8C9B9]">
                  💡 <strong>Reflection Question:</strong> {result.cbtReframing.exercisePrompt}
                </div>
              </div>

              {/* Card 2: 2-Minute Micro Action */}
              <div className="bg-white border-2 border-[#6E432A] rounded-3xl p-6 space-y-4 shadow-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-[#6E432A] text-white rounded-xl flex items-center justify-center">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-base text-[#2C1E16]">
                    2. 2-Minute Circuit Breaker
                  </h3>
                  <h4 className="text-xs font-bold text-[#6E432A] uppercase tracking-wider">
                    {result.microAction.title}
                  </h4>
                  <p className="text-xs text-[#2C1E16]/80 leading-relaxed font-medium">
                    {result.microAction.action}
                  </p>
                </div>
                <div className="text-[11px] text-[#2C1E16]/80 bg-[#EFE4D6] p-3 rounded-2xl">
                  ⚡ <strong>Why it cuts spirals:</strong> {result.microAction.whyItWorks}
                </div>
              </div>

              {/* Card 3: Hobby Pivot / Distraction */}
              <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 space-y-4 shadow-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-[#EFE4D6] rounded-xl flex items-center justify-center text-[#6E432A]">
                    <Palette className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-base text-[#2C1E16]">
                    3. Tactile / Hobby Distraction
                  </h3>
                  <h4 className="text-xs font-bold text-[#6E432A] uppercase tracking-wider">
                    {result.hobbyPivot.title}
                  </h4>
                  <p className="text-xs text-[#2C1E16]/80 leading-relaxed">
                    {result.hobbyPivot.activity}
                  </p>
                </div>
                <div className="text-[11px] text-[#2C1E16]/80 bg-[#FAF4EC] p-3 rounded-2xl border border-[#D8C9B9]">
                  🎨 <strong>Sensory Focus:</strong> {result.hobbyPivot.sensoryFocus}
                </div>
              </div>

              {/* Card 4: Grounding Mantra */}
              <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 space-y-4 shadow-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-[#EFE4D6] rounded-xl flex items-center justify-center text-[#6E432A]">
                    <Quote className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-base text-[#2C1E16]">
                    4. Reassuring Truth
                  </h3>
                  <blockquote className="text-sm font-medium text-[#6E432A] italic border-l-2 border-[#6E432A] pl-3 py-1">
                    "{result.groundingMantra}"
                  </blockquote>
                </div>
                <div className="text-[11px] text-[#2C1E16]/60 text-center">
                  Repeat this phrase out loud twice to anchor your mind.
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
