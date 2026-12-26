export type AppId =
  | 'terminal'
  | 'nmap'
  | 'wireshark'
  | 'metasploit'
  | 'aircrack'
  | 'burpsuite'
  | 'password'
  | 'cracklab'
  | 'labarena'
  | 'netsim'
  | 'camawareness'
  | 'tutorials'
  | 'files'
  | 'notes'
  | 'settings'
  | 'guided';

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  showGuide: boolean;
  workspace: number;
  payload?: {
    filePath?: string;
    tutorialId?: AppId;
    initialCommand?: string;
    initialSim?: 'firewall' | 'routing' | 'handshake' | 'lan' | 'tap' | 'soc';
  };
}

export interface DesktopSettings {
  wallpaperId: 'dragon' | 'alpine' | 'topology' | 'obsidian';
  accentColor: string;
  terminalFontSize: number;
  showBeginnerGuidesByDefault: boolean;
  showDesktopLabels: boolean;
}

export interface VirtualFile {
  name: string;
  path: string;
  type: 'folder' | 'file';
  size?: string;
  modified: string;
  content?: string;
  mime?: string;
}

export interface GuidedTask {
  id: string;
  title: string;
  description: string;
  appId: AppId;
  hint: string;
  category: 'Networking' | 'Analysis' | 'Wireless' | 'Web' | 'Defense' | 'Basics';
}

export interface ToolGuideInfo {
  appId: AppId;
  name: string;
  category: string;
  summary: string;
  whatItDoes: string[];
  defenseTip: string;
  sampleCommand?: string;
}

export interface SimHost {
  ip: string;
  hostname: string;
  mac: string;
  vendor: string;
  os: string;
  role: string;
  latencyMs: number;
  ports: {
    port: number;
    protocol: 'tcp' | 'udp';
    state: 'open' | 'filtered' | 'closed';
    service: string;
    version: string;
    risk: 'Low' | 'Medium' | 'High';
  }[];
}

export interface SimPacket {
  id: number;
  time: string;
  src: string;
  dst: string;
  protocol: 'TCP' | 'HTTP' | 'DNS' | 'ARP' | 'ICMP' | 'TLS';
  length: number;
  info: string;
  layers: { name: string; fields: Record<string, string> }[];
  hex: string;
}

export interface SimWifiAP {
  bssid: string;
  essid: string;
  channel: number;
  frequency: string;
  signal: number; // dBm
  encryption: 'WPA3-SAE' | 'WPA2-PSK' | 'WEP' | 'Open';
  cipher: string;
  clients: number;
  vendor: string;
  handshakeCaptured?: boolean;
  note: string;
}

export interface SimHttpRequest {
  id: number;
  method: 'GET' | 'POST';
  host: string;
  path: string;
  status: number;
  size: number;
  mime: string;
  time: string;
  requestHeaders: string;
  requestBody: string;
  responseHeaders: string;
  responseBody: string;
  findings: { severity: 'Info' | 'Low' | 'Medium' | 'High'; title: string; detail: string }[];
}

export interface TutorialStep {
  timestamp: number; // seconds
  duration: number;
  title: string;
  caption: string;
  visualType: 'terminal' | 'cards' | 'table' | 'shield' | 'waveform';
  command?: string;
  outputLines?: string[];
  highlightLabel?: string;
}

export interface VideoTutorial {
  id: AppId;
  title: string;
  subtitle: string;
  durationSec: number;
  level: 'Beginner' | 'Intermediate';
  instructor: string;
  steps: TutorialStep[];
}
