import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { BreathingExercise } from "./components/BreathingExercise";
import { GroundingHub } from "./components/GroundingHub";
import { AIIcebreaker } from "./components/AIIcebreaker";
import { DecisionMatrix } from "./components/DecisionMatrix";
import { HobbySoundscape } from "./components/HobbySoundscape";
import { ToolkitAndHistory } from "./components/ToolkitAndHistory";
import { EmergencySOSModal } from "./components/EmergencySOSModal";
import { TabType, AIIcebreakerResult, SessionLog } from "./types";
import { ThemeId, applyThemeCssVars, THEMES } from "./lib/theme";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("ai-icebreaker");
  const [isSOSOpen, setIsSOSOpen] = useState(false);

  // Theme State - Default to "mocha" (Light Dark Brownish)
  const [currentTheme, setCurrentTheme] = useState<ThemeId>(() => {
    try {
      const stored = localStorage.getItem("icebreaker_theme") as ThemeId;
      return (stored && THEMES[stored]) ? stored : "mocha";
    } catch {
      return "mocha";
    }
  });

  useEffect(() => {
    applyThemeCssVars(currentTheme);
    localStorage.setItem("icebreaker_theme", currentTheme);
  }, [currentTheme]);

  // LocalStorage state for saved toolkit items
  const [savedIcebreakers, setSavedIcebreakers] = useState<AIIcebreakerResult[]>(() => {
    try {
      const stored = localStorage.getItem("icebreaker_toolkit");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // LocalStorage state for session history logs
  const [sessionLogs, setSessionLogs] = useState<SessionLog[]>(() => {
    try {
      const stored = localStorage.getItem("icebreaker_logs");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Save to localStorage whenever state updates
  useEffect(() => {
    localStorage.setItem("icebreaker_toolkit", JSON.stringify(savedIcebreakers));
  }, [savedIcebreakers]);

  useEffect(() => {
    localStorage.setItem("icebreaker_logs", JSON.stringify(sessionLogs));
  }, [sessionLogs]);

  // Handler: Save an AI Icebreaker result to Toolkit
  const handleSaveToToolkit = (result: AIIcebreakerResult) => {
    setSavedIcebreakers((prev) => {
      if (prev.some((item) => item.id === result.id)) return prev;
      return [result, ...prev];
    });
  };

  // Handler: Remove item from saved Toolkit
  const handleRemoveSaved = (id: string) => {
    setSavedIcebreakers((prev) => prev.filter((item) => item.id !== id));
  };

  // Handler: Add session activity log
  const handleLogSession = (log: SessionLog) => {
    setSessionLogs((prev) => [log, ...prev]);
  };

  // Handler: Clear session history
  const handleClearLogs = () => {
    setSessionLogs([]);
  };

  const activeThemeObj = THEMES[currentTheme] || THEMES.mocha;

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${activeThemeObj.bgClass} ${activeThemeObj.textClass}`}
      style={{
        backgroundColor: activeThemeObj.cssVars.bg,
        color: activeThemeObj.cssVars.text,
      }}
    >
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSOS={() => setIsSOSOpen(true)}
        savedCount={savedIcebreakers.length}
        currentTheme={currentTheme}
        onSelectTheme={(tId) => setCurrentTheme(tId)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 sm:px-6">
        <AnimatePresence mode="wait">
          {activeTab === "ai-icebreaker" && (
            <motion.div
              key="ai-icebreaker"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AIIcebreaker
                onSaveToToolkit={handleSaveToToolkit}
                savedIds={savedIcebreakers.map((item) => item.id)}
                onLogSession={handleLogSession}
              />
            </motion.div>
          )}

          {activeTab === "decision-matrix" && (
            <motion.div
              key="decision-matrix"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <DecisionMatrix onLogSession={handleLogSession} />
            </motion.div>
          )}

          {activeTab === "hobby-music" && (
            <motion.div
              key="hobby-music"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <HobbySoundscape onLogSession={handleLogSession} />
            </motion.div>
          )}

          {activeTab === "breathing" && (
            <motion.div
              key="breathing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <BreathingExercise onLogSession={handleLogSession} />
            </motion.div>
          )}

          {activeTab === "grounding" && (
            <motion.div
              key="grounding"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <GroundingHub onLogSession={handleLogSession} />
            </motion.div>
          )}

          {activeTab === "toolkit" && (
            <motion.div
              key="toolkit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ToolkitAndHistory
                savedIcebreakers={savedIcebreakers}
                onRemoveSaved={handleRemoveSaved}
                sessionLogs={sessionLogs}
                onClearLogs={handleClearLogs}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D8C9B9] bg-white/90 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-[#2C1E16]/70">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: activeThemeObj.cssVars.primary }}
            ></div>
            <span style={{ color: activeThemeObj.cssVars.primary }}>
              Perspective Engine Calibrated
            </span>
          </div>
          <div>Your data is stored locally & secure</div>
          <div>Feelings are temporary waves, not facts</div>
        </div>
      </footer>

      {/* Emergency SOS Panic Modal */}
      <EmergencySOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        onLogSession={handleLogSession}
      />
    </div>
  );
}
