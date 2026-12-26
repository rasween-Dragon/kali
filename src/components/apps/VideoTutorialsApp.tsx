import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  Table2,
  Terminal,
  Activity,
  LayoutGrid,
} from 'lucide-react';
import { VIDEO_TUTORIALS } from '../../data/mockData';
import { AppId } from '../../types';

interface VideoTutorialsAppProps {
  accentColor: string;
  initialTutorialId?: AppId;
  onOpenApp: (appId: AppId) => void;
  onCompleteTask: (taskId: string) => void;
}

function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function VideoTutorialsApp({
  accentColor,
  initialTutorialId,
  onOpenApp,
  onCompleteTask,
}: VideoTutorialsAppProps) {
  const initial = VIDEO_TUTORIALS.find((t) => t.id === initialTutorialId) || VIDEO_TUTORIALS[0];
  const [selectedId, setSelectedId] = useState<AppId>(initial.id);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);

  const tutorial = VIDEO_TUTORIALS.find((t) => t.id === selectedId) || VIDEO_TUTORIALS[0];

  useEffect(() => {
    if (initialTutorialId && VIDEO_TUTORIALS.some((t) => t.id === initialTutorialId)) {
      setSelectedId(initialTutorialId);
      setCurrentTime(0);
      setPlaying(true);
      onCompleteTask('task-video');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTutorialId]);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.25 * speed;
        if (next >= tutorial.durationSec) {
          setPlaying(false);
          return tutorial.durationSec;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [playing, speed, tutorial.durationSec]);

  const activeStep =
    tutorial.steps.find(
      (s) => currentTime >= s.timestamp && currentTime < s.timestamp + s.duration
    ) || tutorial.steps[tutorial.steps.length - 1];

  const stepProgress = Math.max(
    0,
    Math.min(1, (currentTime - activeStep.timestamp) / activeStep.duration)
  );
  const typedCount = activeStep.command
    ? Math.max(1, Math.floor(activeStep.command.length * Math.min(1, stepProgress * 2.2)))
    : 0;

  const togglePlay = () => {
    if (currentTime >= tutorial.durationSec) setCurrentTime(0);
    setPlaying((p) => {
      const next = !p;
      if (next) onCompleteTask('task-video');
      return next;
    });
  };

  return (
    <div className="flex flex-col lg:flex-row h-full bg-[#0d121a] text-slate-100 overflow-y-auto lg:overflow-hidden">
      {/* Left Lesson Playlist */}
      <aside className="lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#101620] overflow-y-auto kali-scrollbar">
        <div className="p-3.5 border-b border-white/[0.08]">
          <h3 className="text-xs font-semibold text-white">How to Use Every Tool</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Animated walkthrough videos with live captions
          </p>
        </div>
        <div className="divide-y divide-white/[0.05]">
          {VIDEO_TUTORIALS.map((item) => {
            const isSel = item.id === tutorial.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setCurrentTime(0);
                  setPlaying(true);
                  onCompleteTask('task-video');
                }}
                className={`w-full text-left p-3 transition-colors cursor-pointer ${
                  isSel ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                }`}
              >
                <div className="text-xs font-semibold text-slate-100 leading-snug">
                  {item.title}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1 tabular-nums">
                  <span>{item.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatTime(item.durationSec)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Animated Video Stage */}
      <div className="flex-1 flex flex-col min-w-0 p-4 gap-4 overflow-y-auto kali-scrollbar">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">{tutorial.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{tutorial.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenApp(tutorial.id)}
            className="px-3 py-1.5 rounded-md text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: accentColor }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Practice in Tool
          </button>
        </div>

        {/* Simulated Video Viewport */}
        <div className="rounded-lg border border-white/10 overflow-hidden bg-[#080c12] shadow-xl flex flex-col">
          <div className="aspect-video min-h-[220px] max-h-[360px] w-full relative flex flex-col justify-between p-5 bg-gradient-to-br from-[#0d1522] via-[#0a0f17] to-[#111926]">
            {/* Top label */}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-100">{activeStep.title}</span>
              <span className="tabular-nums font-mono">
                {formatTime(currentTime)} / {formatTime(tutorial.durationSec)}
              </span>
            </div>

            {/* Center Animated Lesson Visual */}
            <div className="my-auto py-4 flex items-center justify-center">
              {activeStep.visualType === 'terminal' && (
                <div className="w-full max-w-xl rounded-lg border border-white/10 bg-[#0b0f14] p-4 font-mono text-xs sm:text-sm space-y-2 shadow-lg">
                  <div className="flex items-center gap-1.5 text-slate-500 text-[11px] border-b border-white/[0.06] pb-2">
                    <Terminal className="w-3.5 h-3.5 text-sky-400" />
                    <span>kali@lab:~</span>
                  </div>
                  <div className="text-sky-300">
                    $ {activeStep.command?.slice(0, typedCount)}
                    <span className="inline-block w-2 h-3.5 bg-sky-400 ml-0.5 align-middle opacity-80" />
                  </div>
                  {stepProgress > 0.32 &&
                    activeStep.outputLines?.map((line, i) => (
                      <div key={i} className="text-slate-300 text-xs leading-relaxed">
                        {line}
                      </div>
                    ))}
                </div>
              )}

              {activeStep.visualType === 'table' && (
                <div className="w-full max-w-lg rounded-lg border border-white/10 bg-[#0e1520] p-5 text-center space-y-3">
                  <Table2 className="w-9 h-9 mx-auto text-sky-400" />
                  <p className="text-sm font-medium text-white leading-relaxed">
                    {activeStep.highlightLabel}
                  </p>
                </div>
              )}

              {activeStep.visualType === 'waveform' && (
                <div className="w-full max-w-lg rounded-lg border border-white/10 bg-[#0e1520] p-5 text-center space-y-4">
                  <Activity className="w-9 h-9 mx-auto text-emerald-400" />
                  <div className="flex items-end justify-center gap-1.5 h-10">
                    {[18, 32, 24, 38, 28, 36, 22, 34, 26, 30].map((h, i) => (
                      <div
                        key={i}
                        className="w-2 rounded-sm transition-all duration-200"
                        style={{
                          height: `${Math.max(8, h * (0.5 + 0.5 * Math.sin(currentTime * 3 + i)))}px`,
                          backgroundColor: accentColor,
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-slate-200">{activeStep.highlightLabel}</p>
                </div>
              )}

              {activeStep.visualType === 'cards' && (
                <div className="w-full max-w-lg rounded-lg border border-white/10 bg-[#0e1520] p-5 text-center space-y-3">
                  <LayoutGrid className="w-9 h-9 mx-auto text-amber-300" />
                  <p className="text-sm font-medium text-white leading-relaxed">
                    {activeStep.highlightLabel}
                  </p>
                </div>
              )}

              {activeStep.visualType === 'shield' && (
                <div className="w-full max-w-lg rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-5 text-center space-y-3">
                  <ShieldCheck className="w-10 h-10 mx-auto text-emerald-300" />
                  <p className="text-sm font-medium text-emerald-100 leading-relaxed">
                    {activeStep.highlightLabel}
                  </p>
                </div>
              )}
            </div>

            {/* Subtitle Caption Bar */}
            <div className="bg-black/70 border border-white/10 rounded-md px-3.5 py-2 text-xs text-slate-100 text-center max-w-2xl mx-auto leading-relaxed">
              {activeStep.caption}
            </div>
          </div>

          {/* Controls Bar */}
          <div className="bg-[#121923] border-t border-white/[0.08] p-3 space-y-2.5">
            <input
              type="range"
              min={0}
              max={tutorial.durationSec}
              step={0.25}
              value={currentTime}
              onChange={(e) => setCurrentTime(Number(e.target.value))}
              aria-label="Tutorial timeline scrubber"
              className="w-full accent-sky-500 cursor-pointer"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: accentColor }}
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {playing ? 'Pause' : currentTime >= tutorial.durationSec ? 'Replay' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentTime(0);
                    setPlaying(false);
                  }}
                  className="px-2.5 py-1.5 rounded text-xs text-slate-300 bg-white/[0.07] hover:bg-white/[0.12] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restart
                </button>
              </div>

              <div className="flex items-center gap-1 text-xs">
                <span className="text-slate-400 mr-1">Speed:</span>
                {([1, 1.5, 2] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    className={`px-2 py-1 rounded font-mono text-[11px] cursor-pointer ${
                      speed === s ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Chapters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {tutorial.steps.map((step) => {
            const active = activeStep.title === step.title;
            return (
              <button
                key={step.title}
                type="button"
                onClick={() => {
                  setCurrentTime(step.timestamp + 0.2);
                  setPlaying(true);
                  onCompleteTask('task-video');
                }}
                className={`text-left p-2.5 rounded-md border text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-white/[0.08] border-sky-400/50 text-white'
                    : 'bg-[#101620] border-white/[0.06] text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-mono text-[10px] opacity-80">{formatTime(step.timestamp)}</div>
                <div className="font-medium mt-0.5 line-clamp-2">{step.title}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
