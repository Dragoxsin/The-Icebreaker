import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DecisionMatrixResult, SessionLog } from "../types";
import confetti from "canvas-confetti";
import {
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Award,
} from "lucide-react";

interface DecisionMatrixProps {
  onSaveToToolkit?: (result: DecisionMatrixResult) => void;
  onLogSession: (log: SessionLog) => void;
}

const PRESET_DILEMMAS = [
  {
    title: "Speak Up vs Stay Silent",
    dilemma: "Should I raise my concern in the team meeting now or stay quiet and send an email later?",
    optA: "Speak Up in Meeting Now",
    optB: "Stay Quiet & Send Email Later",
  },
  {
    title: "Accept vs Decline Request",
    dilemma: "Should I agree to take on this extra project or politely decline to protect my capacity?",
    optA: "Politely Decline & Protect Capacity",
    optB: "Say Yes & Over-commit",
  },
  {
    title: "Immediate Action vs Sleep On It",
    dilemma: "Should I make a firm choice today or wait 24 hours before deciding?",
    optA: "Make Firm Decision Right Now",
    optB: "Pause & Sleep On It 24 Hours",
  },
];

export const DecisionMatrix: React.FC<DecisionMatrixProps> = ({ onLogSession }) => {
  const [dilemmaText, setDilemmaText] = useState("");
  const [optionA, setOptionA] = useState("Option A: Take Direct Action");
  const [optionB, setOptionB] = useState("Option B: Avoid / Postpone");

  // Ratings for Option A
  const [optAComfort, setOptAComfort] = useState(4);
  const [optAPeace, setOptAPeace] = useState(9);
  const [optAWorstCase, setOptAWorstCase] = useState("Mild temporary awkwardness for 5 minutes.");
  const [optABestCase, setOptABestCase] = useState("Clear resolution and sense of relief.");
  const [optAValues, setOptAValues] = useState<"Fear-Driven" | "Growth & Values">("Growth & Values");
  const [optAToll, setOptAToll] = useState(3);

  // Ratings for Option B
  const [optBComfort, setOptBComfort] = useState(8);
  const [optBPeace, setOptBPeace] = useState(3);
  const [optBWorstCase, setOptBWorstCase] = useState("Ongoing anxiety spiral for days.");
  const [optBBestCase, setOptBBestCase] = useState("No immediate confrontation today.");
  const [optBValues, setOptBValues] = useState<"Fear-Driven" | "Growth & Values">("Fear-Driven");
  const [optBToll, setOptBToll] = useState(8);

  const [isLoading, setIsLoading] = useState(false);
  const [matrixResult, setMatrixResult] = useState<DecisionMatrixResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSelectPreset = (preset: typeof PRESET_DILEMMAS[0]) => {
    setDilemmaText(preset.dilemma);
    setOptionA(preset.optA);
    setOptionB(preset.optB);
  };

  const calculateScore = (peace: number, values: string, toll: number) => {
    const valuesBonus = values === "Growth & Values" ? 3 : 0;
    const score = peace * 1.5 + valuesBonus - toll * 0.8;
    return Math.max(1, Math.min(10, Math.round(score * 10) / 10));
  };

  const handleGenerateDecisionAI = async () => {
    if (!dilemmaText.trim()) return;

    setIsLoading(true);

    try {
      const response = await fetch("/api/decision-matrix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dilemma: dilemmaText,
          optionA: {
            title: optionA,
            shortTermComfort: optAComfort,
            longTermPeace: optAPeace,
            worstCase: optAWorstCase,
            bestCase: optABestCase,
            valuesAlignment: optAValues,
            emotionalToll: optAToll,
          },
          optionB: {
            title: optionB,
            shortTermComfort: optBComfort,
            longTermPeace: optBPeace,
            worstCase: optBWorstCase,
            bestCase: optBBestCase,
            valuesAlignment: optBValues,
            emotionalToll: optBToll,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to analyze decision matrix.");
      }

      const data = await response.json();
      setMatrixResult(data);
      confetti({ particleCount: 40, spread: 70, origin: { y: 0.6 } });

      onLogSession({
        id: "session-" + Date.now(),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "decision-matrix",
        toolName: "Firm Decision Comparison",
        preAnxiety: 8,
        postAnxiety: 3,
        durationSeconds: 180,
      });
    } catch (err: any) {
      console.error("Decision matrix fallback:", err);

      const scoreA = calculateScore(optAPeace, optAValues, optAToll);
      const scoreB = calculateScore(optBPeace, optBValues, optBToll);
      const winner = scoreA >= scoreB ? optionA : optionB;

      const fallbackResult: DecisionMatrixResult = {
        id: "decision-" + Date.now(),
        createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        dilemma: dilemmaText,
        options: [
          {
            id: "opt-a",
            title: optionA,
            shortTermComfort: optAComfort,
            longTermPeace: optAPeace,
            bestCase: optABestCase,
            worstCase: optAWorstCase,
            valuesAlignment: optAValues,
            emotionalToll: optAToll,
            proPoints: ["High long-term peace", "Driven by personal values"],
            conPoints: ["Requires short-term courage"],
            netScore: scoreA,
          },
          {
            id: "opt-b",
            title: optionB,
            shortTermComfort: optBComfort,
            longTermPeace: optBPeace,
            bestCase: optBBestCase,
            worstCase: optBWorstCase,
            valuesAlignment: optBValues,
            emotionalToll: optBToll,
            proPoints: ["Easy short-term comfort"],
            conPoints: ["Prolongs internal anxiety loop"],
            netScore: scoreB,
          },
        ],
        verdict: {
          recommendedOptionTitle: winner,
          headline: `Commit to "${winner}" to break analysis paralysis.`,
          reasoning: `Based on your evaluation, "${winner}" scores highest in long-term peace and aligns with your core values. While it may require brief courage, it eliminates prolonged overthinking.`,
          clarityMantra: "A good decision made now is infinitely better than a perfect decision postponed forever.",
        },
      };

      setMatrixResult(fallbackResult);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMatrix = () => {
    if (!matrixResult) return;
    const text = `[Firm Decision Comparison Matrix]
Dilemma: ${matrixResult.dilemma}

VERDICT: ${matrixResult.verdict.headline}
Reasoning: ${matrixResult.verdict.reasoning}
Mantra: ${matrixResult.verdict.clarityMantra}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title Header */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-8 shadow-xs text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#6E432A] block">
          Break Analysis Paralysis
        </span>
        <h2 className="text-2xl sm:text-3xl font-light text-[#2C1E16]">
          Firm Decision Comparison Matrix
        </h2>
        <p className="text-xs text-[#2C1E16]/75 leading-relaxed">
          Overthinking multiplies options in your head. Put your choices into a structured comparison table to evaluate reality vs fear and make a firm commitment.
        </p>
      </div>

      {/* Preset Dilemmas */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 shadow-xs space-y-4">
        <label className="text-xs font-bold uppercase tracking-wider text-[#6E432A] block">
          Select Common Decision Dilemma Preset:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PRESET_DILEMMAS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectPreset(p)}
              id={`btn-preset-dilemma-${idx}`}
              className={`p-4 rounded-2xl border text-left transition-all space-y-1 ${
                dilemmaText === p.dilemma
                  ? "bg-[#EFE4D6] border-2 border-[#6E432A]"
                  : "bg-[#FAF4EC] border-[#D8C9B9] hover:bg-[#EFE4D6]/50"
              }`}
            >
              <h4 className="text-xs font-bold text-[#2C1E16]">{p.title}</h4>
              <p className="text-[11px] text-[#2C1E16]/70 line-clamp-2">{p.dilemma}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Input Dilemma & Options */}
      <div className="bg-white border-2 border-[#6E432A] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-[#6E432A]">
            1. What decision dilemma are you facing?
          </label>
          <input
            type="text"
            value={dilemmaText}
            onChange={(e) => setDilemmaText(e.target.value)}
            placeholder="e.g. 'Should I accept the new job offer or stay at my comfortable current role?'"
            id="input-decision-dilemma"
            className="w-full bg-[#FAF4EC] border border-[#D8C9B9] rounded-2xl p-4 text-sm text-[#2C1E16] focus:outline-none focus:ring-2 focus:ring-[#6E432A]/20 focus:border-[#6E432A]"
          />
        </div>

        {/* Options Input Titles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#2C1E16] uppercase tracking-wider">
              Option A Name:
            </label>
            <input
              type="text"
              value={optionA}
              onChange={(e) => setOptionA(e.target.value)}
              id="input-option-a-title"
              className="w-full bg-[#FAF4EC] border border-[#D8C9B9] rounded-xl p-3 text-xs font-bold text-[#2C1E16]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#2C1E16] uppercase tracking-wider">
              Option B Name:
            </label>
            <input
              type="text"
              value={optionB}
              onChange={(e) => setOptionB(e.target.value)}
              id="input-option-b-title"
              className="w-full bg-[#FAF4EC] border border-[#D8C9B9] rounded-xl p-3 text-xs font-bold text-[#2C1E16]"
            />
          </div>
        </div>

        {/* Comparison Evaluation Matrix Table */}
        <div className="space-y-4 pt-4 border-t border-[#D8C9B9]">
          <h3 className="text-sm font-bold text-[#6E432A] uppercase tracking-wider">
            2. Evaluate Comparison Dimensions:
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-[#D8C9B9] bg-[#EFE4D6]">
                  <th className="p-3 font-bold text-[#2C1E16] w-1/3">Evaluation Metric</th>
                  <th className="p-3 font-bold text-[#6E432A]">{optionA}</th>
                  <th className="p-3 font-bold text-[#2C1E16]">{optionB}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8C9B9]">
                {/* Row 1: Short-Term Comfort */}
                <tr>
                  <td className="p-3 font-bold text-[#2C1E16]">
                    Short-Term Comfort (1-10)
                    <p className="text-[10px] font-normal text-[#2C1E16]/60">How easy feels right now?</p>
                  </td>
                  <td className="p-3">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={optAComfort}
                      onChange={(e) => setOptAComfort(Number(e.target.value))}
                      className="accent-[#6E432A] w-24"
                    />
                    <span className="ml-2 font-bold">{optAComfort}/10</span>
                  </td>
                  <td className="p-3">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={optBComfort}
                      onChange={(e) => setOptBComfort(Number(e.target.value))}
                      className="accent-[#6E432A] w-24"
                    />
                    <span className="ml-2 font-bold">{optBComfort}/10</span>
                  </td>
                </tr>

                {/* Row 2: Long-Term Peace */}
                <tr>
                  <td className="p-3 font-bold text-[#2C1E16]">
                    Long-Term Peace (1-10)
                    <p className="text-[10px] font-normal text-[#2C1E16]/60">Serves future self in 6 months?</p>
                  </td>
                  <td className="p-3">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={optAPeace}
                      onChange={(e) => setOptAPeace(Number(e.target.value))}
                      className="accent-[#6E432A] w-24"
                    />
                    <span className="ml-2 font-bold text-[#6E432A]">{optAPeace}/10</span>
                  </td>
                  <td className="p-3">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={optBPeace}
                      onChange={(e) => setOptBPeace(Number(e.target.value))}
                      className="accent-[#6E432A] w-24"
                    />
                    <span className="ml-2 font-bold text-[#6E432A]">{optBPeace}/10</span>
                  </td>
                </tr>

                {/* Row 3: Driver Alignment */}
                <tr>
                  <td className="p-3 font-bold text-[#2C1E16]">
                    Primary Motivation
                    <p className="text-[10px] font-normal text-[#2C1E16]/60">Fear-driven vs Value-driven?</p>
                  </td>
                  <td className="p-3">
                    <select
                      value={optAValues}
                      onChange={(e) => setOptAValues(e.target.value as any)}
                      className="bg-white border border-[#D8C9B9] rounded-lg p-1 text-xs font-semibold text-[#6E432A]"
                    >
                      <option value="Growth & Values">Growth & Values</option>
                      <option value="Fear-Driven">Fear / Avoidance</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      value={optBValues}
                      onChange={(e) => setOptBValues(e.target.value as any)}
                      className="bg-white border border-[#D8C9B9] rounded-lg p-1 text-xs font-semibold text-[#2C1E16]"
                    >
                      <option value="Fear-Driven">Fear / Avoidance</option>
                      <option value="Growth & Values">Growth & Values</option>
                    </select>
                  </td>
                </tr>

                {/* Row 4: Worst-Case Reality Check */}
                <tr>
                  <td className="p-3 font-bold text-[#2C1E16]">
                    Worst-Case Reality Check
                    <p className="text-[10px] font-normal text-[#2C1E16]/60">What actually happens if it fails?</p>
                  </td>
                  <td className="p-3">
                    <input
                      type="text"
                      value={optAWorstCase}
                      onChange={(e) => setOptAWorstCase(e.target.value)}
                      className="w-full bg-[#FAF4EC] border border-[#D8C9B9] rounded-lg p-2 text-[11px]"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="text"
                      value={optBWorstCase}
                      onChange={(e) => setOptBWorstCase(e.target.value)}
                      className="w-full bg-[#FAF4EC] border border-[#D8C9B9] rounded-lg p-2 text-[11px]"
                    />
                  </td>
                </tr>

                {/* Row 5: Emotional Toll */}
                <tr>
                  <td className="p-3 font-bold text-[#2C1E16]">
                    Ongoing Emotional Toll
                    <p className="text-[10px] font-normal text-[#2C1E16]/60">Mental energy wasted overthinking?</p>
                  </td>
                  <td className="p-3">
                    <span className="font-bold text-rose-700">{optAToll}/10</span>
                  </td>
                  <td className="p-3">
                    <span className="font-bold text-rose-700">{optBToll}/10</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerateDecisionAI}
          disabled={!dilemmaText.trim() || isLoading}
          id="btn-analyze-decision-matrix"
          className="w-full py-4 bg-[#6E432A] text-white font-bold rounded-full hover:bg-[#52311C] disabled:opacity-40 transition-colors shadow-xs text-xs uppercase tracking-wider flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Analyzing Decision Clarity...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate AI Firm Decision Verdict</span>
            </>
          )}
        </button>
      </div>

      {/* Decision Verdict Result Card */}
      <AnimatePresence>
        {matrixResult && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="bg-white border-2 border-[#6E432A] rounded-3xl p-6 sm:p-10 shadow-sm space-y-6"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#D8C9B9] pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-[#EFE4D6] text-[#6E432A]">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#6E432A]">
                    Firm Decision Verdict
                  </span>
                  <h3 className="text-lg font-bold text-[#2C1E16]">
                    Recommended Path: {matrixResult.verdict.recommendedOptionTitle}
                  </h3>
                </div>
              </div>

              <button
                onClick={handleCopyMatrix}
                id="btn-copy-decision-matrix"
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#EFE4D6] text-[#2C1E16] hover:bg-[#E5D5C3] transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#6E432A]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied Verdict" : "Copy Verdict"}</span>
              </button>
            </div>

            {/* Verdict Headline & Reasoning */}
            <div className="bg-[#EFE4D6]/70 border border-[#6E432A]/30 p-6 rounded-2xl space-y-3">
              <h4 className="text-base font-bold text-[#2C1E16]">
                "{matrixResult.verdict.headline}"
              </h4>
              <p className="text-xs text-[#2C1E16]/80 leading-relaxed font-medium">
                {matrixResult.verdict.reasoning}
              </p>
            </div>

            {/* Clarity Mantra */}
            <div className="bg-[#FAF4EC] border border-[#D8C9B9] p-5 rounded-2xl text-center space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#6E432A]">
                Grounding Decision Truth
              </span>
              <p className="text-sm font-semibold italic text-[#6E432A]">
                "{matrixResult.verdict.clarityMantra}"
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
