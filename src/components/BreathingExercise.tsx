import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BREATHING_PATTERNS } from "../data/groundingTechniques";
import { BreathingPattern, SessionLog } from "../types";
import { playSereneTone } from "../lib/audio";
import confetti from "canvas-confetti";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Sparkles,
  Info,
  Clock,
} from "lucide-react";

interface BreathingExerciseProps {
  onLogSession: (log: SessionLog) => void;
}

type Phase = "inhale" | "hold1" | "exhale" | "hold2" | "idle";

export const BreathingExercise: React.FC<BreathingExerciseProps> = ({
  onLogSession,
}) => {
  const [selectedPattern, setSelectedPattern] = useState<BreathingPattern>(
    BREATHING_PATTERNS[0]
  );
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [currentCycle, setCurrentCycle] = useState(1);
  const [targetCycles, setTargetCycles] = useState(4);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalSecondsElapsed, setTotalSecondsElapsed] = useState(0);

  // Post session feedback modal
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [preAnxietyLevel, setPreAnxietyLevel] = useState(7);
  const [postAnxietyLevel, setPostAnxietyLevel] = useState(3);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sound trigger helper
  const triggerSound = (currentPhase: Phase) => {
    if (!soundEnabled) return;
    if (currentPhase === "inhale") playSereneTone(432, 1.8, "inhale");
    else if (currentPhase === "hold1" || currentPhase === "hold2")
      playSereneTone(528, 1.5, "hold");
    else if (currentPhase === "exhale") playSereneTone(396, 2.0, "exhale");
  };

  // Start breathing cycle
  const handleStart = () => {
    setIsActive(true);
    setPhase("inhale");
    setSecondsRemaining(selectedPattern.inhale);
    setTotalSecondsElapsed(0);
    setCurrentCycle(1);
    triggerSound("inhale");
  };

  const handlePause = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleReset = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase("idle");
    setSecondsRemaining(0);
    setCurrentCycle(1);
    setTotalSecondsElapsed(0);
  };

  // Timer loop logic
  useEffect(() => {
    if (!isActive) return;

    timerRef.current = setInterval(() => {
      setTotalSecondsElapsed((prev) => prev + 1);

      setSecondsRemaining((prev) => {
        if (prev > 1) {
          return prev - 1;
        }

        // Phase finished, transition to next phase
        let nextPhase: Phase = "idle";
        let nextDuration = 0;

        if (phase === "inhale") {
          if (selectedPattern.hold1 > 0) {
            nextPhase = "hold1";
            nextDuration = selectedPattern.hold1;
          } else {
            nextPhase = "exhale";
            nextDuration = selectedPattern.exhale;
          }
        } else if (phase === "hold1") {
          nextPhase = "exhale";
          nextDuration = selectedPattern.exhale;
        } else if (phase === "exhale") {
          if (selectedPattern.hold2 > 0) {
            nextPhase = "hold2";
            nextDuration = selectedPattern.hold2;
          } else {
            // End of full breath cycle
            if (currentCycle >= targetCycles) {
              // Session complete!
              setIsActive(false);
              setPhase("idle");
              playSereneTone(528, 2.5, "complete");
              confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
              setShowFeedbackModal(true);
              return 0;
            } else {
              setCurrentCycle((c) => c + 1);
              nextPhase = "inhale";
              nextDuration = selectedPattern.inhale;
            }
          }
        } else if (phase === "hold2") {
          if (currentCycle >= targetCycles) {
            setIsActive(false);
            setPhase("idle");
            playSereneTone(528, 2.5, "complete");
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
            setShowFeedbackModal(true);
            return 0;
          } else {
            setCurrentCycle((c) => c + 1);
            nextPhase = "inhale";
            nextDuration = selectedPattern.inhale;
          }
        }

        setPhase(nextPhase);
        triggerSound(nextPhase);
        return nextDuration;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, phase, currentCycle, targetCycles, selectedPattern, soundEnabled]);

  // Submit post-session feedback
  const handleSaveFeedback = () => {
    onLogSession({
      id: "session-" + Date.now(),
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      type: "breathing",
      toolName: selectedPattern.name,
      preAnxiety: preAnxietyLevel,
      postAnxiety: postAnxietyLevel,
      durationSeconds: totalSecondsElapsed || targetCycles * 16,
    });
    setShowFeedbackModal(false);
  };

  // Get current scale & prompt message for animation
  const getPhaseConfig = () => {
    switch (phase) {
      case "inhale":
        return {
          text: selectedPattern.isDoubleInhale ? "Inhale Deeply (2 Step)" : "Inhale Quietly...",
          scale: 1.35,
          color: "from-[#6E432A] to-[#52311C]",
          glow: "rgba(110, 67, 42, 0.3)",
        };
      case "hold1":
        return {
          text: "Hold Breath...",
          scale: 1.35,
          color: "from-[#52311C] to-[#2C1E16]",
          glow: "rgba(82, 49, 28, 0.3)",
        };
      case "exhale":
        return {
          text: "Exhale Slowly...",
          scale: 1.0,
          color: "from-[#6E432A] to-[#8C5338]",
          glow: "rgba(110, 67, 42, 0.2)",
        };
      case "hold2":
        return {
          text: "Pause Empty...",
          scale: 1.0,
          color: "from-[#8C5338] to-[#A05A2C]",
          glow: "rgba(140, 83, 56, 0.2)",
        };
      default:
        return {
          text: "Ready to begin",
          scale: 1.0,
          color: "from-[#6E432A] to-[#52311C]",
          glow: "rgba(110, 67, 42, 0.2)",
        };
    }
  };

  const phaseConfig = getPhaseConfig();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Pattern Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {BREATHING_PATTERNS.map((p) => {
          const isSelected = selectedPattern.id === p.id;
          return (
            <button
              key={p.id}
              onClick={() => {
                if (isActive) handleReset();
                setSelectedPattern(p);
              }}
              id={`breathing-pattern-${p.id}`}
              className={`text-left p-4 rounded-3xl border transition-all relative overflow-hidden group ${
                isSelected
                  ? "bg-white border-2 border-[#6E432A] shadow-xs"
                  : "bg-white border border-[#D8C9B9] hover:bg-[#EFE4D6]/50"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#6E432A]">
                  {p.inhale}-{p.hold1}-{p.exhale}-{p.hold2}
                </span>
                {isSelected && (
                  <CheckCircle2 className="w-4 h-4 text-[#6E432A]" />
                )}
              </div>
              <h3 className="font-semibold text-sm text-[#2C1E16] group-hover:text-[#6E432A] transition-colors">
                {p.name}
              </h3>
              <p className="text-xs text-[#2C1E16]/75 mt-1 line-clamp-2 leading-relaxed">
                {p.tagline}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Breathing Circle Stage */}
      <div className="bg-white border-2 border-[#6E432A] rounded-3xl p-6 sm:p-10 flex flex-col items-center justify-center relative overflow-hidden shadow-xs">
        {/* Header Information Bar */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 mb-8 z-10 border-b border-[#D8C9B9] pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#6E432A]">
              Guided Breathing
            </span>
            <h2 className="text-xl font-semibold text-[#2C1E16] flex items-center gap-2">
              {selectedPattern.name}
            </h2>
          </div>

          <div className="flex items-center gap-3 bg-[#EFE4D6] border border-[#D8C9B9] rounded-full px-4 py-1.5 text-xs text-[#2C1E16]">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#6E432A]" />
              <span className="font-medium">Cycles:</span>
              <select
                value={targetCycles}
                onChange={(e) => setTargetCycles(Number(e.target.value))}
                disabled={isActive}
                id="select-target-cycles"
                className="bg-transparent text-[#6E432A] font-bold focus:outline-none border-b border-[#6E432A] px-1"
              >
                <option value={3} className="bg-white">3 Cycles</option>
                <option value={4} className="bg-white">4 Cycles</option>
                <option value={6} className="bg-white">6 Cycles</option>
                <option value={10} className="bg-white">10 Cycles</option>
              </select>
            </div>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              id="button-toggle-sound"
              className="p-1 rounded-full hover:bg-white text-[#2C1E16] hover:text-[#6E432A] transition-colors"
              title={soundEnabled ? "Mute audio cues" : "Enable audio cues"}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#6E432A]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Breathing Visualizer Canvas */}
        <div className="relative my-6 sm:my-10 flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72">
          {/* Outermost Pulsing Ring */}
          <motion.div
            animate={{
              scale: isActive ? phaseConfig.scale + 0.15 : 1,
              opacity: isActive ? 0.25 : 0.1,
            }}
            transition={{
              duration: secondsRemaining || 4,
              ease: "easeInOut",
            }}
            className="absolute inset-0 rounded-full bg-[#6E432A] blur-xl pointer-events-none"
          />

          {/* Secondary Concentric Ripple */}
          <motion.div
            animate={{
              scale: isActive ? phaseConfig.scale * 1.1 : 1,
            }}
            transition={{
              duration: secondsRemaining || 4,
              ease: "easeInOut",
            }}
            className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-[#6E432A]/20 bg-[#EFE4D6]/50"
          />

          {/* Core Breathing Orb */}
          <motion.div
            animate={{
              scale: isActive ? phaseConfig.scale : 1,
            }}
            transition={{
              duration: secondsRemaining || 4,
              ease: "easeInOut",
            }}
            className={`w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-[#6E432A] text-white shadow-md flex flex-col items-center justify-center p-4 text-center z-10 transition-colors`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="flex flex-col items-center"
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/80 mb-1">
                  {phase === "idle" ? "Breathing" : phase.toUpperCase()}
                </span>

                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {phaseConfig.text}
                </h3>

                {isActive && (
                  <span className="text-2xl font-black text-white mt-1 font-mono">
                    {secondsRemaining}s
                  </span>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Cycle & Progress Bar */}
        {isActive && (
          <div className="w-full max-w-md z-10 space-y-2 mb-6">
            <div className="flex justify-between text-xs text-[#2C1E16]/70 font-medium">
              <span>Cycle {currentCycle} of {targetCycles}</span>
              <span>Total: {totalSecondsElapsed}s</span>
            </div>
            <div className="w-full bg-[#EFE4D6] h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#6E432A] h-full transition-all duration-300"
                style={{
                  width: `${((currentCycle - 1 + (selectedPattern.inhale - secondsRemaining) / selectedPattern.inhale) / targetCycles) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-4 z-10">
          {!isActive ? (
            <button
              onClick={handleStart}
              id="breathing-start-btn"
              className="flex items-center gap-2 px-8 py-3 bg-[#6E432A] text-white font-bold rounded-full shadow-xs hover:bg-[#52311C] active:scale-95 transition-all text-xs uppercase tracking-wider"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{phase === "idle" ? "Inhale Now" : "Resume"}</span>
            </button>
          ) : (
            <button
              onClick={handlePause}
              id="breathing-pause-btn"
              className="flex items-center gap-2 px-8 py-3 bg-[#EFE4D6] text-[#2C1E16] font-bold rounded-full hover:bg-[#E5D5C3] active:scale-95 transition-all text-xs uppercase tracking-wider"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          )}

          {(isActive || phase !== "idle") && (
            <button
              onClick={handleReset}
              id="breathing-reset-btn"
              className="flex items-center gap-2 px-5 py-3 bg-[#FAF4EC] text-[#2C1E16]/80 border border-[#D8C9B9] font-bold rounded-full hover:bg-[#EFE4D6] active:scale-95 transition-all text-xs uppercase tracking-wider"
              title="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Benefits Explainer Note */}
        <div className="mt-8 pt-4 border-t border-[#D8C9B9] max-w-lg text-center text-xs text-[#2C1E16]/75 flex items-center justify-center gap-2">
          <Info className="w-4 h-4 text-[#6E432A] shrink-0" />
          <span>{selectedPattern.benefits}</span>
        </div>
      </div>

      {/* Post Session Feedback Modal */}
      <AnimatePresence>
        {showFeedbackModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#2C1E16]/60 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-[#2C1E16] space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#EFE4D6] mx-auto flex items-center justify-center text-[#6E432A] mb-2">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#2C1E16]">
                  Session Completed!
                </h3>
                <p className="text-xs text-[#2C1E16]/70">
                  You completed {targetCycles} cycles of {selectedPattern.name}. How is your anxiety feeling right now?
                </p>
              </div>

              <div className="space-y-4 bg-[#FAF4EC] border border-[#D8C9B9] p-4 rounded-2xl">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-[#2C1E16]/70">Anxiety Before Session:</span>
                    <span className="text-rose-700 font-bold">{preAnxietyLevel} / 10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={preAnxietyLevel}
                    onChange={(e) => setPreAnxietyLevel(Number(e.target.value))}
                    id="slider-pre-anxiety"
                    className="w-full accent-rose-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-[#2C1E16]/70">Anxiety Right Now:</span>
                    <span className="text-[#6E432A] font-bold">{postAnxietyLevel} / 10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={postAnxietyLevel}
                    onChange={(e) => setPostAnxietyLevel(Number(e.target.value))}
                    id="slider-post-anxiety"
                    className="w-full accent-[#6E432A]"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveFeedback}
                id="btn-save-breathing-feedback"
                className="w-full py-3 bg-[#6E432A] text-white font-bold rounded-full hover:bg-[#52311C] transition-all text-xs uppercase tracking-wider shadow-xs"
              >
                Log Session & Continue
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
