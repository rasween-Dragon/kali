import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  Route,
  Trophy,
  ArrowLeft,
  Server,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Copy,
  Check,
  Terminal,
  Search,
  Award,
  Square,
  Play,
  RotateCcw,
  ExternalLink,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import {
  ARENA_BADGES,
  ARENA_LEADERBOARD,
  ARENA_PATHS,
  ARENA_ROOMS,
  ArenaRoom,
} from '../../data/arenaData';
import { NetSimLabApp } from './NetSimLabApp';

interface LabArenaAppProps {
  accentColor: string;
  onCompleteTask: (taskId: string) => void;
}

const STORAGE_ARENA = 'kali-labarena-progress-v1';

interface ArenaProgress {
  solvedQuestions: string[];
  xp: number;
  streakDays: number;
}

function loadArenaProgress(): ArenaProgress {
  try {
    const raw = localStorage.getItem(STORAGE_ARENA);
    return raw ? (JSON.parse(raw) as ArenaProgress) : { solvedQuestions: [], xp: 0, streakDays: 1 };
  } catch {
    return { solvedQuestions: [], xp: 0, streakDays: 1 };
  }
}

function getRank(xp: number): string {
  if (xp >= 900) return 'Operator';
  if (xp >= 600) return 'Specialist';
  if (xp >= 350) return 'Analyst';
  if (xp >= 150) return 'Apprentice';
  return 'Newcomer';
}

