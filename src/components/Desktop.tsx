import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Terminal,
  FolderOpen,
  PlaySquare,
  CheckSquare,
  Settings,
  Shield,
  Volume2,
  Wifi,
  Lock,
} from 'lucide-react';
import { AppId, DesktopSettings, VirtualFile, WindowState } from '../types';
import {
  DESKTOP_ICONS,
  GUIDED_TASKS,
  INITIAL_FILES,
  TOOL_GUIDES,
  WALLPAPERS,
} from '../data/mockData';
import { AppIconGlyph, AppTileIcon } from './AppIcon';
import { WindowFrame } from './WindowFrame';
import { TerminalApp } from './apps/TerminalApp';
import { NmapApp } from './apps/NmapApp';
import { WiresharkApp } from './apps/WiresharkApp';
import { MetasploitApp } from './apps/MetasploitApp';
import { AircrackApp } from './apps/AircrackApp';
import { BurpSuiteApp } from './apps/BurpSuiteApp';
import { PasswordLabApp } from './apps/PasswordLabApp';
import { CrackLabApp } from './apps/CrackLabApp';
import { LabArenaApp } from './apps/LabArenaApp';
import { NetSimLabApp } from './apps/NetSimLabApp';
import { CamAwarenessApp } from './apps/CamAwarenessApp';
import { VideoTutorialsApp } from './apps/VideoTutorialsApp';
import { FileManagerApp } from './apps/FileManagerApp';
import { NotesApp } from './apps/NotesApp';
import { SettingsApp } from './apps/SettingsApp';
import { GuidedLabApp } from './apps/GuidedLabApp';

const STORAGE_KEY_SETTINGS = 'kali-sim-settings-v1';
const STORAGE_KEY_TASKS = 'kali-sim-tasks-v1';
const STORAGE_KEY_FILES = 'kali-sim-files-v1';

const DEFAULT_SETTINGS: DesktopSettings = {
  wallpaperId: 'dragon',
  accentColor: '#2f81f7',
  terminalFontSize: 13,
  showBeginnerGuidesByDefault: true,
  showDesktopLabels: true,
};

const APP_CATEGORIES: { label: string; apps: AppId[] }[] = [
  { label: '01. Information Gathering', apps: ['nmap'] },
  { label: '02. Sniffing & Spoofing', apps: ['wireshark'] },
  { label: '03. Wireless Auditing', apps: ['aircrack'] },
  { label: '04. Web Application Analysis', apps: ['burpsuite'] },
  { label: '05. Exploitation Frameworks', apps: ['metasploit'] },
  { label: '06. Password & Awareness Labs', apps: ['cracklab', 'password', 'camawareness'] },
  { label: '07. Learning & Guides', apps: ['labarena', 'netsim', 'guided', 'tutorials'] },
  { label: '08. System & Accessories', apps: ['terminal', 'files', 'notes', 'settings'] },
];

