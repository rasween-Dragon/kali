import React from 'react';
import { RotateCcw } from 'lucide-react';
import { DesktopSettings } from '../../types';
import { ACCENT_PRESETS, WALLPAPERS } from '../../data/mockData';

interface SettingsAppProps {
  settings: DesktopSettings;
  onUpdate: (patch: Partial<DesktopSettings>) => void;
  onResetLab: () => void;
}

export function SettingsApp({ settings, onUpdate, onResetLab }: SettingsAppProps) {
  return (
    <div className="flex-1 overflow-y-auto kali-scrollbar bg-[#0d121a] p-5 space-y-6 text-slate-100">
      {/* Wallpapers */}
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Desktop Wallpaper</h3>
          <p className="text-xs text-slate-400">Choose a background for your simulated Kali Linux desktop.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {WALLPAPERS.map((wp) => {
            const active = settings.wallpaperId === wp.id;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => onUpdate({ wallpaperId: wp.id })}
                className={`text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                  active ? 'border-sky-400 ring-2 ring-sky-500/30' : 'border-white/10 hover:border-white/25'
                }`}
              >
                <div className="aspect-video w-full bg-[#0b1017] overflow-hidden">
                  {wp.src ? (
                    <img
                      src={wp.src}
                      alt={wp.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#0b1017]" />
                  )}
                </div>
                <div className="p-2.5 bg-[#121923]">
                  <div className="text-xs font-semibold text-white">{wp.name}</div>
                  <div className="text-[11px] text-slate-400">{wp.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accent Color */}
      <section className="space-y-3 border-t border-white/[0.08] pt-5">
        <h3 className="text-sm font-semibold text-white">Accent Color</h3>
        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_PRESETS.map((preset) => {
            const active = settings.accentColor === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => onUpdate({ accentColor: preset.value })}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs cursor-pointer transition-colors ${
                  active ? 'border-white/50 bg-white/[0.1] text-white' : 'border-white/10 bg-[#121923] text-slate-300 hover:bg-white/[0.05]'
                }`}
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.value }} />
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Terminal & Guide Defaults */}
      <section className="space-y-4 border-t border-white/[0.08] pt-5">
        <h3 className="text-sm font-semibold text-white">Usability & Learning Defaults</h3>

        <label className="flex items-center justify-between gap-4 text-xs">
          <span>
            <span className="block font-medium text-slate-100">Terminal Font Size</span>
            <span className="text-slate-400">Current size: {settings.terminalFontSize}px</span>
          </span>
          <input
            type="range"
            min={12}
            max={17}
            value={settings.terminalFontSize}
            onChange={(e) => onUpdate({ terminalFontSize: Number(e.target.value) })}
            className="w-36 accent-sky-500 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-4 text-xs cursor-pointer">
          <span>
            <span className="block font-medium text-slate-100">Show beginner guide automatically</span>
            <span className="text-slate-400">Displays a short explanation strip whenever a tool opens.</span>
          </span>
          <input
            type="checkbox"
            checked={settings.showBeginnerGuidesByDefault}
            onChange={(e) => onUpdate({ showBeginnerGuidesByDefault: e.target.checked })}
            className="w-4 h-4 accent-sky-500"
          />
        </label>

        <label className="flex items-center justify-between gap-4 text-xs cursor-pointer">
          <span>
            <span className="block font-medium text-slate-100">Show desktop icon labels</span>
            <span className="text-slate-400">Display tool names beneath icons on the wallpaper.</span>
          </span>
          <input
            type="checkbox"
            checked={settings.showDesktopLabels}
            onChange={(e) => onUpdate({ showDesktopLabels: e.target.checked })}
            className="w-4 h-4 accent-sky-500"
          />
        </label>
      </section>

      {/* Reset */}
      <section className="border-t border-white/[0.08] pt-5 flex items-center justify-between gap-4">
        <div className="text-xs">
          <div className="font-medium text-white">Reset Lab Progress</div>
          <div className="text-slate-400">Clears completed tasks, custom files, and appearance changes.</div>
        </div>
        <button
          type="button"
          onClick={onResetLab}
          className="px-3 py-1.5 rounded-md border border-rose-500/35 bg-rose-500/15 hover:bg-rose-500/25 text-xs font-medium text-rose-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Lab
        </button>
      </section>
    </div>
  );
}
