import React, { useState } from "react";
import { GROUNDING_TOOLS, CATEGORY_GAME_TOPICS } from "../data/groundingTechniques";
import { SessionLog } from "../types";
import { playSereneTone } from "../lib/audio";
import confetti from "canvas-confetti";
import {
  Eye,
  Flame,
  BrainCircuit,
  Zap,
  Palette,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Trash2,
  ArrowRight,
} from "lucide-react";

interface GroundingHubProps {
  onLogSession: (log: SessionLog) => void;
}

export const GroundingHub: React.FC<GroundingHubProps> = ({ onLogSession }) => {
  const [selectedToolId, setSelectedToolId] = useState<string>("54321-sensory");

  // ----------------------------------------------------
  // STATE: 5-4-3-2-1 Sensory Checklist
  // ----------------------------------------------------
  const [sensoryStep, setSensoryStep] = useState(0); // 0: See (5), 1: Touch (4), 2: Hear (3), 3: Smell (2), 4: Taste (1)
  const [sensoryInputs, setSensoryInputs] = useState<{ [key: string]: string[] }>({
    see: ["", "", "", "", ""],
    touch: ["", "", "", ""],
    hear: ["", "", ""],
    smell: ["", ""],
    taste: [""],
  });

  const sensoryConfig = [
    { key: "see", count: 5, label: "5 Things You Can SEE", desc: "Look around the room. Notice colors, shapes, light reflections, or details on objects." },
    { key: "touch", count: 4, label: "4 Things You Can FEEL", desc: "Notice physical textures: clothing on your skin, feet on the floor, phone in hand." },
    { key: "hear", count: 3, label: "3 Things You Can HEAR", desc: "Listen closely: hum of air conditioner, birds outside, breath entering lungs." },
    { key: "smell", count: 2, label: "2 Things You Can SMELL", desc: "Notice scents: fresh air, coffee, soap, perfume, or scent of your shirt." },
    { key: "taste", count: 1, label: "1 Thing You Can TASTE", desc: "Notice current taste in mouth or take a slow sip of water." },
  ];

  const handleSensoryInput = (stepKey: string, index: number, value: string) => {
    setSensoryInputs((prev) => {
      const arr = [...(prev[stepKey] || [])];
      arr[index] = value;
      return { ...prev, [stepKey]: arr };
    });
  };

  const handleSensoryNext = () => {
    playSereneTone(432 + sensoryStep * 20, 1.2, "inhale");
    if (sensoryStep < sensoryConfig.length - 1) {
      setSensoryStep(sensoryStep + 1);
    } else {
      // Completed 5-4-3-2-1!
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      onLogSession({
        id: "session-" + Date.now(),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "grounding",
        toolName: "5-4-3-2-1 Sensory Checklist",
        preAnxiety: 7,
        postAnxiety: 3,
        durationSeconds: 180,
      });
      setSensoryStep(5); // Complete screen
    }
  };

  const resetSensory = () => {
    setSensoryStep(0);
    setSensoryInputs({
      see: ["", "", "", "", ""],
      touch: ["", "", "", ""],
      hear: ["", "", ""],
      smell: ["", ""],
      taste: [""],
    });
  };

  // ----------------------------------------------------
  // STATE: Thought Unraveller & Dissolver
  // ----------------------------------------------------
  const [typedThought, setTypedThought] = useState("");
  const [isDissolving, setIsDissolving] = useState(false);
  const [dissolved, setDissolved] = useState(false);

  const handleDissolveThought = () => {
    if (!typedThought.trim()) return;
    setIsDissolving(true);
    playSereneTone(396, 2.0, "exhale");

    setTimeout(() => {
      setIsDissolving(false);
      setDissolved(true);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
      onLogSession({
        id: "session-" + Date.now(),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "grounding",
        toolName: "Thought Unraveller",
        preAnxiety: 8,
        postAnxiety: 4,
        durationSeconds: 120,
      });
    }, 2200);
  };

  const resetThoughtDissolver = () => {
    setTypedThought("");
    setIsDissolving(false);
    setDissolved(false);
  };

  // ----------------------------------------------------
  // STATE: A-Z Category Game
  // ----------------------------------------------------
  const [selectedCategory, setSelectedCategory] = useState(CATEGORY_GAME_TOPICS[0]);
  const [azAnswers, setAzAnswers] = useState<{ [letter: string]: string }>({});
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  const handleAZChange = (letter: string, text: string) => {
    setAzAnswers((prev) => ({ ...prev, [letter]: text }));
  };

  const filledCount = Object.values(azAnswers).filter((v) => typeof v === "string" && v.trim().length > 0).length;

  // ----------------------------------------------------
  // STATE: Physical Reset & Cold Water
  // ----------------------------------------------------
  const muscleSteps = [
    {
      title: "Cold Water Temperature Reset",
      instruction: "Splash cold water on your face or hold an ice cube in your palm for 15 seconds.",
      benefit: "Triggers the Mammalian Dive Reflex, immediately dropping heart rate.",
    },
    {
      title: "Shoulder Release",
      instruction: "Shrug your shoulders up to your ears as hard as you can for 5 seconds... now drop them completely.",
      benefit: "Releases trapped muscular tension in the upper trap muscles.",
    },
    {
      title: "Hand & Fist Clench",
      instruction: "Make tight fists with both hands. Hold for 5 seconds... now open your fingers wide.",
      benefit: "Diverts nervous energy into controlled physical release.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Tool Navigation Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {GROUNDING_TOOLS.map((t) => {
          const isSelected = selectedToolId === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSelectedToolId(t.id)}
              id={`grounding-tool-${t.id}`}
              className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? "bg-[#6E432A] border-[#6E432A] text-white shadow-xs"
                  : "bg-white border-[#D8C9B9] text-[#2C1E16]/80 hover:bg-[#EFE4D6]/60"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`p-2 rounded-xl ${
                    isSelected ? "bg-white/20 text-white" : "bg-[#EFE4D6] text-[#6E432A]"
                  }`}
                >
                  {t.id === "54321-sensory" && <Eye className="w-4 h-4" />}
                  {t.id === "thought-unravel" && <Flame className="w-4 h-4" />}
                  {t.id === "category-alphabet" && <BrainCircuit className="w-4 h-4" />}
                  {t.id === "physical-reset" && <Zap className="w-4 h-4" />}
                  {t.id === "color-spotter" && <Palette className="w-4 h-4" />}
                </div>
                <span className={`text-[10px] font-medium ${isSelected ? "text-white/80" : "text-[#2C1E16]/50"}`}>
                  {t.timeEstimate}
                </span>
              </div>
              <h4 className={`text-xs font-bold line-clamp-1 ${isSelected ? "text-white" : "text-[#2C1E16]"}`}>
                {t.title}
              </h4>
            </button>
          );
        })}
      </div>

      {/* Main Grounding Tool Workspace */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        {/* ---------------------------------------------------- */}
        {/* TOOL 1: 5-4-3-2-1 Sensory Checklist */}
        {/* ---------------------------------------------------- */}
        {selectedToolId === "54321-sensory" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#D8C9B9] pb-4 gap-3">
              <div>
                <span className="text-xs font-bold uppercase text-[#6E432A] tracking-[0.2em]">
                  Sensory Grounding
                </span>
                <h3 className="text-xl font-bold text-[#2C1E16] flex items-center gap-2">
                  5-4-3-2-1 Technique
                </h3>
              </div>
              <button
                onClick={resetSensory}
                id="btn-reset-sensory"
                className="text-xs text-[#2C1E16]/60 hover:text-[#6E432A] flex items-center gap-1.5 self-start sm:self-auto font-medium"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Exercise</span>
              </button>
            </div>

            {sensoryStep < 5 ? (
              <div className="space-y-6">
                {/* Step Indicator */}
                <div className="flex items-center gap-2">
                  {sensoryConfig.map((cfg, idx) => (
                    <div
                      key={cfg.key}
                      className={`flex-1 h-2 rounded-full transition-all ${
                        idx === sensoryStep
                          ? "bg-[#6E432A]"
                          : idx < sensoryStep
                          ? "bg-[#6E432A]/40"
                          : "bg-[#EFE4D6]"
                      }`}
                    />
                  ))}
                </div>

                {/* Step Instructions */}
                <div className="bg-[#EFE4D6]/70 border border-[#D8C9B9] p-5 rounded-2xl space-y-2">
                  <h4 className="text-lg font-bold text-[#6E432A]">
                    {sensoryConfig[sensoryStep].label}
                  </h4>
                  <p className="text-xs text-[#2C1E16]/80 leading-relaxed">
                    {sensoryConfig[sensoryStep].desc}
                  </p>
                </div>

                {/* Dynamic Inputs */}
                <div className="space-y-3">
                  {Array.from({ length: sensoryConfig[sensoryStep].count }).map((_, idx) => {
                    const currentKey = sensoryConfig[sensoryStep].key;
                    const val = sensoryInputs[currentKey]?.[idx] || "";
                    return (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-full bg-[#EFE4D6] text-[#6E432A] font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => handleSensoryInput(currentKey, idx, e.target.value)}
                          placeholder={`Item ${idx + 1} (e.g. ${
                            currentKey === "see" ? "Blue mug on desk" : currentKey === "touch" ? "Warm sweater fabric" : "Soft air breeze"
                          })`}
                          id={`sensory-input-${currentKey}-${idx}`}
                          className="flex-1 bg-[#FAF4EC] border border-[#D8C9B9] rounded-xl px-4 py-2.5 text-sm text-[#2C1E16] placeholder-[#2C1E16]/40 focus:outline-none focus:ring-2 focus:ring-[#6E432A]/20 focus:border-[#6E432A]"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={handleSensoryNext}
                    id="btn-sensory-next"
                    className="flex items-center gap-2 px-8 py-3 bg-[#6E432A] text-white font-bold rounded-full hover:bg-[#52311C] transition-all text-xs uppercase tracking-wider shadow-xs active:scale-95"
                  >
                    <span>
                      {sensoryStep === sensoryConfig.length - 1 ? "Complete Sensory Grounding" : "Next Sense"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-[#EFE4D6] text-[#6E432A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-[#2C1E16]">Mind Grounded Successfully</h3>
                <p className="text-xs text-[#2C1E16]/70 max-w-md mx-auto">
                  By engaging all 5 senses, you pulled your brain out of anxiety loops and back into the physical safety of your current environment.
                </p>
                <button
                  onClick={resetSensory}
                  id="btn-restart-sensory"
                  className="px-6 py-2.5 bg-[#EFE4D6] text-[#6E432A] font-bold uppercase tracking-wider rounded-full hover:bg-[#E5D5C3] transition-all text-xs"
                >
                  Do Again
                </button>
              </div>
            )}
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TOOL 2: Thought Unraveller & Dissolver */}
        {/* ---------------------------------------------------- */}
        {selectedToolId === "thought-unravel" && (
          <div className="space-y-6">
            <div className="border-b border-[#D8C9B9] pb-4">
              <span className="text-xs font-bold uppercase text-[#6E432A] tracking-[0.2em]">
                Cognitive Unravel
              </span>
              <h3 className="text-xl font-bold text-[#2C1E16] flex items-center gap-2">
                Thought Dissolver
              </h3>
              <p className="text-xs text-[#2C1E16]/70 mt-1">
                Type your spiraling thought here. Watching your words break apart physically signals to your brain that thoughts are not permanent facts.
              </p>
            </div>

            {!dissolved ? (
              <div className="space-y-4">
                <div className="relative">
                  <textarea
                    rows={4}
                    value={typedThought}
                    onChange={(e) => setTypedThought(e.target.value)}
                    placeholder="Type what is spiraling in your head..."
                    id="input-thought-dissolver"
                    disabled={isDissolving}
                    className={`w-full bg-[#FAF4EC] border border-[#D8C9B9] rounded-2xl p-4 text-sm text-[#2C1E16] placeholder-[#2C1E16]/40 focus:outline-none focus:ring-2 focus:ring-[#6E432A]/20 transition-all ${
                      isDissolving ? "animate-pulse blur-[1px] opacity-40 scale-95" : ""
                    }`}
                  />
                  {isDissolving && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold text-[#6E432A] tracking-widest animate-ping">
                        UNRAVELING...
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#2C1E16]/50">
                    {typedThought.length} characters typed
                  </span>
                  <button
                    onClick={handleDissolveThought}
                    disabled={!typedThought.trim() || isDissolving}
                    id="btn-dissolve-thought"
                    className="flex items-center gap-2 px-8 py-3 bg-[#6E432A] text-white font-bold rounded-full hover:bg-[#52311C] disabled:opacity-40 transition-all text-xs uppercase tracking-wider shadow-xs active:scale-95"
                  >
                    <Flame className="w-4 h-4" />
                    <span>Dissolve Thought</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[#EFE4D6]/70 border border-[#D8C9B9] p-6 rounded-3xl text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#6E432A] text-white mx-auto flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-[#2C1E16]">
                  Thought Transformed
                </h4>
                <p className="text-sm text-[#2C1E16] italic max-w-lg mx-auto bg-white p-4 rounded-2xl border border-[#D8C9B9]">
                  "This anxiety is just a temporary wave of adrenaline in my nervous system. It has passed through me before, and I remain safe."
                </p>
                <div className="pt-2">
                  <button
                    onClick={resetThoughtDissolver}
                    id="btn-dissolve-again"
                    className="px-6 py-2.5 bg-[#6E432A] text-white font-bold text-xs uppercase tracking-wider rounded-full hover:bg-[#52311C] transition-colors"
                  >
                    Unravel Another Thought
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TOOL 3: A-Z Category Focus Game */}
        {/* ---------------------------------------------------- */}
        {selectedToolId === "category-alphabet" && (
          <div className="space-y-6">
            <div className="border-b border-[#D8C9B9] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase text-[#6E432A] tracking-[0.2em]">
                  Cognitive Focus Game
                </span>
                <h3 className="text-xl font-bold text-[#2C1E16]">
                  A-Z Category Distraction
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  id="select-category-topic"
                  className="bg-[#EFE4D6] border border-[#D8C9B9] text-[#6E432A] font-bold text-xs rounded-full px-4 py-2 focus:outline-none"
                >
                  {CATEGORY_GAME_TOPICS.map((topic) => (
                    <option key={topic} value={topic} className="bg-white">
                      {topic}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="text-xs text-[#2C1E16]/70">
              Name something for each letter in the category{" "}
              <strong className="text-[#6E432A]">"{selectedCategory}"</strong>. This requires your language centers and forces the amygdala to step back.
            </p>

            <div className="flex justify-between items-center text-xs text-[#2C1E16]/70 font-medium">
              <span>Progress: {filledCount} / 26 letters</span>
              <button
                onClick={() => setAzAnswers({})}
                id="btn-clear-az"
                className="text-[#2C1E16]/50 hover:text-[#2C1E16] flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
              {alphabet.map((letter) => (
                <div
                  key={letter}
                  className="flex items-center gap-2 bg-[#FAF4EC] border border-[#D8C9B9] rounded-xl px-3 py-2"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#EFE4D6] text-[#6E432A] font-bold text-xs flex items-center justify-center shrink-0">
                    {letter}
                  </span>
                  <input
                    type="text"
                    value={azAnswers[letter] || ""}
                    onChange={(e) => handleAZChange(letter, e.target.value)}
                    placeholder={`e.g. ${letter === "A" ? "Apple pie" : letter === "B" ? "Brownie" : "Item..."}`}
                    id={`input-az-${letter}`}
                    className="w-full bg-transparent text-xs text-[#2C1E16] placeholder-[#2C1E16]/40 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TOOL 4: Physical Reset & Cold Water */}
        {/* ---------------------------------------------------- */}
        {selectedToolId === "physical-reset" && (
          <div className="space-y-6">
            <div className="border-b border-[#D8C9B9] pb-4">
              <span className="text-xs font-bold uppercase text-[#6E432A] tracking-[0.2em]">
                Physical Circuit Breaker
              </span>
              <h3 className="text-xl font-bold text-[#2C1E16]">
                Nervous System Physical Shock
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {muscleSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#D8C9B9] p-5 rounded-2xl space-y-3 flex flex-col justify-between shadow-xs"
                >
                  <div className="space-y-2">
                    <span className="w-7 h-7 rounded-lg bg-[#EFE4D6] text-[#6E432A] font-bold text-xs flex items-center justify-center">
                      0{idx + 1}
                    </span>
                    <h4 className="font-bold text-sm text-[#2C1E16]">{step.title}</h4>
                    <p className="text-xs text-[#2C1E16]/80 leading-relaxed">{step.instruction}</p>
                  </div>
                  <div className="pt-2 border-t border-[#D8C9B9] text-[11px] text-[#6E432A] font-medium">
                    💡 {step.benefit}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TOOL 5: Color & Texture Hunt */}
        {/* ---------------------------------------------------- */}
        {selectedToolId === "color-spotter" && (
          <div className="space-y-6">
            <div className="border-b border-[#D8C9B9] pb-4">
              <span className="text-xs font-bold uppercase text-[#6E432A] tracking-[0.2em]">
                Visual Scan
              </span>
              <h3 className="text-xl font-bold text-[#2C1E16]">
                Color & Texture Object Hunt
              </h3>
            </div>

            <p className="text-xs text-[#2C1E16]/70">
              Look around your immediate surroundings right now. Touch or point to the following items:
            </p>

            <div className="space-y-3">
              {[
                "Find 3 objects that are BLUE or GREEN",
                "Touch 2 items with completely different textures (e.g., smooth metal vs. rough fabric)",
                "Spot 1 item in the room that makes you feel happy or comfortable",
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#FAF4EC] border border-[#D8C9B9] flex items-center gap-3 text-sm text-[#2C1E16]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#6E432A] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
