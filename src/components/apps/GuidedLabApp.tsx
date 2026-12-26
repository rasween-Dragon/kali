import React, { useState } from 'react';
import { CheckCircle2, Circle, ExternalLink, HelpCircle, PlaySquare } from 'lucide-react';
import { GUIDED_TASKS, VIDEO_TUTORIALS } from '../../data/mockData';
import { AppId } from '../../types';

interface GuidedLabAppProps {
  accentColor: string;
  completedIds: string[];
  onToggleTask: (taskId: string) => void;
  onOpenApp: (appId: AppId, tutorialId?: AppId) => void;
}

export function GuidedLabApp({
  accentColor,
  completedIds,
  onToggleTask,
  onOpenApp,
}: GuidedLabAppProps) {
  const [openHintId, setOpenHintId] = useState<string | null>(null);
  const doneCount = completedIds.length;
  const pct = Math.round((doneCount / GUIDED_TASKS.length) * 100);

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      <div className="shrink-0 p-4 border-b border-white/[0.08] bg-[#131a24] space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">Beginner Guided Tasks</h3>
            <p className="text-xs text-slate-400">
              Tasks check off automatically as you explore tools—or click any checkmark yourself.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-200 tabular-nums whitespace-nowrap">
            {doneCount} / {GUIDED_TASKS.length} done ({pct}%)
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: accentColor }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto kali-scrollbar p-4 space-y-2.5">
        {GUIDED_TASKS.map((task, idx) => {
          const done = completedIds.includes(task.id);
          const hintOpen = openHintId === task.id;
          const hasVideo = VIDEO_TUTORIALS.some((v) => v.id === task.appId);
          return (
            <div
              key={task.id}
              className={`rounded-lg border p-3.5 transition-colors ${
                done ? 'bg-emerald-500/[0.06] border-emerald-500/25' : 'bg-[#111822] border-white/[0.08]'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={done ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`}
                  className="mt-0.5 text-slate-400 hover:text-emerald-300 cursor-pointer shrink-0"
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                    <span>Task {idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{task.category}</span>
                  </div>
                  <div className={`text-sm font-semibold ${done ? 'text-emerald-200 line-through' : 'text-white'}`}>
                    {task.title}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{task.description}</p>

                  {hintOpen && (
                    <p className="text-xs text-sky-300 bg-sky-500/10 border border-sky-500/20 rounded px-2.5 py-1.5 mt-1.5">
                      Hint: {task.hint}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenApp(task.appId)}
                      className="px-2.5 py-1 rounded text-[11px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                      style={{ backgroundColor: accentColor }}
                    >
                      <ExternalLink className="w-3 h-3" />
                      Open Tool
                    </button>
                    {hasVideo && (
                      <button
                        type="button"
                        onClick={() => onOpenApp('tutorials', task.appId)}
                        className="px-2.5 py-1 rounded text-[11px] font-medium bg-white/[0.07] hover:bg-white/[0.12] text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <PlaySquare className="w-3 h-3" />
                        Watch Guide
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpenHintId(hintOpen ? null : task.id)}
                      className="px-2.5 py-1 rounded text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3 h-3" />
                      {hintOpen ? 'Hide Hint' : 'Hint'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
