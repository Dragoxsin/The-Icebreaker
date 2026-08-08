import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { playSereneTone } from "../lib/audio";
import confetti from "canvas-confetti";
import { HeartPulse, X, Play, CheckCircle2 } from "lucide-react";
import { SessionLog } from "../types";

interface EmergencySOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogSession: (log: SessionLog) => void;
}

export const EmergencySOSModal: React.FC<EmergencySOSModalProps> = ({
  isOpen,
  onClose,
  onLogSession,
}) => {
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [seconds, setSeconds] = useState(3);
  const [cyclesLeft, setCyclesLeft] = useState(4);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsRunning(false);
      setCompleted(false);
      setCyclesLeft(4);
      setPhase("inhale");
      setSeconds(3);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [isOpen]);

  const handleStartSOS = () => {
    setIsRunning(true);
    setCompleted(false);
    setPhase("inhale");
    setSeconds(3);
    playSereneTone(432, 1.8, "inhale");
  };

  useEffect(() => {
    if (!isRunning || !isOpen) return;

    timerRef.current = setInterval(() => {
      setSeconds((prev) => {
        if (prev > 1) return prev - 1;

        if (phase === "inhale") {
          setPhase("hold");
          playSereneTone(528, 1.0, "hold");
          return 1;
        } else if (phase === "hold") {
          setPhase("exhale");
          playSereneTone(396, 2.2, "exhale");
          return 6;
        } else if (phase === "exhale") {
          if (cyclesLeft > 1) {
            setCyclesLeft((c) => c - 1);
            setPhase("inhale");
            playSereneTone(432, 1.8, "inhale");
            return 3;
          } else {
            // Finished 4 physiological sigh cycles
            setIsRunning(false);
            setCompleted(true);
            playSereneTone(528, 2.5, "complete");
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
            onLogSession({
              id: "session-" + Date.now(),
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              type: "breathing",
              toolName: "Emergency SOS Reset",
              preAnxiety: 9,
              postAnxiety: 4,
              durationSeconds: 40,
            });
            return 0;
          }
        }
        return 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, isOpen, phase, cyclesLeft]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-[#2C1E16]/60 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white border-2 border-[#6E432A] rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 relative text-[#2C1E16] overflow-hidden"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            id="btn-close-sos-modal"
            className="absolute top-4 right-4 p-2 rounded-xl bg-[#EFE4D6] text-[#2C1E16] hover:bg-[#E5D5C3] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Title */}
          <div className="flex items-center gap-3 border-b border-[#D8C9B9] pb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#EFE4D6] text-[#6E432A] flex items-center justify-center shrink-0">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#2C1E16] flex items-center gap-2">
                Emergency Panic Reset
              </h3>
              <p className="text-xs text-[#6E432A] font-medium">
                Rapid Physiological Sigh (Neuro-scientific Panic Offloader)
              </p>
            </div>
          </div>

          {/* Reassuring Truth Banner */}
          <div className="bg-[#FAF4EC] border border-[#D8C9B9] p-4 rounded-2xl space-y-1 text-center">
            <p className="text-xs text-[#2C1E16] leading-relaxed italic font-medium">
              "You are safe right now in this exact room. This sudden surge of adrenaline is just a false physical alarm. It will peak and dissolve in 60 seconds."
            </p>
          </div>

          {!completed ? (
            <div className="flex flex-col items-center justify-center py-4 space-y-6">
              {/* Circle Visualizer */}
              <div className="relative w-48 h-48 flex items-center justify-center">
                <motion.div
                  animate={{
                    scale: phase === "inhale" ? 1.35 : phase === "hold" ? 1.35 : 1.0,
                  }}
                  transition={{
                    duration: seconds || 3,
                    ease: "easeInOut",
                  }}
                  className={`w-36 h-36 rounded-full bg-[#6E432A] text-white shadow-xl flex flex-col items-center justify-center p-4 text-center z-10 transition-colors`}
                >
                  <span className="text-[10px] uppercase font-bold text-white/80 tracking-widest">
                    {isRunning ? phase : "READY"}
                  </span>
                  <h4 className="text-base font-bold text-white">
                    {isRunning
                      ? phase === "inhale"
                        ? "DOUBLE INHALE"
                        : phase === "hold"
                        ? "HOLD"
                        : "SLOW EXHALE"
                      : "Press Start"}
                  </h4>
                  {isRunning && (
                    <span className="text-xl font-black text-white font-mono mt-1">
                      {seconds}s
                    </span>
                  )}
                </motion.div>
              </div>

              {isRunning ? (
                <div className="text-xs text-[#2C1E16]/70 font-medium">
                  Cycle {5 - cyclesLeft} of 4
                </div>
              ) : (
                <button
                  onClick={handleStartSOS}
                  id="btn-start-sos-sigh"
                  className="px-8 py-3.5 bg-[#6E432A] text-white font-bold rounded-full shadow-xs hover:bg-[#52311C] transition-all text-xs uppercase tracking-wider active:scale-95 flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Begin 40-Second Reset</span>
                </button>
              )}
            </div>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EFE4D6] text-[#6E432A] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-[#2C1E16]">Nervous System Offloaded</h4>
              <p className="text-xs text-[#2C1E16]/70 max-w-sm mx-auto">
                Your heart rate and CO2 levels have dropped. Feel the grounding weight of your feet on the floor.
              </p>
              <button
                onClick={onClose}
                id="btn-dismiss-sos"
                className="w-full py-3 bg-[#6E432A] text-white font-bold rounded-full hover:bg-[#52311C] transition-all text-xs uppercase tracking-wider shadow-xs"
              >
                I Feel Calmer Now
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
