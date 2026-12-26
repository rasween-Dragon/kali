import React from 'react';
import {
  Terminal,
  Radar,
  Activity,
  ShieldAlert,
  Wifi,
  Globe,
  KeyRound,
  CameraOff,
  PlaySquare,
  FolderOpen,
  FileText,
  Settings,
  CheckSquare,
  Flame,
  Swords,
  Network,
} from 'lucide-react';
import { AppId } from '../types';

interface AppIconProps {
  appId: AppId;
  className?: string;
  accent?: string;
}

export const APP_ICON_META: Record<
  AppId,
  { Icon: React.ComponentType<{ className?: string }>; color: string; bg: string }
> = {
  terminal: { Icon: Terminal, color: '#e2e8f0', bg: 'rgba(30, 41, 59, 0.92)' },
  nmap: { Icon: Radar, color: '#38bdf8', bg: 'rgba(14, 165, 233, 0.18)' },
  wireshark: { Icon: Activity, color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.18)' },
  metasploit: { Icon: ShieldAlert, color: '#f87171', bg: 'rgba(239, 68, 68, 0.16)' },
  aircrack: { Icon: Wifi, color: '#34d399', bg: 'rgba(16, 185, 129, 0.16)' },
  burpsuite: { Icon: Globe, color: '#fb923c', bg: 'rgba(249, 115, 22, 0.16)' },
  password: { Icon: KeyRound, color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.16)' },
  cracklab: { Icon: Flame, color: '#fb7185', bg: 'rgba(244, 63, 94, 0.18)' },
  labarena: { Icon: Swords, color: '#4ade80', bg: 'rgba(34, 197, 94, 0.18)' },
  netsim: { Icon: Network, color: '#22d3ee', bg: 'rgba(6, 182, 212, 0.18)' },
  camawareness: { Icon: CameraOff, color: '#f472b6', bg: 'rgba(236, 72, 153, 0.15)' },
  tutorials: { Icon: PlaySquare, color: '#60a5fa', bg: 'rgba(47, 129, 247, 0.2)' },
  files: { Icon: FolderOpen, color: '#93c5fd', bg: 'rgba(59, 130, 246, 0.16)' },
  notes: { Icon: FileText, color: '#cbd5e1', bg: 'rgba(148, 163, 184, 0.16)' },
  settings: { Icon: Settings, color: '#cbd5e1', bg: 'rgba(100, 116, 139, 0.22)' },
  guided: { Icon: CheckSquare, color: '#4ade80', bg: 'rgba(34, 197, 94, 0.16)' },
};

export function AppIconGlyph({ appId, className = 'w-5 h-5' }: AppIconProps) {
  const { Icon } = APP_ICON_META[appId];
  return <Icon className={className} />;
}

export function AppTileIcon({ appId, size = 'md' }: { appId: AppId; size?: 'sm' | 'md' | 'lg' }) {
  const { Icon, color, bg } = APP_ICON_META[appId];
  const dims =
    size === 'sm'
      ? 'w-7 h-7 rounded-md'
      : size === 'lg'
        ? 'w-12 h-12 rounded-xl'
        : 'w-10 h-10 rounded-lg';
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div
      className={`${dims} flex items-center justify-center border border-white/10 shrink-0 shadow-sm`}
      style={{ backgroundColor: bg, color }}
    >
      <Icon className={iconSize} />
    </div>
  );
}