export function LabArenaApp({ accentColor, onCompleteTask }: LabArenaAppProps) {
  const [view, setView] = useState<'dashboard' | 'rooms' | 'paths' | 'compete' | 'room'>('rooms');
  const [selectedRoomId, setSelectedRoomId] = useState<string>(ARENA_ROOMS[0].id);
  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [progress, setProgress] = useState<ArenaProgress>(loadArenaProgress);

  // Room interactive state
  const [openTasks, setOpenTasks] = useState<Record<string, boolean>>({});
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [machineOn, setMachineOn] = useState(false);
  const [machineSec, setMachineSec] = useState(3600);
  const [copiedIp, setCopiedIp] = useState(false);

  // Integrated AttackBox terminal state
  const [termLines, setTermLines] = useState<string[]>([]);
  const [termInput, setTermInput] = useState('');
  const [viewSiteOpen, setViewSiteOpen] = useState(false);
  const [siteFull, setSiteFull] = useState(false);
  const termScrollRef = useRef<HTMLDivElement>(null);

  const activeRoom: ArenaRoom =
    ARENA_ROOMS.find((r) => r.id === selectedRoomId) || ARENA_ROOMS[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ARENA, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  useEffect(() => {
    if (!machineOn) return;
    const id = window.setInterval(() => {
      setMachineSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [machineOn]);

  useEffect(() => {
    if (termScrollRef.current) {
      termScrollRef.current.scrollTop = termScrollRef.current.scrollHeight;
    }
  }, [termLines]);

  const enterRoom = (room: ArenaRoom) => {
    setSelectedRoomId(room.id);
    setView('room');
    setMachineOn(false);
    setMachineSec(3600);
    setViewSiteOpen(false);
    setSiteFull(false);
    setOpenTasks({ [room.tasks[0].id]: true });
    setTermLines([
      `[AttackBox Ready] Connected to simulated lab network for "${room.title}".`,
      room.embeddedSim
        ? 'Click the green "View Site" button to open the interactive simulator!'
        : 'Click "Start Machine" above, or type `help` to see available lab commands.',
    ]);
  };

  const submitAnswer = (qId: string, correctAnswer: string, points: number) => {
    const val = (inputs[qId] || '').trim().toLowerCase();
    if (!val) return;
    if (val === correctAnswer.trim().toLowerCase()) {
      setFeedback((prev) => ({ ...prev, [qId]: 'correct' }));
      if (!progress.solvedQuestions.includes(qId)) {
        setProgress((prev) => ({
          ...prev,
          solvedQuestions: [...prev.solvedQuestions, qId],
          xp: prev.xp + points,
        }));
      }
      if (activeRoom.id === 'room-nmap') onCompleteTask('task-nmap');
      if (activeRoom.id === 'room-hashcat' || activeRoom.id === 'room-hydra') {
        onCompleteTask('task-password');
      }
    } else {
      setFeedback((prev) => ({ ...prev, [qId]: 'wrong' }));
    }
  };

  const runRoomCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (trimmed === 'clear') {
      setTermLines([]);
      return;
    }

    const exact = activeRoom.commandResponses[trimmed];
    if (exact) {
      setTermLines((prev) => [...prev, `${activeRoom.initialPrompt} ${trimmed}`, ...exact]);
      return;
    }

    if (trimmed === 'whoami') {
      setTermLines((prev) => [...prev, `${activeRoom.initialPrompt} ${trimmed}`, 'kali']);
      return;
    }

    setTermLines((prev) => [
      ...prev,
      `${activeRoom.initialPrompt} ${trimmed}`,
      `Simulated shell: command not listed for this room. Type 'help' to see lab commands.`,
    ]);
  };

  const roomCompletion = (room: ArenaRoom) => {
    const qs = room.tasks.flatMap((t) => t.questions);
    const done = qs.filter((q) => progress.solvedQuestions.includes(q.id)).length;
    return { done, total: qs.length, pct: qs.length ? Math.round((done / qs.length) * 100) : 0 };
  };

  const completedRoomsCount = ARENA_ROOMS.filter((r) => roomCompletion(r).pct === 100).length;
  const rank = getRank(progress.xp);

  const earnedBadgeIds = useMemo(() => {
    const ids: string[] = [];
    if (progress.solvedQuestions.length >= 1) ids.push('b-first-flag');
    if (roomCompletion(ARENA_ROOMS[2]).pct === 100) ids.push('b-hash-breaker');
    if (completedRoomsCount >= 1) ids.push('b-room-master');
    if (progress.xp >= 500) ids.push('b-defender');
    return ids;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, completedRoomsCount]);

  const filteredRooms = ARENA_ROOMS.filter((r) => {
    const diffOk = diffFilter === 'All' || r.difficulty === diffFilter;
    const q = search.trim().toLowerCase();
    const qOk =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.subtitle.toLowerCase().includes(q) ||
      r.tags.some((t) => t.toLowerCase().includes(q));
    return diffOk && qOk;
  });

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      {/* Platform Header Bar */}
      <div className="shrink-0 h-11 px-3 border-b border-white/[0.08] bg-[#131a24] flex items-center justify-between gap-4">
        <div className="flex items-center gap-1 overflow-x-auto kali-scrollbar">
          {[
            { id: 'dashboard' as const, label: 'Dashboard', Icon: LayoutDashboard },
            { id: 'rooms' as const, label: 'Learn / Rooms', Icon: Compass },
            { id: 'paths' as const, label: 'Paths', Icon: Route },
            { id: 'compete' as const, label: 'Badges & Board', Icon: Trophy },
          ].map(({ id, label, Icon }) => {
            const active = view === id || (view === 'room' && id === 'rooms');
            return (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`px-2.5 py-1.5 rounded text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  active ? 'bg-white/[0.1] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" style={active ? { color: accentColor } : undefined} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-300 shrink-0 tabular-nums">
          <span>
            Rank: <strong className="text-white">{rank}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-emerald-300">{progress.xp} XP</span>
          <span aria-hidden="true">·</span>
          <span>{progress.streakDays}d streak</span>
        </div>
      </div>

      {/* DASHBOARD VIEW */}
      {view === 'dashboard' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-5 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Welcome back, kali@lab</h2>
              <p className="text-xs text-slate-400 mt-1">
                Hands-on simulated rooms to practice recon, Hashcat, Hydra, Linux, and web defense.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView('rooms')}
              className="px-3.5 py-2 rounded-md text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              Browse All Rooms
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            <div className="rounded-lg border border-white/[0.08] bg-[#111822] p-4">
              <div className="text-[11px] text-slate-400">Current Rank</div>
              <div className="text-lg font-semibold text-white mt-1">{rank}</div>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-[#111822] p-4">
              <div className="text-[11px] text-slate-400">Total XP Earned</div>
              <div className="text-lg font-semibold text-emerald-300 font-mono mt-1">{progress.xp}</div>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-[#111822] p-4">
              <div className="text-[11px] text-slate-400">Rooms Completed</div>
              <div className="text-lg font-semibold text-white font-mono mt-1">
                {completedRoomsCount} / {ARENA_ROOMS.length}
              </div>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-[#111822] p-4">
              <div className="text-[11px] text-slate-400">Badges Unlocked</div>
              <div className="text-lg font-semibold text-amber-300 font-mono mt-1">
                {earnedBadgeIds.length} / {ARENA_BADGES.length}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Continue Learning</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {ARENA_ROOMS.slice(0, 3).map((room) => {
                const stats = roomCompletion(room);
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => enterRoom(room)}
                    className="text-left rounded-lg border border-white/[0.08] bg-[#111822] hover:bg-[#151e2c] p-4 space-y-2.5 transition-colors cursor-pointer"
                  >
                    <div className="text-[11px] text-slate-400">
                      {room.category} · {room.difficulty} · {room.estMinutes} min
                    </div>
                    <div className="text-sm font-semibold text-white">{room.title}</div>
                    <p className="text-xs text-slate-400 line-clamp-2">{room.subtitle}</p>
                    <div className="space-y-1 pt-1">
                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all"
                          style={{ width: `${stats.pct}%`, backgroundColor: accentColor }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                        <span>{stats.pct}% complete</span>
                        <span>{room.xpReward} XP</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ROOMS CATALOG VIEW */}
      {view === 'rooms' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-[#0b0f14] border border-white/10 rounded-md px-3 py-1.5 flex-1 min-w-[200px] max-w-md">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rooms (e.g. Nmap, Hashcat, Hydra, Web)..."
                className="flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-center gap-1 bg-[#0b0f14] p-1 rounded-md border border-white/[0.08]">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDiffFilter(level)}
                  className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                    diffFilter === level ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredRooms.map((room) => {
              const stats = roomCompletion(room);
              return (
                <div
                  key={room.id}
                  className="rounded-lg border border-white/[0.08] bg-[#111822] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span>
                        {room.category} ·{' '}
                        <span
                          className={
                            room.difficulty === 'Easy'
                              ? 'text-emerald-300'
                              : room.difficulty === 'Medium'
                                ? 'text-amber-300'
                                : 'text-rose-300'
                          }
                        >
                          {room.difficulty}
                        </span>
                      </span>
                      <span className="tabular-nums">
                        {room.estMinutes} min · {room.xpReward} XP
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{room.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{room.subtitle}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
                    <div className="flex-1 space-y-1">
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full"
                          style={{ width: `${stats.pct}%`, backgroundColor: '#10b981' }}
                        />
                      </div>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {stats.done}/{stats.total} questions solved
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => enterRoom(room)}
                      className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: accentColor }}
                    >
                      {stats.pct === 100 ? 'Review Room' : stats.done > 0 ? 'Continue' : 'Enter Room'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LEARNING PATHS VIEW */}
      {view === 'paths' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white">Structured Learning Paths</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Follow curated sequences from beginner Linux navigation to full simulated labs.
            </p>
          </div>
          <div className="space-y-3">
            {ARENA_PATHS.map((path) => (
              <div
                key={path.id}
                className="rounded-lg border border-white/[0.08] bg-[#111822] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{path.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{path.summary}</p>
                  </div>
                  <span className="text-[11px] text-sky-300">{path.level}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {path.roomIds.map((rid) => {
                    const rm = ARENA_ROOMS.find((r) => r.id === rid);
                    if (!rm) return null;
                    const done = roomCompletion(rm).pct === 100;
                    return (
                      <button
                        key={rid}
                        type="button"
                        onClick={() => enterRoom(rm)}
                        className="px-3 py-1.5 rounded-md border border-white/10 bg-[#0d131c] hover:bg-white/[0.08] text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        <span>{rm.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BADGES & LEADERBOARD */}
      {view === 'compete' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Achievements & Badges</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ARENA_BADGES.map((b) => {
                const earned = earnedBadgeIds.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`rounded-lg border p-3.5 space-y-1 ${
                      earned ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-[#111822] border-white/[0.07] opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <Award className={`w-4 h-4 ${earned ? 'text-amber-300' : 'text-slate-500'}`} />
                      <span>{b.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-300">{b.description}</p>
                    <div className="text-[10px] text-slate-400 pt-0.5">
                      {earned ? 'Unlocked' : b.requirement}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Sample Lab Leaderboard</h3>
              <button
                type="button"
                onClick={() => {
                  setProgress({ solvedQuestions: [], xp: 0, streakDays: 1 });
                  localStorage.removeItem(STORAGE_ARENA);
                }}
                className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Progress
              </button>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-[#111822] overflow-hidden">
              <table className="w-full text-left text-xs border-collapse tabular-nums">
                <thead className="bg-[#151d29] text-slate-400 border-b border-white/[0.08]">
                  <tr>
                    <th className="py-2 px-3 font-medium">Rank</th>
                    <th className="py-2 px-3 font-medium">Learner</th>
                    <th className="py-2 px-3 font-medium">Rooms</th>
                    <th className="py-2 px-3 font-medium text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {[
                    ...ARENA_LEADERBOARD,
                    { rank: 5, handle: 'kali@lab (You)', rooms: completedRoomsCount, xp: progress.xp, country: 'Local' },
                  ]
                    .sort((a, b) => b.xp - a.xp)
                    .map((row, i) => (
                      <tr
                        key={row.handle}
                        className={row.handle.includes('(You)') ? 'bg-sky-500/15 font-semibold' : ''}
                      >
                        <td className="py-2.5 px-3 font-mono text-slate-300">#{i + 1}</td>
                        <td className="py-2.5 px-3 text-white">{row.handle}</td>
                        <td className="py-2.5 px-3 text-slate-300">{row.rooms}</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300 text-right">{row.xp}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE SPLIT-SCREEN ROOM WORKSPACE */}
      {view === 'room' && (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* Left: Room Tasks & Flag Questions */}
          {!siteFull && (
          <div className={`${viewSiteOpen ? 'lg:w-[44%]' : 'lg:w-[52%]'} flex flex-col border-b lg:border-b-0 lg:border-r border-white/[0.08] min-h-0`}>
            <div className="shrink-0 p-3.5 border-b border-white/[0.08] bg-[#101620] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => setView('rooms')}
                  className="text-[11px] text-sky-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Back to Rooms
                </button>
                <h2 className="text-sm font-semibold text-white truncate mt-0.5">{activeRoom.title}</h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {activeRoom.embeddedSim && (
                  <button
                    type="button"
                    onClick={() => setViewSiteOpen((v) => !v)}
                    className="px-2.5 py-1 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{viewSiteOpen ? 'Hide Site' : 'View Site'}</span>
                  </button>
                )}
                <span className="text-xs font-mono text-emerald-300 shrink-0 tabular-nums">
                  {roomCompletion(activeRoom).pct}%
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto kali-scrollbar p-3.5 space-y-3">
              {activeRoom.tasks.map((task) => {
                const isOpen = !!openTasks[task.id];
                const allDone = task.questions.every((q) => progress.solvedQuestions.includes(q.id));
                return (
                  <div
                    key={task.id}
                    className={`rounded-lg border overflow-hidden ${
                      allDone ? 'border-emerald-500/30 bg-emerald-500/[0.04]' : 'border-white/[0.08] bg-[#111822]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenTasks((prev) => ({ ...prev, [task.id]: !isOpen }))}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/[0.03]"
                    >
                      <span className="text-xs font-semibold text-white flex items-center gap-2">
                        {allDone && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        <span>
                          Task {task.number}: {task.title}
                        </span>
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-3.5 pb-3.5 pt-1 border-t border-white/[0.06] space-y-3">
                        {task.content.map((p, idx) => (
                          <p key={idx} className="text-xs text-slate-300 leading-relaxed">
                            {p}
                          </p>
                        ))}
                        {task.codeExample && (
                          <div className="flex items-center justify-between gap-2 bg-[#0a0e14] border border-white/[0.08] rounded px-3 py-2">
                            <code className="text-[11px] font-mono text-sky-300 truncate">
                              {task.codeExample}
                            </code>
                            <button
                              type="button"
                              onClick={() => runRoomCommand(task.codeExample!)}
                              className="text-[10px] font-medium px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer whitespace-nowrap"
                            >
                              Run in Box
                            </button>
                          </div>
                        )}

                        <div className="space-y-3 pt-1">
                          {task.questions.map((q) => {
                            const solved = progress.solvedQuestions.includes(q.id);
                            const status = feedback[q.id];
                            return (
                              <div key={q.id} className="space-y-1.5">
                                <div className="flex items-start justify-between gap-2 text-xs">
                                  <span className="text-slate-100">{q.prompt}</span>
                                  <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                                    +{q.points} XP
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <input
                                    value={solved ? q.answer : inputs[q.id] || ''}
                                    disabled={solved}
                                    onChange={(e) => setInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') submitAnswer(q.id, q.answer, q.points);
                                    }}
                                    placeholder={q.placeholder}
                                    className="flex-1 bg-[#0a0e14] border border-white/10 rounded px-2.5 py-1.5 text-xs font-mono text-white outline-none focus:border-sky-500 disabled:text-emerald-300 disabled:border-emerald-500/35"
                                  />
                                  <button
                                    type="button"
                                    disabled={solved}
                                    onClick={() => submitAnswer(q.id, q.answer, q.points)}
                                    className="px-3 py-1.5 rounded text-xs font-semibold text-white cursor-pointer disabled:bg-emerald-600/70 disabled:cursor-default whitespace-nowrap"
                                    style={!solved ? { backgroundColor: accentColor } : undefined}
                                  >
                                    {solved ? 'Solved' : 'Submit'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setShownHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                                    }
                                    title="Toggle hint"
                                    className="p-1.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 cursor-pointer"
                                  >
                                    <HelpCircle className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                {status === 'wrong' && !solved && (
                                  <div className="text-[11px] text-rose-300">
                                    Not quite — check the AttackBox terminal output or reveal the hint.
                                  </div>
                                )}
                                {shownHints[q.id] && (
                                  <div className="text-[11px] text-sky-300 bg-sky-500/10 border border-sky-500/20 rounded px-2.5 py-1">
                                    Hint: {q.hint}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          )}

          {/* Right: Embedded Static Site Simulator OR Target Machine + AttackBox */}
          {viewSiteOpen && activeRoom.embeddedSim ? (
            <div className="flex-1 flex flex-col min-w-0 bg-[#0d121a]">
              <div className="shrink-0 px-3 py-2 border-b border-white/[0.08] bg-[#131a24] flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-emerald-300 inline-flex items-center gap-1.5">
                  Interactive Lab Site
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSiteFull((f) => !f)}
                    className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-200 inline-flex items-center gap-1 cursor-pointer text-[11px]"
                  >
                    {siteFull ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                    <span>{siteFull ? 'Split View' : 'Full Screen'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSiteFull(false);
                      setViewSiteOpen(false);
                    }}
                    className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer text-[11px]"
                  >
                    Close Site
                  </button>
                </div>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <NetSimLabApp
                  accentColor={accentColor}
                  initialSim={activeRoom.embeddedSim}
                  embedded
                  onUnlockFlag={(flag) => {
                    setTermLines((prev) => [...prev, `[Flag Earned] ${flag}`]);
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-w-0 bg-[#0a0e14]">
              {/* Target Box Control */}
              <div className="shrink-0 p-3 border-b border-white/[0.08] bg-[#121923] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-xs">
                  <Server className="w-4 h-4 text-sky-400 shrink-0" />
                  {machineOn ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-emerald-300">
                        {activeRoom.targetIp}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(activeRoom.targetIp);
                          setCopiedIp(true);
                          window.setTimeout(() => setCopiedIp(false), 1200);
                        }}
                        className="text-slate-400 hover:text-white cursor-pointer"
                        aria-label="Copy target IP"
                      >
                        {copiedIp ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <span className="text-slate-400 font-mono text-[11px] inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {formatTimer(machineSec)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-slate-300">{activeRoom.targetOs} · Offline (sim)</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {activeRoom.embeddedSim && (
                    <button
                      type="button"
                      onClick={() => setViewSiteOpen(true)}
                      className="px-3 py-1 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="w-3 h-3" />
                      View Site
                    </button>
                  )}
                  {!activeRoom.embeddedSim &&
                    (!machineOn ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMachineOn(true);
                          setTermLines((prev) => [
                            ...prev,
                            `[Target Spawned] ${activeRoom.targetIp} (${activeRoom.targetOs}) is ready for simulated testing.`,
                          ]);
                        }}
                        className="px-3 py-1 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3 h-3" />
                        Start Machine
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setMachineSec((s) => s + 1800)}
                          className="px-2 py-1 rounded text-[11px] bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
                        >
                          +30m
                        </button>
                        <button
                          type="button"
                          onClick={() => setMachineOn(false)}
                          className="px-2.5 py-1 rounded text-[11px] bg-rose-600/80 hover:bg-rose-500 text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Square className="w-3 h-3" />
                          Terminate
                        </button>
                      </>
                    ))}
                </div>
              </div>

              {/* AttackBox Header */}
              <div className="shrink-0 px-3 py-1.5 border-b border-white/[0.06] bg-[#0e141c] flex items-center gap-2 text-[11px] text-slate-400">
                <Terminal className="w-3.5 h-3.5 text-sky-400" />
                <span>AttackBox (Simulated Terminal)</span>
                <button
                  type="button"
                  onClick={() => runRoomCommand('help')}
                  className="ml-auto text-sky-300 hover:underline cursor-pointer"
                >
                  Show room commands
                </button>
              </div>

              {/* Terminal Stream */}
              <div
                ref={termScrollRef}
                className="flex-1 min-h-[160px] overflow-y-auto kali-scrollbar p-3.5 font-mono text-xs space-y-1"
              >
                {termLines.map((line, i) => (
                  <pre
                    key={i}
                    className={`m-0 whitespace-pre-wrap break-words ${
                      line.includes('LAB{')
                        ? 'text-emerald-300 font-semibold'
                        : line.startsWith('[')
                          ? 'text-sky-300'
                          : line.startsWith(activeRoom.initialPrompt)
                            ? 'text-white'
                            : 'text-slate-300'
                    }`}
                  >
                    {line}
                  </pre>
                ))}
              </div>

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runRoomCommand(termInput);
                  setTermInput('');
                }}
                className="shrink-0 px-3.5 py-2.5 border-t border-white/[0.08] bg-[#0f151e] flex items-center gap-2 font-mono text-xs"
              >
                <span className="text-emerald-400 shrink-0">{activeRoom.initialPrompt}</span>
                <input
                  value={termInput}
                  onChange={(e) => setTermInput(e.target.value)}
                  placeholder="Type help or a room command..."
                  spellCheck={false}
                  className="flex-1 bg-transparent outline-none text-white placeholder:text-slate-500 min-w-0"
                />
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
