import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  startGenerativeMusic,
  stopGenerativeMusic,
  setMusicVolume,
  isGenerativeMusicPlaying,
  playInteractiveChime,
  ensureAudioContext,
} from "../lib/audio";
import { SessionLog } from "../types";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Music,
  Palette,
  Clock,
  Sparkles,
  Coffee,
  PenTool,
  Leaf,
  Layers,
  Heart,
  RotateCcw,
  CheckCircle2,
  Sliders,
  Volume1,
} from "lucide-react";

interface HobbySoundscapeProps {
  onLogSession: (log: SessionLog) => void;
}

const SOUNDSCAPES = [
  {
    id: "432hz-forest",
    name: "432Hz Serene Forest Pads",
    desc: "Natural pitch harmonic pads with gentle forest breeze LFO filtering",
    frequency: "432 Hz",
    color: "from-[#6E432A] to-[#4A2C1A]",
  },
  {
    id: "528hz-waves",
    name: "528Hz Solfeggio Ocean Waves",
    desc: "Transformation frequency with soothing ocean wave sweeps & soft chimes",
    frequency: "528 Hz",
    color: "from-[#8C5338] to-[#593621]",
  },
  {
    id: "warm-hearth",
    name: "Cozy Hearth C-Major Drone",
    desc: "Low-frequency warm Cmaj7 pad with gentle acoustic resonance",
    frequency: "261 Hz",
    color: "from-[#A05A2C] to-[#6E3824]",
  },
  {
    id: "binaural-theta",
    name: "Binaural Theta Focus Pulse",
    desc: "4Hz theta pulse designed to quiet anxiety spikes and restore mental clarity",
    frequency: "108 Hz",
    color: "from-[#523A2A] to-[#3B281A]",
  },
];

const HOBBY_CARDS = [
  {
    id: "doodle",
    title: "Tactile Doodling & Shading",
    icon: <PenTool className="w-5 h-5 text-[#6E432A]" />,
    instruction: "Draw 5 large overlapping circles on paper. Slowly shade each intersection using dense cross-hatching.",
    sensoryDetail: "Notice the friction and sound of pen gliding against paper texture.",
  },
  {
    id: "journal",
    title: "Thought Unloading Journal",
    icon: <Palette className="w-5 h-5 text-[#6E432A]" />,
    instruction: "Write non-stop for 3 minutes without worrying about grammar. Let every heavy thought spill onto paper.",
    sensoryDetail: "Watch the ink flow onto paper as physical proof that thoughts can be moved outside your head.",
  },
  {
    id: "tea",
    title: "Mindful Sensory Tea/Water",
    icon: <Coffee className="w-5 h-5 text-[#6E432A]" />,
    instruction: "Pour a warm glass of water or tea. Hold the warm cup with both hands and feel the radiating heat.",
    sensoryDetail: "Focus entirely on the warmth spreading through your palms and fingers.",
  },
  {
    id: "plant",
    title: "Plant & Organic Touch",
    icon: <Leaf className="w-5 h-5 text-[#6E432A]" />,
    instruction: "Gently touch the leaf of a houseplant or a piece of wood. Feel its cool, smooth or textured surface.",
    sensoryDetail: "Ground yourself in the natural physical reality of living organic materials.",
  },
];

const CHIME_NOTES = [
  { note: "C4", name: "Root Peace", pitch: "261Hz" },
  { note: "D4", name: "Breath", pitch: "293Hz" },
  { note: "E4", name: "Harmony", pitch: "329Hz" },
  { note: "G4", name: "Serenity", pitch: "392Hz" },
  { note: "A4", name: "Clarity", pitch: "440Hz" },
  { note: "C5", name: "Elevation", pitch: "523Hz" },
  { note: "D5", name: "Light", pitch: "587Hz" },
  { note: "E5", name: "Tranquility", pitch: "659Hz" },
];

