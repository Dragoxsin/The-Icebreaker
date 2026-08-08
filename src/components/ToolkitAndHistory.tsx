import React from "react";
import { AIIcebreakerResult, SessionLog } from "../types";
import {
  BookmarkCheck,
  TrendingDown,
  Clock,
  Trash2,
  Brain,
  Zap,
  Palette,
  Quote,
  Sparkles,
  BarChart3,
  Calendar
} from "lucide-react";

interface ToolkitAndHistoryProps {
  savedIcebreakers: AIIcebreakerResult[];
  onRemoveSaved: (id: string) => void;
  sessionLogs: SessionLog[];
  onClearLogs: () => void;
}

export const ToolkitAndHistory: React.FC<ToolkitAndHistoryProps> = ({
  savedIcebreakers,
  onRemoveSaved,
  sessionLogs,
  onClearLogs,
}) => {
  // Calculate statistics
  const totalSessions = sessionLogs.length;
  const totalMinutes = Math.round(
    sessionLogs.reduce((acc, log) => acc + (log.durationSeconds || 120), 0) / 60
  );

  const logsWithPost = sessionLogs.filter((l) => l.postAnxiety !== undefined);
  const avgPre = logsWithPost.length
    ? Math.round(
        logsWithPost.reduce((acc, l) => acc + l.preAnxiety, 0) / logsWithPost.length
      )
    : 0;
  const avgPost = logsWithPost.length
    ? Math.round(
        logsWithPost.reduce((acc, l) => acc + (l.postAnxiety || 0), 0) / logsWithPost.length
      )
    : 0;

  const anxietyReduction = avgPre > 0 ? Math.round(((avgPre - avgPost) / avgPre) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Stats Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#D8C9B9] p-5 rounded-3xl space-y-1 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6E432A]">
            <BarChart3 className="w-4 h-4 text-[#6E432A]" />
            <span>Total Reset Sessions</span>
          </div>
          <div className="text-3xl font-bold text-[#2C1E16]">{totalSessions}</div>
          <p className="text-[11px] text-[#2C1E16]/60">Breathing & grounding exercises</p>
        </div>

        <div className="bg-white border border-[#D8C9B9] p-5 rounded-3xl space-y-1 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6E432A]">
            <Clock className="w-4 h-4 text-[#6E432A]" />
            <span>Calm Minutes Earned</span>
          </div>
          <div className="text-3xl font-bold text-[#6E432A]">{totalMinutes}m</div>
          <p className="text-[11px] text-[#2C1E16]/60">Time spent easing anxiety</p>
        </div>

        <div className="bg-white border border-[#D8C9B9] p-5 rounded-3xl space-y-1 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6E432A]">
            <TrendingDown className="w-4 h-4 text-[#6E432A]" />
            <span>Avg Anxiety Relief</span>
          </div>
          <div className="text-3xl font-bold text-[#6E432A]">
            {anxietyReduction > 0 ? `-${anxietyReduction}%` : "100% Calm"}
          </div>
          <p className="text-[11px] text-[#2C1E16]/60">
            {avgPre > 0 ? `Avg score dropped ${avgPre} → ${avgPost}` : "Tracked after sessions"}
          </p>
        </div>
      </div>

      {/* Saved Toolkit Items */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#D8C9B9] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#EFE4D6] text-[#6E432A]">
              <BookmarkCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#2C1E16]">My Saved Icebreakers</h3>
              <p className="text-xs text-[#2C1E16]/70">
                Custom solution cards saved from your AI situation generators
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#6E432A] bg-[#EFE4D6] px-3.5 py-1.5 rounded-full">
            {savedIcebreakers.length} Saved
          </span>
        </div>

        {savedIcebreakers.length === 0 ? (
          <div className="text-center py-10 space-y-2 text-[#2C1E16]/50">
            <Sparkles className="w-8 h-8 mx-auto text-[#6E432A]/50" />
            <p className="text-sm font-medium text-[#2C1E16]">No saved icebreakers yet.</p>
            <p className="text-xs">
              When you generate solutions in the AI Situation Icebreaker tab, click "Save Solution" to keep them here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {savedIcebreakers.map((item) => (
              <div
                key={item.id}
                className="bg-[#FAF4EC] border border-[#D8C9B9] rounded-2xl p-5 space-y-4 relative group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-[#6E432A] uppercase tracking-wider">
                      {item.createdAt}
                    </span>
                    <h4 className="text-sm font-bold text-[#2C1E16] mt-0.5">
                      "{item.situation}"
                    </h4>
                  </div>
                  <button
                    onClick={() => onRemoveSaved(item.id)}
                    id={`btn-remove-saved-${item.id}`}
                    className="p-1.5 rounded-lg bg-white text-[#2C1E16]/50 hover:text-rose-600 hover:bg-[#EFE4D6] transition-colors"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-[#D8C9B9] space-y-1">
                    <span className="font-bold text-[#6E432A] flex items-center gap-1">
                      <Brain className="w-3.5 h-3.5" /> CBT Reframe
                    </span>
                    <p className="text-[#2C1E16]">{item.cbtReframing.insight}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-[#D8C9B9] space-y-1">
                    <span className="font-bold text-[#6E432A] flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" /> 2-Min Action
                    </span>
                    <p className="text-[#2C1E16]">{item.microAction.action}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-[#D8C9B9] space-y-1">
                    <span className="font-bold text-[#6E432A] flex items-center gap-1">
                      <Palette className="w-3.5 h-3.5" /> Hobby Pivot
                    </span>
                    <p className="text-[#2C1E16]">{item.hobbyPivot.activity}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-[#D8C9B9] space-y-1">
                    <span className="font-bold text-[#6E432A] flex items-center gap-1">
                      <Quote className="w-3.5 h-3.5" /> Grounding Truth
                    </span>
                    <p className="text-[#2C1E16] italic">"{item.groundingMantra}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Session Activity Logs Table */}
      <div className="bg-white border border-[#D8C9B9] rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#D8C9B9] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#EFE4D6] text-[#6E432A]">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#2C1E16]">Anxiety Relief Activity History</h3>
              <p className="text-xs text-[#2C1E16]/70">Logs of breathing and grounding exercises completed</p>
            </div>
          </div>

          {sessionLogs.length > 0 && (
            <button
              onClick={onClearLogs}
              id="btn-clear-history"
              className="text-xs text-[#2C1E16]/50 hover:text-rose-600 flex items-center gap-1 font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {sessionLogs.length === 0 ? (
          <div className="text-center py-8 text-[#2C1E16]/50 text-xs">
            No activity logs recorded yet. Complete a breathing or grounding session to view relief statistics.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#2C1E16]">
              <thead className="bg-[#EFE4D6]/70 text-[#2C1E16] font-bold uppercase text-[10px] tracking-wider border-b border-[#D8C9B9]">
                <tr>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Exercise / Tool</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Anxiety Before → After</th>
                  <th className="py-3 px-4 text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8C9B9]">
                {sessionLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF4EC] transition-colors">
                    <td className="py-3.5 px-4 font-mono text-[#2C1E16]/70">{log.timestamp}</td>
                    <td className="py-3.5 px-4 font-bold text-[#2C1E16]">{log.toolName}</td>
                    <td className="py-3.5 px-4">
                      <span className="capitalize px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EFE4D6] text-[#6E432A]">
                        {log.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">
                      <span className="text-rose-600">{log.preAnxiety}/10</span>
                      <span className="mx-1.5 text-[#2C1E16]/40">→</span>
                      <span className="text-[#6E432A]">{log.postAnxiety ?? "-"} /10</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[#2C1E16]/70">
                      {Math.round(log.durationSeconds)}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