const DEFAULT_WINDOW_SIZES: Record<AppId, { w: number; h: number }> = {
  terminal: { w: 720, h: 460 },
  nmap: { w: 860, h: 560 },
  wireshark: { w: 920, h: 580 },
  metasploit: { w: 880, h: 560 },
  aircrack: { w: 880, h: 560 },
  burpsuite: { w: 900, h: 570 },
  password: { w: 860, h: 540 },
  cracklab: { w: 940, h: 610 },
  labarena: { w: 1020, h: 650 },
  netsim: { w: 940, h: 610 },
  camawareness: { w: 900, h: 580 },
  tutorials: { w: 920, h: 590 },
  files: { w: 780, h: 500 },
  notes: { w: 660, h: 460 },
  settings: { w: 640, h: 540 },
  guided: { w: 460, h: 560 },
};

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function Desktop({ onLock }: { onLock?: () => void }) {
  const [settings, setSettings] = useState<DesktopSettings>(() =>
    safeLoad(STORAGE_KEY_SETTINGS, DEFAULT_SETTINGS)
  );
  const [completedTasks, setCompletedTasks] = useState<string[]>(() =>
    safeLoad(STORAGE_KEY_TASKS, [])
  );
  const [files, setFiles] = useState<VirtualFile[]>(() =>
    safeLoad(STORAGE_KEY_FILES, INITIAL_FILES)
  );
  const [workspace, setWorkspace] = useState<number>(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuQuery, setMenuQuery] = useState('');
  const [clock, setClock] = useState(() => new Date());
  const [nextZ, setNextZ] = useState(20);
  const [activeWinId, setActiveWinId] = useState<string | null>('win-terminal-boot');
  const [toast, setToast] = useState<string | null>(null);

  const [windows, setWindows] = useState<WindowState[]>(() => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const boot: WindowState[] = [
      {
        id: 'win-terminal-boot',
        appId: 'terminal',
        title: 'kali@lab: ~ (Terminal)',
        x: isDesktop ? 136 : 16,
        y: isDesktop ? 64 : 44,
        width: isDesktop ? 720 : 640,
        height: isDesktop ? 480 : 440,
        zIndex: 12,
        minimized: false,
        maximized: false,
        showGuide: false,
        workspace: 1,
      },
    ];
    if (isDesktop) {
      boot.push({
        id: 'win-guided-boot',
        appId: 'guided',
        title: 'Guided Lab Tasks',
        x: Math.max(400, window.innerWidth - 470),
        y: 64,
        width: 430,
        height: Math.min(580, window.innerHeight - 96),
        zIndex: 11,
        minimized: false,
        maximized: false,
        showGuide: false,
        workspace: 1,
      });
    }
    return boot;
  });

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(completedTasks));
    } catch {
      // ignore
    }
  }, [completedTasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FILES, JSON.stringify(files));
    } catch {
      // ignore
    }
  }, [files]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  const completeTask = (taskId: string) => {
    setCompletedTasks((prev) => {
      if (prev.includes(taskId)) return prev;
      const task = GUIDED_TASKS.find((t) => t.id === taskId);
      if (task) showToast(`Task completed: ${task.title}`);
      return [...prev, taskId];
    });
  };

  const toggleTask = (taskId: string) => {
    setCompletedTasks((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const openApp = (appId: AppId, payload?: WindowState['payload']) => {
    setMenuOpen(false);
    setMenuQuery('');

    // Focus existing single-instance window (except terminal or when opening a new note/tutorial)
    const existing = windows.find(
      (w) => w.appId === appId && appId !== 'terminal' && !payload?.filePath && !payload?.tutorialId
    );
    const z = nextZ + 1;
    setNextZ(z);

    if (existing) {
      setWorkspace(existing.workspace);
      setActiveWinId(existing.id);
      setWindows((prev) =>
        prev.map((w) => (w.id === existing.id ? { ...w, minimized: false, zIndex: z } : w))
      );
      return;
    }

    // If tutorial/notes already open, update its payload instead of stacking duplicates
    const reusable = windows.find(
      (w) => w.appId === appId && (appId === 'tutorials' || appId === 'notes')
    );
    if (reusable) {
      setWorkspace(reusable.workspace);
      setActiveWinId(reusable.id);
      setWindows((prev) =>
        prev.map((w) =>
          w.id === reusable.id
            ? { ...w, minimized: false, zIndex: z, payload: { ...w.payload, ...payload } }
            : w
        )
      );
      return;
    }

    const size = DEFAULT_WINDOW_SIZES[appId];
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
    const offset = (windows.length % 6) * 26;
    const width = Math.min(size.w, Math.max(380, vw - 60));
    const height = Math.min(size.h, Math.max(320, vh - 80));
    const x = Math.max(16, Math.min(vw - width - 20, Math.round((vw - width) / 2) + offset - 30));
    const y = Math.max(46, Math.min(vh - height - 20, 56 + offset));

    const id = `win-${appId}-${Date.now()}`;
    const newWin: WindowState = {
      id,
      appId,
      title: TOOL_GUIDES[appId].name,
      x,
      y,
      width,
      height,
      zIndex: z,
      minimized: false,
      maximized: false,
      showGuide: settings.showBeginnerGuidesByDefault && appId !== 'guided' && appId !== 'settings',
      workspace,
      payload,
    };

    setWindows((prev) => [...prev, newWin]);
    setActiveWinId(id);
  };

  const focusWindow = (id: string) => {
    const z = nextZ + 1;
    setNextZ(z);
    setActiveWinId(id);
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, zIndex: z, minimized: false } : w)));
  };

  const closeWindow = (id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    if (activeWinId === id) setActiveWinId(null);
  };

  const updateWindow = (id: string, patch: Partial<WindowState>) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  };

  const createFile = (file: VirtualFile) => {
    setFiles((prev) => [...prev, file]);
  };

  const deleteFile = (path: string) => {
    setFiles((prev) => prev.filter((f) => f.path !== path));
  };

  const saveFile = (path: string, content: string) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.path === path
          ? {
              ...f,
              content,
              size: `${new Blob([content]).size} B`,
              modified: new Date().toISOString().slice(0, 16).replace('T', ' '),
            }
          : f
      )
    );
  };

  const resetLab = () => {
    setSettings(DEFAULT_SETTINGS);
    setCompletedTasks([]);
    setFiles(INITIAL_FILES);
    localStorage.removeItem(STORAGE_KEY_SETTINGS);
    localStorage.removeItem(STORAGE_KEY_TASKS);
    localStorage.removeItem(STORAGE_KEY_FILES);
    showToast('Lab settings and progress reset to defaults.');
  };

  const wallpaper = useMemo(
    () => WALLPAPERS.find((w) => w.id === settings.wallpaperId) || WALLPAPERS[0],
    [settings.wallpaperId]
  );

  const visibleWindows = windows.filter((w) => w.workspace === workspace);
  const timeString = clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateString = clock.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  const filteredMenuCategories = APP_CATEGORIES.map((cat) => ({
    ...cat,
    apps: cat.apps.filter((id) =>
      TOOL_GUIDES[id].name.toLowerCase().includes(menuQuery.trim().toLowerCase()) ||
      TOOL_GUIDES[id].category.toLowerCase().includes(menuQuery.trim().toLowerCase())
    ),
  })).filter((cat) => cat.apps.length > 0);

  return (
    <div
      className="relative w-full h-screen overflow-hidden select-none bg-[#0b1017] text-slate-100"
      onPointerDown={() => {
        if (menuOpen) setMenuOpen(false);
      }}
    >
      {/* Wallpaper Layer */}
      {wallpaper.src ? (
        <img
          src={wallpaper.src}
          alt={wallpaper.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/35 pointer-events-none" />

      {/* Kali XFCE Top Panel */}
      <header
        onPointerDown={(e) => e.stopPropagation()}
        className="fixed top-0 left-0 right-0 h-9 z-[900] bg-[#0f141c]/95 backdrop-blur-md border-b border-white/[0.08] flex items-center justify-between gap-2 px-2"
      >
        {/* Left: Applications Menu + Quick Launch + Workspaces */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="h-7 px-2.5 rounded text-xs font-semibold text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: menuOpen ? `${settings.accentColor}38` : 'rgba(255,255,255,0.06)',
              border: menuOpen ? `1px solid ${settings.accentColor}` : '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <Shield className="w-3.5 h-3.5" style={{ color: settings.accentColor }} />
            <span>Kali Lab</span>
          </button>

          <div className="hidden sm:flex items-center gap-0.5 pl-1 border-l border-white/10">
            <button
              type="button"
              onClick={() => openApp('terminal')}
              title="Open Terminal"
              className="w-7 h-7 rounded flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => openApp('files')}
              title="Open File Manager"
              className="w-7 h-7 rounded flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => openApp('tutorials')}
              title="Open Video Walkthroughs"
              className="w-7 h-7 rounded flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <PlaySquare className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="hidden md:flex items-center gap-0.5 pl-1 border-l border-white/10">
            {[1, 2].map((ws) => (
              <button
                key={ws}
                type="button"
                onClick={() => setWorkspace(ws)}
                className={`w-6 h-6 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                  workspace === ws ? 'text-white font-semibold' : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
                style={workspace === ws ? { backgroundColor: `${settings.accentColor}45` } : undefined}
                title={`Switch to Workspace ${ws}`}
              >
                {ws}
              </button>
            ))}
          </div>
        </div>

        {/* Center: Open Window Taskbar Buttons */}
        <div className="flex-1 flex items-center gap-1 overflow-x-auto kali-scrollbar px-1 min-w-0">
          {visibleWindows.map((win) => {
            const focused = activeWinId === win.id && !win.minimized;
            return (
              <button
                key={win.id}
                type="button"
                onClick={() => {
                  if (focused) updateWindow(win.id, { minimized: true });
                  else focusWindow(win.id);
                }}
                className={`h-7 px-2.5 rounded text-[11px] flex items-center gap-1.5 max-w-[165px] shrink-0 transition-colors cursor-pointer border-b-2 ${
                  focused
                    ? 'bg-white/[0.11] text-white'
                    : win.minimized
                      ? 'bg-transparent text-slate-400 border-transparent hover:bg-white/[0.06]'
                      : 'bg-white/[0.04] text-slate-200 border-transparent hover:bg-white/[0.08]'
                }`}
                style={focused ? { borderBottomColor: settings.accentColor } : undefined}
              >
                <AppIconGlyph appId={win.appId} className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{win.title}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Tasks Progress, Settings, Tray & Clock */}
        <div className="flex items-center gap-2 shrink-0 text-[11px] text-slate-300">
          <button
            type="button"
            onClick={() => openApp('guided')}
            className="hidden sm:inline-flex items-center gap-1.5 h-7 px-2 rounded hover:bg-white/10 text-slate-200 cursor-pointer tabular-nums whitespace-nowrap"
            title="Guided Lab Progress"
          >
            <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {completedTasks.length}/{GUIDED_TASKS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openApp('settings')}
            aria-label="Open Desktop Settings"
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          {onLock && (
            <button
              type="button"
              onClick={onLock}
              aria-label="Lock session"
              title="Lock / Log Out"
              className="w-7 h-7 rounded flex items-center justify-center hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="hidden lg:flex items-center gap-2 px-1.5 text-slate-400">
            <Wifi className="w-3.5 h-3.5" />
            <Volume2 className="w-3.5 h-3.5" />
          </div>

          <div className="text-[11px] font-mono text-slate-200 whitespace-nowrap pr-1 tabular-nums">
            <span className="hidden sm:inline text-slate-400 mr-1.5">{dateString}</span>
            <span>{timeString}</span>
          </div>
        </div>
      </header>

      {/* Applications Dropdown Menu */}
      {menuOpen && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed top-10 left-2 z-[950] w-[320px] max-w-[calc(100vw-16px)] max-h-[calc(100vh-56px)] rounded-lg bg-[#121923]/98 backdrop-blur-xl border border-white/15 shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="p-2.5 border-b border-white/[0.08]">
            <div className="flex items-center gap-2 bg-[#0a0f15] border border-white/10 rounded-md px-2.5 py-1.5">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
                autoFocus
                placeholder="Search tools & apps..."
                className="flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto kali-scrollbar p-2 space-y-2.5">
            {filteredMenuCategories.map((cat) => (
              <div key={cat.label} className="space-y-1">
                <div className="px-2 text-[10px] font-semibold tracking-wide text-slate-400">
                  {cat.label}
                </div>
                {cat.apps.map((appId) => (
                  <button
                    key={appId}
                    type="button"
                    onClick={() => openApp(appId)}
                    className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-white/[0.08] text-left cursor-pointer transition-colors"
                  >
                    <AppTileIcon appId={appId} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-100 truncate">
                        {TOOL_GUIDES[appId].name}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {TOOL_GUIDES[appId].category}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ))}
            {filteredMenuCategories.length === 0 && (
              <div className="text-xs text-slate-400 text-center py-6">No matching tool found.</div>
            )}
          </div>

          <div className="p-2 border-t border-white/[0.08] bg-[#0d121a] text-[10px] text-slate-400 flex items-center justify-between px-3">
            <span>Educational Simulation Only</span>
            <span>kali@lab</span>
          </div>
        </div>
      )}

      {/* Desktop Icon Grid */}
      <main className="relative z-[1] w-full h-full pt-12 px-3 pb-4 overflow-y-auto sm:overflow-hidden">
        <div className="grid grid-flow-row sm:grid-flow-col grid-cols-3 sm:grid-cols-none sm:grid-rows-[repeat(6,88px)] gap-2 w-full sm:w-fit">
          {DESKTOP_ICONS.map((icon) => (
            <button
              key={icon.appId}
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 768) {
                  openApp(icon.appId);
                }
              }}
              onDoubleClick={() => openApp(icon.appId)}
              className="group w-full sm:w-[92px] h-[84px] rounded-lg flex flex-col items-center justify-center gap-1.5 px-1.5 hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-colors cursor-pointer"
            >
              <AppTileIcon appId={icon.appId} size="md" />
              {settings.showDesktopLabels && (
                <span className="text-[11px] font-medium text-slate-100 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] leading-tight text-center line-clamp-2">
                  {icon.label}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Quiet corner attribution note when desktop is visible */}
        <div className="hidden lg:block fixed bottom-3 right-4 text-[11px] text-slate-300/70 pointer-events-none select-none">
          Kali Lab Simulator · Double-click any icon or open Kali Lab menu · Safe offline simulation
        </div>
      </main>

      {/* Active Windows Layer */}
      {visibleWindows.map((win) => (
        <WindowFrame
          key={win.id}
          win={win}
          isActive={activeWinId === win.id}
          accentColor={settings.accentColor}
          onFocus={() => focusWindow(win.id)}
          onClose={() => closeWindow(win.id)}
          onMinimize={() => updateWindow(win.id, { minimized: true })}
          onToggleMaximize={() => updateWindow(win.id, { maximized: !win.maximized })}
          onToggleGuide={() => updateWindow(win.id, { showGuide: !win.showGuide })}
          onMove={(x, y) => updateWindow(win.id, { x, y })}
          onResize={(width, height) => updateWindow(win.id, { width, height })}
          onOpenTutorial={(appId) => openApp('tutorials', { tutorialId: appId })}
        >
          {win.appId === 'terminal' && (
            <TerminalApp
              fontSize={settings.terminalFontSize}
              accentColor={settings.accentColor}
              files={files}
              onCreateFile={createFile}
              onOpenApp={(id) => openApp(id)}
              onCompleteTask={completeTask}
              initialCommand={win.payload?.initialCommand}
            />
          )}
          {win.appId === 'nmap' && (
            <NmapApp accentColor={settings.accentColor} onCompleteTask={completeTask} />
          )}
          {win.appId === 'wireshark' && (
            <WiresharkApp accentColor={settings.accentColor} onCompleteTask={completeTask} />
          )}
          {win.appId === 'metasploit' && <MetasploitApp accentColor={settings.accentColor} />}
          {win.appId === 'aircrack' && (
            <AircrackApp accentColor={settings.accentColor} onCompleteTask={completeTask} />
          )}
          {win.appId === 'burpsuite' && (
            <BurpSuiteApp accentColor={settings.accentColor} onCompleteTask={completeTask} />
          )}
          {win.appId === 'password' && (
            <PasswordLabApp accentColor={settings.accentColor} onCompleteTask={completeTask} />
          )}
          {win.appId === 'cracklab' && (
            <CrackLabApp accentColor={settings.accentColor} onCompleteTask={completeTask} />
          )}
          {win.appId === 'labarena' && (
            <LabArenaApp accentColor={settings.accentColor} onCompleteTask={completeTask} />
          )}
          {win.appId === 'netsim' && (
            <NetSimLabApp
              accentColor={settings.accentColor}
              initialSim={win.payload?.initialSim}
            />
          )}
          {win.appId === 'camawareness' && (
            <CamAwarenessApp accentColor={settings.accentColor} onCompleteTask={completeTask} />
          )}
          {win.appId === 'tutorials' && (
            <VideoTutorialsApp
              accentColor={settings.accentColor}
              initialTutorialId={win.payload?.tutorialId}
              onOpenApp={(id) => openApp(id)}
              onCompleteTask={completeTask}
            />
          )}
          {win.appId === 'files' && (
            <FileManagerApp
              accentColor={settings.accentColor}
              files={files}
              onCreateFile={createFile}
              onDeleteFile={deleteFile}
              onOpenNote={(filePath) => openApp('notes', { filePath })}
            />
          )}
          {win.appId === 'notes' && (
            <NotesApp
              accentColor={settings.accentColor}
              files={files}
              filePath={win.payload?.filePath}
              onSaveFile={saveFile}
            />
          )}
          {win.appId === 'settings' && (
            <SettingsApp
              settings={settings}
              onUpdate={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
              onResetLab={resetLab}
            />
          )}
          {win.appId === 'guided' && (
            <GuidedLabApp
              accentColor={settings.accentColor}
              completedIds={completedTasks}
              onToggleTask={toggleTask}
              onOpenApp={(id, tutorialId) => openApp(id, tutorialId ? { tutorialId } : undefined)}
            />
          )}
        </WindowFrame>
      ))}

      {/* Task Completion Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[980] px-4 py-2 rounded-lg bg-[#121a26] border border-emerald-500/35 text-xs font-medium text-emerald-200 shadow-2xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