export const HobbySoundscape: React.FC<HobbySoundscapeProps> = ({ onLogSession }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSoundscape, setSelectedSoundscape] = useState("432hz-forest");
  const [volume, setVolume] = useState(0.65); // Default to audible 65% volume
  const [activeHobbyId, setActiveHobbyId] = useState("doodle");

  // Timer State for Hobby Sprint
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(300);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);

  // Active playing soundscape object
  const currentSoundscape = SOUNDSCAPES.find((s) => s.id === selectedSoundscape) || SOUNDSCAPES[0];

  useEffect(() => {
    return () => {
      stopGenerativeMusic();
    };
  }, []);

  // Handle Play / Stop Generative Music
  const handleToggleMusic = async () => {
    if (isPlaying) {
      stopGenerativeMusic();
      setIsPlaying(false);
    } else {
      await ensureAudioContext();
      await startGenerativeMusic(selectedSoundscape, volume);
      setIsPlaying(true);
    }
  };

  // Test Chime to verify browser audio works
  const handleTestChime = async () => {
    await ensureAudioContext();
    playInteractiveChime(2);
  };

  // Change Soundscape
  const handleSelectSoundscape = async (id: string) => {
    setSelectedSoundscape(id);
    if (isPlaying) {
      await startGenerativeMusic(id, volume);
    }
  };

  // Change Volume
  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    setMusicVolume(newVol);
  };

  // Hobby Timer countdown effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSecondsLeft > 0) {
      interval = setInterval(() => {
        setTimerSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (timerSecondsLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      setTimerCompleted(true);
      onLogSession({
        id: "session-" + Date.now(),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "hobby-music",
        toolName: `Generative Calm & ${HOBBY_CARDS.find((h) => h.id === activeHobbyId)?.title}`,
        preAnxiety: 7,
        postAnxiety: 3,
        durationSeconds: timerMinutes * 60,
      });
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSecondsLeft, timerMinutes, activeHobbyId, onLogSession]);

  const handleStartTimer = async () => {
    setTimerSecondsLeft(timerMinutes * 60);
    setIsTimerRunning(true);
    setTimerCompleted(false);
    if (!isPlaying) {
      await ensureAudioContext();
      await startGenerativeMusic(selectedSoundscape, volume);
      setIsPlaying(true);
    }
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimerSecondsLeft(timerMinutes * 60);
    setTimerCompleted(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Module Title Banner */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4 text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#6E432A] block">
          Auditory & Tactile Pivot Sanctuary
        </span>
        <h2 className="text-2xl sm:text-3xl font-light text-[#2C1E16]">
          Generative Calm Music & Hobby Focus
        </h2>
        <p className="text-xs text-[#2C1E16]/75 leading-relaxed">
          Shift brain wave activity away from overthinking loops. Combine procedurally synthesized calm audio soundscapes with gentle tactile hobbies.
        </p>
      </div>

      {/* Main Generative Audio Player Card */}
      <div className="bg-white border-2 border-[#6E432A] rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#D8C9B9] pb-6">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${currentSoundscape.color} text-white flex items-center justify-center shadow-sm shrink-0`}>
              <Music className={`w-7 h-7 ${isPlaying ? "animate-pulse" : ""}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#6E432A] bg-[#EFE4D6] px-2.5 py-0.5 rounded-full border border-[#D8C9B9]">
                  {currentSoundscape.frequency} Generative Synth
                </span>
                {isPlaying && (
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#6E432A]">
                    <span className="w-2 h-2 rounded-full bg-[#6E432A] animate-ping" />
                    Live Audio Synthesizing
                  </span>
                )}
              </div>
              <h3 className="text-xl font-bold text-[#2C1E16] mt-1">
                {currentSoundscape.name}
              </h3>
              <p className="text-xs text-[#2C1E16]/75 mt-0.5">
                {currentSoundscape.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Test Chime Button */}
            <button
              onClick={handleTestChime}
              id="btn-test-sound-chime"
              className="px-3.5 py-3 rounded-full text-xs font-bold text-[#6E432A] bg-[#EFE4D6] border border-[#D8C9B9] hover:bg-[#E5D5C3] transition-all flex items-center gap-1.5"
              title="Test audio output"
            >
              <Volume1 className="w-4 h-4" />
              <span className="hidden sm:inline">Test Sound</span>
            </button>

            {/* Master Play Button */}
            <button
              onClick={handleToggleMusic}
              id="btn-toggle-generative-music"
              className={`flex items-center gap-2.5 px-8 py-3.5 rounded-full font-bold uppercase text-xs tracking-wider transition-all shadow-sm active:scale-95 shrink-0 ${
                isPlaying
                  ? "bg-[#EFE4D6] text-[#2C1E16] hover:bg-[#E5D5C3]"
                  : "bg-[#6E432A] text-white hover:bg-[#52311C]"
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause Calm Music</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Generative Music</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Audio Visualizer Bar Effect */}
        {isPlaying && (
          <div className="bg-[#FAF4EC] border border-[#D8C9B9] p-4 rounded-2xl flex items-center justify-center gap-1.5 h-16 overflow-hidden">
            {[40, 70, 30, 90, 50, 80, 45, 100, 60, 35, 85, 55, 95, 40, 75, 50, 80, 60, 30, 90].map((h, idx) => (
              <motion.div
                key={idx}
                animate={{
                  height: [10, h * 0.45, 10],
                }}
                transition={{
                  duration: 1.2 + (idx % 5) * 0.3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-1.5 bg-[#6E432A] rounded-full"
              />
            ))}
          </div>
        )}

        {/* Soundscape Selector Grid */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[#6E432A] flex items-center gap-2">
            <Sliders className="w-4 h-4" />
            <span>Select Generative Soundscape Tone:</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SOUNDSCAPES.map((s) => {
              const isSelected = selectedSoundscape === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => handleSelectSoundscape(s.id)}
                  id={`soundscape-select-${s.id}`}
                  className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden group ${
                    isSelected
                      ? "bg-white border-2 border-[#6E432A] shadow-xs"
                      : "bg-[#FAF4EC] border-[#D8C9B9] hover:bg-[#EFE4D6]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E432A]">
                      {s.frequency}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-[#6E432A]" />
                    )}
                  </div>
                  <h4 className="font-semibold text-sm text-[#2C1E16]">
                    {s.name}
                  </h4>
                  <p className="text-xs text-[#2C1E16]/70 mt-1 line-clamp-1">
                    {s.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Volume Slider */}
        <div className="flex items-center gap-4 bg-[#FAF4EC] border border-[#D8C9B9] p-4 rounded-2xl">
          <Volume2 className="w-5 h-5 text-[#6E432A] shrink-0" />
          <div className="flex-1 space-y-1">
            <div className="flex justify-between text-xs font-bold text-[#2C1E16]">
              <span>Master Music Volume</span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              id="slider-music-volume"
              className="w-full accent-[#6E432A]"
            />
          </div>
        </div>
      </div>

      {/* Interactive Chime Keyboard Board */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-[#D8C9B9] pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#6E432A]">
              Tactile Auditory Play
            </span>
            <h3 className="text-lg font-bold text-[#2C1E16] flex items-center gap-2">
              Pentatonic Singing Bowl Keyboard
            </h3>
          </div>
          <span className="text-xs text-[#2C1E16]/60 hidden sm:inline">
            Tap keys to harmonize with the background music
          </span>
        </div>

        <p className="text-xs text-[#2C1E16]/75">
          Tap or click any key to trigger a resonant 432Hz harmonic chime tone. Playing gentle melodies provides immediate tactile and auditory distraction.
        </p>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {CHIME_NOTES.map((n, idx) => (
            <button
              key={idx}
              onClick={() => playInteractiveChime(idx)}
              id={`chime-key-${idx}`}
              className="group p-3 rounded-2xl bg-[#EFE4D6]/70 border border-[#D8C9B9] hover:bg-[#6E432A] hover:text-white transition-all text-center space-y-1 active:scale-95 shadow-xs"
            >
              <div className="text-sm font-bold text-[#2C1E16] group-hover:text-white">
                {n.note}
              </div>
              <div className="text-[10px] font-semibold text-[#6E432A] group-hover:text-white/90">
                {n.name}
              </div>
              <div className="text-[9px] font-mono text-[#2C1E16]/50 group-hover:text-white/70">
                {n.pitch}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tactile Hobby Sprint & Companion Section */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-[#D8C9B9] pb-4">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#6E432A]">
            Hands-On Distraction
          </span>
          <h3 className="text-lg font-bold text-[#2C1E16]">
            Pair with a Tactile Hobby Sprint
          </h3>
          <p className="text-xs text-[#2C1E16]/75 mt-1">
            Select a hands-on activity and run a calm timer while the music plays in the background.
          </p>
        </div>

        {/* Hobby Selection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {HOBBY_CARDS.map((h) => {
            const isSelected = activeHobbyId === h.id;
            return (
              <button
                key={h.id}
                onClick={() => setActiveHobbyId(h.id)}
                id={`btn-select-hobby-${h.id}`}
                className={`p-5 rounded-2xl border text-left transition-all space-y-2 ${
                  isSelected
                    ? "bg-[#EFE4D6] border-2 border-[#6E432A] shadow-xs"
                    : "bg-[#FAF4EC] border-[#D8C9B9] hover:bg-[#EFE4D6]/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white border border-[#D8C9B9]">
                    {h.icon}
                  </div>
                  <h4 className="font-bold text-sm text-[#2C1E16]">
                    {h.title}
                  </h4>
                </div>
                <p className="text-xs text-[#2C1E16]/80 leading-relaxed">
                  {h.instruction}
                </p>
                <div className="text-[11px] text-[#6E432A] font-medium pt-1">
                  🔍 <strong>Sensory Focus:</strong> {h.sensoryDetail}
                </div>
              </button>
            );
          })}
        </div>

        {/* Sprint Timer Controls */}
        <div className="bg-[#FAF4EC] border border-[#D8C9B9] p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#6E432A]">
              Tactile Sprint Duration
            </span>
            <div className="flex items-center gap-2 pt-1">
              {[3, 5, 10, 15].map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setTimerMinutes(m);
                    setTimerSecondsLeft(m * 60);
                    setIsTimerRunning(false);
                    setTimerCompleted(false);
                  }}
                  id={`btn-sprint-minutes-${m}`}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    timerMinutes === m
                      ? "bg-[#6E432A] text-white"
                      : "bg-white text-[#2C1E16] border border-[#D8C9B9] hover:bg-[#EFE4D6]"
                  }`}
                >
                  {m} Mins
                </button>
              ))}
            </div>
          </div>

          {/* Big Timer Display */}
          <div className="flex items-center gap-4">
            <div className="text-center font-mono font-bold text-3xl sm:text-4xl text-[#6E432A] bg-white border border-[#D8C9B9] px-6 py-2 rounded-2xl shadow-inner">
              {formatTime(timerSecondsLeft)}
            </div>

            {isTimerRunning ? (
              <button
                onClick={() => setIsTimerRunning(false)}
                id="btn-pause-hobby-timer"
                className="px-6 py-3 bg-[#EFE4D6] text-[#2C1E16] font-bold rounded-full text-xs uppercase tracking-wider hover:bg-[#E5D5C3]"
              >
                Pause
              </button>
            ) : (
              <button
                onClick={handleStartTimer}
                id="btn-start-hobby-timer"
                className="px-6 py-3 bg-[#6E432A] text-white font-bold rounded-full text-xs uppercase tracking-wider hover:bg-[#52311C] shadow-xs flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Sprint</span>
              </button>
            )}

            <button
              onClick={handleResetTimer}
              id="btn-reset-hobby-timer"
              className="p-3 text-[#2C1E16]/60 hover:text-[#2C1E16] transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {timerCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 bg-[#EFE4D6] border border-[#6E432A]/40 rounded-2xl text-center space-y-2"
          >
            <Sparkles className="w-6 h-6 text-[#6E432A] mx-auto" />
            <h4 className="font-bold text-base text-[#2C1E16]">
              Tactile Sprint Completed!
            </h4>
            <p className="text-xs text-[#2C1E16]/80 max-w-md mx-auto">
              You gave your brain {timerMinutes} minutes of physical & auditory grounding away from anxiety loops. Notice how your body feels right now.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};
