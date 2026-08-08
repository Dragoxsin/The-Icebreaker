import React from "react";
import { TabType } from "../types";
import { ThemeId, THEMES } from "../lib/theme";
import {
  Wind,
  Anchor,
  Sparkles,
  BookmarkCheck,
  AlertTriangle,
  HeartPulse,
  Scale,
  Music,
} from "lucide-react";

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onOpenSOS: () => void;
  savedCount: number;
  currentTheme: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenSOS,
  savedCount,
  currentTheme,
  onSelectTheme,
}) => {
  const theme = THEMES[currentTheme] || THEMES.mocha;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D8C9B9] text-[#2C1E16] transition-colors shadow-xs">
      <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Brand Logo & Name */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm shrink-0"
                style={{ backgroundColor: theme.cssVars.primary }}
              >
                <div className="w-4 h-4 border-2 border-white rotate-45"></div>
              </div>
              <div>
                <h1
                  className="text-xl font-semibold tracking-tight flex items-center gap-2"
                  style={{ color: theme.cssVars.primary }}
                >
                  The Icebreaker
                  <span
                    className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: theme.cssVars.secondaryBg,
                      color: theme.cssVars.primary,
                      borderColor: theme.cssVars.border,
                    }}
                  >
                    Anxiety Relief
                  </span>
                </h1>
                <p className="text-xs opacity-75">
                  Unravel overthinking & quiet anxiety spikes
                </p>
              </div>
            </div>

            {/* Mobile Actions: Theme & SOS */}
            <div className="sm:hidden flex items-center gap-2">
              <button
                onClick={onOpenSOS}
                id="sos-button-mobile"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 rounded-full hover:bg-rose-100 transition-all active:scale-95 shadow-sm"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 animate-bounce" />
                <span>SOS</span>
              </button>
            </div>
          </div>

          {/* Right Header Actions: Theme Switcher & Panic Reset */}
          <div className="flex items-center gap-3 self-end sm:self-auto">
            {/* Theme Selector Pills */}
            <div
              className="flex items-center gap-1 border p-1 rounded-full text-xs"
              style={{
                backgroundColor: theme.cssVars.secondaryBg,
                borderColor: theme.cssVars.border,
              }}
            >
              <span
                className="text-[10px] font-bold uppercase tracking-wider px-2 hidden md:inline"
                style={{ color: theme.cssVars.primary }}
              >
                Theme:
              </span>
              {(Object.keys(THEMES) as ThemeId[]).map((tId) => {
                const isSel = currentTheme === tId;
                const tObj = THEMES[tId];
                return (
                  <button
                    key={tId}
                    onClick={() => onSelectTheme(tId)}
                    id={`theme-btn-${tId}`}
                    title={tObj.name}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                      isSel
                        ? "text-white shadow-sm"
                        : "opacity-75 hover:opacity-100"
                    }`}
                    style={{
                      backgroundColor: isSel ? theme.cssVars.primary : "transparent",
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/50 shrink-0"
                      style={{ backgroundColor: tObj.dotColor }}
                    />
                    <span className="hidden sm:inline">{tObj.name.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>

            {/* Desktop SOS Button */}
            <div className="hidden sm:flex items-center">
              <button
                onClick={onOpenSOS}
                id="sos-button-desktop"
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-rose-50 text-rose-900 border border-rose-200 rounded-full hover:bg-rose-100 transition-all shadow-sm active:scale-95 group"
              >
                <HeartPulse className="w-4 h-4 text-rose-600 group-hover:scale-110 transition-transform" />
                <span>Panic / SOS Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 mt-4 overflow-x-auto no-scrollbar pb-1 pt-2 border-t border-[#D8C9B9]">
          <button
            onClick={() => setActiveTab("ai-icebreaker")}
            id="tab-ai-icebreaker"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === "ai-icebreaker"
                ? "text-white shadow-sm"
                : "opacity-80 hover:opacity-100"
            }`}
            style={{
              backgroundColor: activeTab === "ai-icebreaker" ? theme.cssVars.primary : "transparent",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Icebreaker</span>
          </button>

          <button
            onClick={() => setActiveTab("decision-matrix")}
            id="tab-decision-matrix"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === "decision-matrix"
                ? "text-white shadow-sm"
                : "opacity-80 hover:opacity-100"
            }`}
            style={{
              backgroundColor: activeTab === "decision-matrix" ? theme.cssVars.primary : "transparent",
            }}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Decision Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab("hobby-music")}
            id="tab-hobby-music"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === "hobby-music"
                ? "text-white shadow-sm"
                : "opacity-80 hover:opacity-100"
            }`}
            style={{
              backgroundColor: activeTab === "hobby-music" ? theme.cssVars.primary : "transparent",
            }}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Generative Music & Hobby</span>
          </button>

          <button
            onClick={() => setActiveTab("breathing")}
            id="tab-breathing"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === "breathing"
                ? "text-white shadow-sm"
                : "opacity-80 hover:opacity-100"
            }`}
            style={{
              backgroundColor: activeTab === "breathing" ? theme.cssVars.primary : "transparent",
            }}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Guided Breathing</span>
          </button>

          <button
            onClick={() => setActiveTab("grounding")}
            id="tab-grounding"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === "grounding"
                ? "text-white shadow-sm"
                : "opacity-80 hover:opacity-100"
            }`}
            style={{
              backgroundColor: activeTab === "grounding" ? theme.cssVars.primary : "transparent",
            }}
          >
            <Anchor className="w-3.5 h-3.5" />
            <span>Grounding Tools</span>
          </button>

          <button
            onClick={() => setActiveTab("toolkit")}
            id="tab-toolkit"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ml-auto ${
              activeTab === "toolkit"
                ? "text-white shadow-sm"
                : "opacity-80 hover:opacity-100"
            }`}
            style={{
              backgroundColor: activeTab === "toolkit" ? theme.cssVars.primary : "transparent",
            }}
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span>Toolkit & Stats</span>
            {savedCount > 0 && (
              <span className="ml-1 px-2 py-0.5 text-[10px] font-bold rounded-full bg-white/20 text-white">
                {savedCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};
