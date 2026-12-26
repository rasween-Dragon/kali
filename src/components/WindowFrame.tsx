import React, { useEffect, useRef, useState } from 'react';
import {
  Minus,
  Square,
  Copy,
  X,
  HelpCircle,
  PlaySquare,
  ShieldCheck,
  ChevronUp,
} from 'lucide-react';
import { AppId, WindowState } from '../types';
import { TOOL_GUIDES } from '../data/mockData';
import { AppIconGlyph } from './AppIcon';

interface WindowFrameProps {
  win: WindowState;
  isActive: boolean;
  accentColor: string;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onToggleGuide: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (w: number, h: number) => void;
  onOpenTutorial: (appId: AppId) => void;
  children: React.ReactNode;
}

const TOP_PANEL_HEIGHT = 36;

export function WindowFrame({
  win,
  isActive,
  accentColor,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onToggleGuide,
  onMove,
  onResize,
  onOpenTutorial,
  children,
}: WindowFrameProps) {
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeRef = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onWinResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onWinResize);
    return () => window.removeEventListener('resize', onWinResize);
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (dragRef.current) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        const maxX = Math.max(0, window.innerWidth - 180);
        const maxY = Math.max(TOP_PANEL_HEIGHT, window.innerHeight - 60);
        const nextX = Math.max(-win.width + 180, Math.min(maxX, dragRef.current.origX + dx));
        const nextY = Math.max(TOP_PANEL_HEIGHT, Math.min(maxY, dragRef.current.origY + dy));
        onMove(nextX, nextY);
      } else if (resizeRef.current) {
        const dx = e.clientX - resizeRef.current.startX;
        const dy = e.clientY - resizeRef.current.startY;
        const nextW = Math.max(380, Math.min(window.innerWidth - win.x, resizeRef.current.origW + dx));
        const nextH = Math.max(280, Math.min(window.innerHeight - win.y, resizeRef.current.origH + dy));
        onResize(nextW, nextH);
      }
    };
    const handlePointerUp = () => {
      dragRef.current = null;
      resizeRef.current = null;
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onMove, onResize, win.width, win.x, win.y]);

  if (win.minimized) return null;

  const effectivelyMaximized = win.maximized || isMobile;
  const guide = TOOL_GUIDES[win.appId];
  const hasVideo = ['nmap', 'wireshark', 'aircrack', 'password', 'camawareness', 'burpsuite'].includes(
    win.appId
  );

  const frameStyle: React.CSSProperties = effectivelyMaximized
    ? {
        top: `${TOP_PANEL_HEIGHT}px`,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: `calc(100% - ${TOP_PANEL_HEIGHT}px)`,
        zIndex: win.zIndex,
      }
    : {
        top: `${win.y}px`,
        left: `${win.x}px`,
        width: `${win.width}px`,
        height: `${win.height}px`,
        zIndex: win.zIndex,
      };

  return (
    <section
      aria-label={win.title}
      style={frameStyle}
      onPointerDown={onFocus}
      className={`fixed flex flex-col bg-[#111720] text-slate-100 overflow-hidden transition-[box-shadow,border-color] duration-150 ${
        effectivelyMaximized ? 'rounded-none' : 'rounded-lg'
      } ${
        isActive
          ? 'border border-slate-500/45 shadow-2xl shadow-black/75'
          : 'border border-slate-700/50 shadow-xl shadow-black/50 opacity-[0.98]'
      }`}
    >
      {/* Kali XFCE-style Window Titlebar */}
      <div
        onPointerDown={(e) => {
          if (effectivelyMaximized) return;
          if ((e.target as HTMLElement).closest('button')) return;
          onFocus();
          dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: win.x,
            origY: win.y,
          };
        }}
        onDoubleClick={() => {
          if (!isMobile) onToggleMaximize();
        }}
        className={`h-9 shrink-0 flex items-center justify-between px-3 select-none border-b border-white/[0.08] ${
          isActive ? 'bg-[#1a222e]' : 'bg-[#141a24]'
        } ${effectivelyMaximized ? '' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-slate-300 shrink-0" style={isActive ? { color: accentColor } : undefined}>
            <AppIconGlyph appId={win.appId} className="w-4 h-4" />
          </span>
          <span className="text-xs font-semibold tracking-wide text-slate-100 truncate">
            {win.title}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleGuide();
            }}
            title={win.showGuide ? 'Hide beginner guide' : 'Show beginner guide'}
            className="h-6 px-2 rounded text-[11px] font-medium flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:bg-white/10"
            style={win.showGuide ? { color: accentColor, backgroundColor: `${accentColor}1f` } : { color: '#94a3b8' }}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guide</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            aria-label="Minimize window"
            className="w-7 h-6 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMaximize();
              }}
              aria-label={win.maximized ? 'Restore window' : 'Maximize window'}
              className="w-7 h-6 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {win.maximized ? <Copy className="w-3 h-3" /> : <Square className="w-3 h-3" />}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close window"
            className="w-7 h-6 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-rose-600/85 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Collapsible Beginner Explanation Strip */}
      {win.showGuide && guide && (
        <div className="shrink-0 bg-[#151e2b] border-b border-white/[0.08] px-4 py-3 text-xs text-slate-200">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-100">{guide.name}</span>
                <span aria-hidden="true">·</span>
                <span>{guide.category}</span>
                <span aria-hidden="true">·</span>
                <span>Safe Educational Simulation</span>
              </div>
              <p className="text-slate-300 leading-relaxed max-w-4xl">{guide.summary}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{guide.defenseTip}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {hasVideo && (
                <button
                  type="button"
                  onClick={() => onOpenTutorial(win.appId)}
                  className="px-2.5 py-1.5 rounded-md text-[11px] font-medium text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accentColor }}
                >
                  <PlaySquare className="w-3.5 h-3.5" />
                  <span>Watch Guide</span>
                </button>
              )}
              <button
                type="button"
                onClick={onToggleGuide}
                aria-label="Collapse guide"
                className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Window Content Area */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0e131b]">
        {children}
      </div>

      {/* Bottom-Right Resize Handle */}
      {!effectivelyMaximized && (
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            onFocus();
            resizeRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              origW: win.width,
              origH: win.height,
            };
          }}
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-0.5 text-slate-500/60 hover:text-slate-300"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
            <path d="M7 1v6H1l6-6z" />
          </svg>
        </div>
      )}
    </section>
  );
}
