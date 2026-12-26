import React, { useEffect, useState } from 'react';
import {
  Shield,
  Send,
  GitBranch,
  Network,
  Radar,
  ShieldAlert,
  CheckCircle2,
  Trash2,
  Plus,
  RotateCcw,
  AlertTriangle,
  Clock,
} from 'lucide-react';

export type NetSimId = 'firewall' | 'routing' | 'handshake' | 'lan' | 'tap' | 'soc';

interface NetSimLabAppProps {
  accentColor: string;
  initialSim?: NetSimId;
  embedded?: boolean;
  onUnlockFlag?: (flag: string) => void;
}

const SIM_TABS: { id: NetSimId; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'firewall', label: 'Firewall & ACL', Icon: Shield },
  { id: 'routing', label: 'Packet Routing', Icon: Send },
  { id: 'handshake', label: 'TCP Handshake', Icon: GitBranch },
  { id: 'lan', label: 'LAN ARP/DHCP', Icon: Network },
  { id: 'tap', label: 'Network Tap', Icon: Radar },
  { id: 'soc', label: 'SOC & SIEM', Icon: ShieldAlert },
];

interface FwRule {
  id: number;
  src: string;
  dst: string;
  port: string;
  action: 'ALLOW' | 'DROP';
}

interface SocAlert {
  id: string;
  time: string;
  severity: 'High' | 'Medium' | 'Low';
  title: string;
  source: string;
  host: string;
  verdict: 'True Positive' | 'False Positive';
  rawLog: string;
  detail: string;
}

const SOC_ALERTS: SocAlert[] = [
  {
    id: 'ALT-1041',
    time: '03:42:11',
    severity: 'High',
    title: 'Suspicious PowerShell Encoded Command',
    source: 'EDR / Splunk-Sim',
    host: 'workstation-04',
    verdict: 'True Positive',
    rawLog: 'EventID=4104 User=jsmith Cmd="powershell.exe -enc SQBFAFgA..." Parent="winword.exe"',
    detail: 'Word spawned an encoded PowerShell process right after opening an invoice attachment.',
  },
  {
    id: 'ALT-1042',
    time: '03:43:04',
    severity: 'Medium',
    title: 'Scheduled Vulnerability Scanner Probe',
    source: 'IDS / Elastic-Sim',
    host: 'web-sandbox',
    verdict: 'False Positive',
    rawLog: 'Src=10.10.24.5 Dst=10.10.24.12 Ports="22,80,443" Note="Authorized weekly audit"',
    detail: 'Matches the approved internal security team maintenance window.',
  },
  {
    id: 'ALT-1043',
    time: '03:44:22',
    severity: 'High',
    title: 'Repeated SSH Brute-Force Failures (62x)',
    source: 'AuthLog / Sentinel-Sim',
    host: 'files-nas',
    verdict: 'True Positive',
    rawLog: 'sshd[892]: Failed password for admin from 203.0.113.77 port 51822 ssh2 (count=62)',
    detail: 'External IP sent 62 failed SSH logins in 35 seconds. Recommend blocking & enforcing keys.',
  },
];

const ROUTING_DEVICES = [
  { id: 'computer1', label: 'computer1', ip: '10.10.1.10', x: 75, y: 95 },
  { id: 'computer2', label: 'computer2', ip: '10.10.1.11', x: 75, y: 215 },
  { id: 'switch1', label: 'switch1', ip: 'L2 Switch', x: 225, y: 155 },
  { id: 'router1', label: 'router1', ip: '10.10.1.1 / 2.1', x: 375, y: 155 },
  { id: 'computer3', label: 'computer3', ip: '10.10.2.20', x: 525, y: 95 },
  { id: 'web-server', label: 'web-server', ip: '10.10.2.80', x: 525, y: 215 },
];

export function NetSimLabApp({
  accentColor,
  initialSim = 'firewall',
  embedded = false,
  onUnlockFlag,
}: NetSimLabAppProps) {
  const [sim, setSim] = useState<NetSimId>(initialSim);

  useEffect(() => {
    setSim(initialSim);
  }, [initialSim]);

  // 1. Firewall & ACL state
  const [rules, setRules] = useState<FwRule[]>([
    { id: 1, src: '10.10.24.5', dst: '10.10.24.12', port: '80', action: 'ALLOW' },
  ]);
  const [newSrc, setNewSrc] = useState('198.51.100.44');
  const [newDst, setNewDst] = useState('10.10.24.12');
  const [newPort, setNewPort] = useState('80');
  const [newAction, setNewAction] = useState<'ALLOW' | 'DROP'>('DROP');
  const [fwResult, setFwResult] = useState<{ dosBlocked: boolean; userAllowed: boolean } | null>(null);

  // 2. Packet Routing state
  const [routeSrc, setRouteSrc] = useState('computer1');
  const [routeDst, setRouteDst] = useState('computer3');
  const [routeProto, setRouteProto] = useState<'Ping' | 'TCP' | 'UDP' | 'ARP'>('Ping');
  const [routeLog, setRouteLog] = useState<string[]>([
    'Topology ready. Choose source, destination, and protocol, then click Send Packet.',
  ]);
  const [activeHop, setActiveHop] = useState<number>(-1);
  const [routePath, setRoutePath] = useState<string[]>([]);

  // 3. TCP 3-Way Handshake state
  const [tcpStep, setTcpStep] = useState(0);
  const [tcpLog, setTcpLog] = useState<string[]>(['Connection state: CLOSED. Click SYN to start handshake.']);
  const [tcpError, setTcpError] = useState<string | null>(null);
  const expectedSequence = ['SYN', 'SYN/ACK', 'ACK', 'DATA', 'FIN'];
  const tcpStates = [
    { client: 'CLOSED', server: 'LISTEN' },
    { client: 'SYN_SENT', server: 'SYN_RECEIVED' },
    { client: 'SYN_SENT', server: 'SYN_RECEIVED' },
    { client: 'ESTABLISHED', server: 'ESTABLISHED' },
    { client: 'ESTABLISHED', server: 'ESTABLISHED' },
    { client: 'FIN_WAIT / CLOSED', server: 'CLOSED' },
  ];

  // 4. LAN ARP & DHCP state
  const [dhcpLease, setDhcpLease] = useState<string>('Unassigned');
  const [arpTable, setArpTable] = useState<{ ip: string; mac: string }[]>([
    { ip: '192.168.1.1', mac: '00:1A:2B:3C:4D:01' },
  ]);
  const [lanLog, setLanLog] = useState<string[]>([
    'LAN Ready: computer1, computer2, computer3 connected to switch1.',
  ]);

  // 5. Network Tap state
  const [tapSlot, setTapSlot] = useState<string | null>(null);
  const [tapCapture, setTapCapture] = useState<string>('Place a virtual network tap on a link to inspect traffic.');

  // 6. SOC & SIEM state
  const [selectedAlertId, setSelectedAlertId] = useState(SOC_ALERTS[0].id);
  const [triaged, setTriaged] = useState<Record<string, { choice: string; correct: boolean }>>({});
  const [socTimer, setSocTimer] = useState(300);

  useEffect(() => {
    if (sim !== 'soc') return;
    const t = window.setInterval(() => setSocTimer((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(t);
  }, [sim]);

  // Firewall test runner
  const testFirewall = () => {
    const matchRule = (src: string, dst: string, port: string) =>
      rules.find(
        (r) =>
          (r.src === '*' || r.src === src) &&
          (r.dst === '*' || r.dst === dst) &&
          (r.port === '*' || r.port === port)
      );
    const dosRule = matchRule('198.51.100.44', '10.10.24.12', '80');
    const userRule = matchRule('10.10.24.5', '10.10.24.12', '80');
    const dosBlocked = dosRule?.action === 'DROP';
    const userAllowed = userRule?.action === 'ALLOW';
    setFwResult({ dosBlocked, userAllowed });
    if (dosBlocked && userAllowed) onUnlockFlag?.('LAB{firewall_acl_dos_mitigated}');
  };

  // Packet Routing animation
  const sendPacket = () => {
    if (routeSrc === routeDst) {
      setRouteLog((prev) => [...prev, 'Choose two different devices to send a packet.']);
      return;
    }
    const sameSubnet =
      (routeSrc === 'computer1' || routeSrc === 'computer2') &&
      (routeDst === 'computer1' || routeDst === 'computer2');
    const path =
      routeProto === 'ARP' || sameSubnet
        ? [routeSrc, 'switch1', sameSubnet ? routeDst : 'router1']
        : [routeSrc, 'switch1', 'router1', routeDst];

    setRoutePath(path);
    setActiveHop(0);
    setRouteLog([
      `[START] Sending ${routeProto} packet from ${routeSrc} -> ${routeDst}`,
      `[HOP 1] ${path[0]} wraps frame and forwards to ${path[1]}`,
    ]);

    let hop = 1;
    const id = window.setInterval(() => {
      if (hop >= path.length) {
        window.clearInterval(id);
        setRouteLog((prev) => [
          ...prev,
          routeProto === 'ARP' && !sameSubnet
            ? '[ARP] Reply received from gateway router1 MAC (ARP does not cross routers).'
            : `[DELIVERED] ${routeDst} accepted ${routeProto} packet and sent response.`,
        ]);
        return;
      }
      setActiveHop(hop);
      setRouteLog((prev) => [
        ...prev,
        `[HOP ${hop + 1}] ${path[hop]} inspected header and forwarded onward.`,
      ]);
      hop += 1;
    }, 550);
  };

  // TCP Handshake action
  const triggerTcp = (pkt: string) => {
    const expected = expectedSequence[tcpStep];
    if (pkt !== expected) {
      setTcpError(`Out of order! Expected ${expected} next, not ${pkt}.`);
      return;
    }
    setTcpError(null);
    const dir = pkt === 'SYN/ACK' ? 'Server -> Client' : 'Client -> Server';
    setTcpLog((prev) => [...prev, `[${pkt}] ${dir} accepted (state updated).`]);
    setTcpStep((s) => s + 1);
    if (pkt === 'FIN') onUnlockFlag?.('LAB{tcp_handshake_complete}');
  };

  // LAN DHCP / ARP actions
  const runDhcp = () => {
    setLanLog([
      '1. [DISCOVER] computer1 broadcasts: "Any DHCP server available?"',
      '2. [OFFER]    dhcp-server offers 192.168.1.42 (lease 24h)',
      '3. [REQUEST]  computer1 accepts 192.168.1.42',
      '4. [ACK]      dhcp-server confirms lease! IP configured.',
    ]);
    setDhcpLease('192.168.1.42');
  };

  const runArp = () => {
    setLanLog([
      '1. [ARP Request] Broadcast via switch1: "Who has 192.168.1.20? Tell computer1"',
      '2. [Switch]      Forwards broadcast to computer2 & computer3.',
      '3. [ARP Reply]   computer2 replies unicast: "I am at 52:54:00:AB:12:20"',
      '4. [Cache]       Added 192.168.1.20 -> 52:54:00:AB:12:20 to ARP table.',
    ]);
    setArpTable((prev) =>
      prev.some((e) => e.ip === '192.168.1.20')
        ? prev
        : [...prev, { ip: '192.168.1.20', mac: '52:54:00:AB:12:20' }]
    );
  };

  // Network Tap action
  const placeTap = (slot: string) => {
    setTapSlot(slot);
    if (slot === 'edge') {
      setTapCapture(
        'Captured malicious outbound C2 traffic from workstation-04 -> 198.51.100.99! Flag: LAB{tap_placed_at_egress}'
      );
      onUnlockFlag?.('LAB{tap_placed_at_egress}');
    } else if (slot === 'core') {
      setTapCapture('Captured internal LAN broadcast & SMB traffic — no external C2 beacon visible on this segment.');
    } else if (slot === 'dmz') {
      setTapCapture('Captured normal HTTP web responses only — attacker traffic is exiting the workstation egress link.');
    } else {
      setTapCapture('Captured idle printer status polls (SNMP). Try placing the tap closer to the Internet Edge Link.');
    }
  };

  const activeAlert = SOC_ALERTS.find((a) => a.id === selectedAlertId) || SOC_ALERTS[0];
  const socCorrect = Object.values(triaged).filter((t) => t.correct).length;

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      {/* Simulator Switcher Bar */}
      {!embedded && (
        <div className="shrink-0 flex items-center gap-1 px-3 pt-2 border-b border-white/[0.08] bg-[#131a24] overflow-x-auto kali-scrollbar">
          {SIM_TABS.map(({ id, label, Icon }) => {
            const active = sim === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSim(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-t-md border-b-2 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  active ? 'text-white bg-white/[0.06]' : 'text-slate-400 border-transparent hover:text-slate-200'
                }`}
                style={active ? { borderColor: accentColor } : undefined}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 1. FIREWALL & ACL SIMULATOR */}
      {sim === 'firewall' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Firewall Rule Simulator (Extending Your Network)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Goal: DROP the simulated DoS flood from <code className="text-rose-300">198.51.100.44</code> while keeping legitimate traffic from <code className="text-emerald-300">10.10.24.5</code> ALLOWED on port 80.
              </p>
            </div>
            <button
              type="button"
              onClick={testFirewall}
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: accentColor }}
            >
              Simulate Attack Traffic
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#111822]">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead className="bg-[#151e2b] text-slate-400 border-b border-white/[0.08]">
                <tr>
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Source IP</th>
                  <th className="py-2 px-3">Destination IP</th>
                  <th className="py-2 px-3">Port</th>
                  <th className="py-2 px-3">Action</th>
                  <th className="py-2 px-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {rules.map((r, i) => (
                  <tr key={r.id}>
                    <td className="py-2 px-3 text-slate-400">{i + 1}</td>
                    <td className="py-2 px-3 text-slate-100">{r.src}</td>
                    <td className="py-2 px-3 text-slate-100">{r.dst}</td>
                    <td className="py-2 px-3 text-sky-300">{r.port}</td>
                    <td className={`py-2 px-3 font-semibold ${r.action === 'DROP' ? 'text-rose-300' : 'text-emerald-300'}`}>
                      {r.action}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setRules((prev) => prev.filter((x) => x.id !== r.id))}
                        className="text-slate-400 hover:text-rose-300 cursor-pointer"
                        aria-label="Delete rule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Rule Row */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setRules((prev) => [
                { id: Date.now(), src: newSrc.trim() || '*', dst: newDst.trim() || '*', port: newPort.trim() || '*', action: newAction },
                ...prev,
              ]);
            }}
            className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end bg-[#111822] border border-white/[0.08] rounded-lg p-3"
          >
            <label className="text-[11px] text-slate-400 space-y-1">
              <span>Source IP</span>
              <input value={newSrc} onChange={(e) => setNewSrc(e.target.value)} className="w-full bg-[#0a0e14] border border-white/10 rounded px-2 py-1.5 text-xs font-mono text-white outline-none" />
            </label>
            <label className="text-[11px] text-slate-400 space-y-1">
              <span>Dest IP</span>
              <input value={newDst} onChange={(e) => setNewDst(e.target.value)} className="w-full bg-[#0a0e14] border border-white/10 rounded px-2 py-1.5 text-xs font-mono text-white outline-none" />
            </label>
            <label className="text-[11px] text-slate-400 space-y-1">
              <span>Port</span>
              <input value={newPort} onChange={(e) => setNewPort(e.target.value)} className="w-full bg-[#0a0e14] border border-white/10 rounded px-2 py-1.5 text-xs font-mono text-white outline-none" />
            </label>
            <label className="text-[11px] text-slate-400 space-y-1">
              <span>Action</span>
              <select value={newAction} onChange={(e) => setNewAction(e.target.value as 'ALLOW' | 'DROP')} className="w-full bg-[#0a0e14] border border-white/10 rounded px-2 py-1.5 text-xs text-white outline-none cursor-pointer">
                <option value="DROP">DROP</option>
                <option value="ALLOW">ALLOW</option>
              </select>
            </label>
            <button type="submit" className="h-8 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              Add Rule
            </button>
          </form>

          {fwResult && (
            <div className={`rounded-lg border p-3 text-xs space-y-1 ${fwResult.dosBlocked && fwResult.userAllowed ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-amber-500/10 border-amber-500/30 text-amber-200'}`}>
              <div>DoS flood (198.51.100.44 -&gt; :80): <strong>{fwResult.dosBlocked ? 'DROPPED (Protected)' : 'STILL GETTING THROUGH'}</strong></div>
              <div>Legitimate user (10.10.24.5 -&gt; :80): <strong>{fwResult.userAllowed ? 'ALLOWED (Online)' : 'BLOCKED'}</strong></div>
              {fwResult.dosBlocked && fwResult.userAllowed && (
                <div className="pt-1 font-mono text-emerald-300 font-semibold">
                  Challenge Complete! Flag: LAB&#123;firewall_acl_dos_mitigated&#125;
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. PACKET ROUTING SIMULATOR */}
      {sim === 'routing' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2 bg-[#111822] border border-white/[0.08] rounded-lg p-3">
            <select value={routeSrc} onChange={(e) => setRouteSrc(e.target.value)} className="bg-[#0a0e14] border border-white/10 rounded px-2.5 py-1.5 text-xs text-white cursor-pointer">
              {ROUTING_DEVICES.filter((d) => !['switch1', 'router1'].includes(d.id)).map((d) => (
                <option key={d.id} value={d.id}>From: {d.label}</option>
              ))}
            </select>
            <select value={routeDst} onChange={(e) => setRouteDst(e.target.value)} className="bg-[#0a0e14] border border-white/10 rounded px-2.5 py-1.5 text-xs text-white cursor-pointer">
              {ROUTING_DEVICES.filter((d) => !['switch1', 'router1'].includes(d.id)).map((d) => (
                <option key={d.id} value={d.id}>To: {d.label}</option>
              ))}
            </select>
            <select value={routeProto} onChange={(e) => setRouteProto(e.target.value as 'Ping' | 'TCP' | 'UDP' | 'ARP')} className="bg-[#0a0e14] border border-white/10 rounded px-2.5 py-1.5 text-xs text-white cursor-pointer">
              {['Ping', 'TCP', 'UDP', 'ARP'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <button type="button" onClick={sendPacket} className="px-3.5 py-1.5 rounded text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: accentColor }}>
              <Send className="w-3.5 h-3.5" />
              Send Packet
            </button>
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-[#0a0e14] p-2">
            <svg viewBox="0 0 600 300" className="w-full h-auto max-h-[260px]">
              {[
                ['computer1', 'switch1'],
                ['computer2', 'switch1'],
                ['switch1', 'router1'],
                ['router1', 'computer3'],
                ['router1', 'web-server'],
              ].map(([a, b]) => {
                const d1 = ROUTING_DEVICES.find((d) => d.id === a)!;
                const d2 = ROUTING_DEVICES.find((d) => d.id === b)!;
                const lit = routePath.includes(a) && routePath.includes(b);
                return (
                  <line key={`${a}-${b}`} x1={d1.x} y1={d1.y} x2={d2.x} y2={d2.y} stroke={lit ? accentColor : 'rgba(148,163,184,0.3)'} strokeWidth={lit ? 3 : 1.5} />
                );
              })}
              {ROUTING_DEVICES.map((d) => {
                const isCurrent = routePath[activeHop] === d.id;
                return (
                  <g key={d.id}>
                    <rect x={d.x - 42} y={d.y - 22} width={84} height={44} rx={8} fill={isCurrent ? '#1f3654' : '#131b26'} stroke={isCurrent ? '#34d399' : 'rgba(148,163,184,0.4)'} strokeWidth={isCurrent ? 2.5 : 1.4} />
                    <text x={d.x} y={d.y - 2} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="600">{d.label}</text>
                    <text x={d.x} y={d.y + 13} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">{d.ip}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-[#0a0e14] p-3 font-mono text-xs space-y-1 max-h-40 overflow-y-auto kali-scrollbar">
            {routeLog.map((line, i) => (
              <div key={i} className={line.startsWith('[DELIVERED]') ? 'text-emerald-300' : line.startsWith('[ARP]') ? 'text-amber-300' : 'text-slate-300'}>{line}</div>
            ))}
          </div>
        </div>
      )}

      {/* 3. TCP THREE-WAY HANDSHAKE SIMULATOR */}
      {sim === 'handshake' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">TCP 3-Way Handshake State Simulator</h3>
              <p className="text-xs text-slate-400">Trigger packets in the exact order: SYN → SYN/ACK → ACK → DATA → FIN.</p>
            </div>
            <button type="button" onClick={() => { setTcpStep(0); setTcpError(null); setTcpLog(['Reset. Connection state: CLOSED.']); }} className="px-2.5 py-1 rounded text-xs bg-white/10 hover:bg-white/20 text-slate-200 inline-flex items-center gap-1 cursor-pointer">
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center text-xs">
            <div className="rounded-lg border border-white/10 bg-[#111822] p-3">
              <div className="text-slate-400">Client State</div>
              <div className="font-mono font-semibold text-sky-300 mt-1">{tcpStates[tcpStep]?.client}</div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#111822] p-3">
              <div className="text-slate-400">Server State</div>
              <div className="font-mono font-semibold text-emerald-300 mt-1">{tcpStates[tcpStep]?.server}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {['SYN', 'SYN/ACK', 'ACK', 'DATA', 'FIN'].map((pkt) => (
              <button
                key={pkt}
                type="button"
                disabled={tcpStep >= expectedSequence.length}
                onClick={() => triggerTcp(pkt)}
                className="px-4 py-2 rounded-md border border-white/15 bg-[#151e2c] hover:bg-white/15 text-xs font-mono font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                Send {pkt}
              </button>
            ))}
          </div>

          {tcpError && (
            <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded p-2.5 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {tcpError}
            </div>
          )}

          {tcpStep >= expectedSequence.length && (
            <div className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded p-3 font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Session opened, transferred data, and closed cleanly! Flag: LAB&#123;tcp_handshake_complete&#125;
            </div>
          )}

          <div className="rounded-lg border border-white/[0.08] bg-[#0a0e14] p-3 font-mono text-xs space-y-1">
            {tcpLog.map((l, i) => <div key={i} className="text-slate-300">{l}</div>)}
          </div>
        </div>
      )}

      {/* 4. LAN ARP / DHCP SIMULATOR */}
      {sim === 'lan' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={runDhcp} className="px-3.5 py-1.5 rounded text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: accentColor }}>
              Run DHCP Discover (DORA)
            </button>
            <button type="button" onClick={runArp} className="px-3.5 py-1.5 rounded text-xs font-semibold bg-white/10 hover:bg-white/20 text-white cursor-pointer">
              Send ARP Request (192.168.1.20)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/[0.08] bg-[#111822] p-3.5 space-y-2 text-xs">
              <div className="font-semibold text-white">computer1 Status</div>
              <div className="flex justify-between">
                <span className="text-slate-400">Assigned IPv4 (DHCP)</span>
                <span className="font-mono text-emerald-300">{dhcpLease}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">MAC Address</span>
                <span className="font-mono text-slate-200">52:54:00:AA:10:01</span>
              </div>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-[#111822] p-3.5 space-y-2 text-xs">
              <div className="font-semibold text-white">Live ARP Cache Table</div>
              <div className="space-y-1 font-mono text-[11px]">
                {arpTable.map((entry) => (
                  <div key={entry.ip} className="flex justify-between text-slate-300">
                    <span>{entry.ip}</span>
                    <span className="text-sky-300">{entry.mac}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-[#0a0e14] p-3 font-mono text-xs space-y-1">
            {lanLog.map((l, i) => <div key={i} className="text-slate-300">{l}</div>)}
          </div>
        </div>
      )}

      {/* 5. NETWORK TAP SIMULATOR */}
      {sim === 'tap' && (
        <div className="flex-1 overflow-y-auto kali-scrollbar p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Network Tap Placement Simulator</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose where to attach a passive virtual tap to capture suspicious outbound exfiltration leaving the LAN.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: 'edge', label: 'Internet Edge Link (Router ↔ ISP)', desc: 'Sees all inbound & outbound WAN traffic' },
              { id: 'core', label: 'Internal Core Switch Link', desc: 'Sees internal workstation-to-workstation traffic' },
              { id: 'dmz', label: 'DMZ Public Web Link', desc: 'Sees incoming HTTP traffic to public server' },
              { id: 'printer', label: 'Printer VLAN Segment', desc: 'Sees local print jobs and SNMP polls' },
            ].map((slot) => (
              <button
                key={slot.id}
                type="button"
                onClick={() => placeTap(slot.id)}
                className={`text-left rounded-lg border p-3.5 transition-colors cursor-pointer ${
                  tapSlot === slot.id ? 'bg-sky-500/15 border-sky-400' : 'bg-[#111822] border-white/[0.08] hover:bg-white/[0.05]'
                }`}
              >
                <div className="text-xs font-semibold text-white">{slot.label}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{slot.desc}</div>
              </button>
            ))}
          </div>
          <div className={`rounded-lg border p-3.5 text-xs font-mono ${tapSlot === 'edge' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-[#0a0e14] border-white/[0.08] text-slate-300'}`}>
            {tapCapture}
          </div>
        </div>
      )}

      {/* 6. SOC & SIEM TRIAGE SIMULATOR */}
      {sim === 'soc' && (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          <aside className="lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#101620] overflow-y-auto kali-scrollbar">
            <div className="p-3 border-b border-white/[0.08] flex items-center justify-between text-xs">
              <span className="font-semibold text-white">SIEM Alert Queue</span>
              <span className="font-mono text-amber-300 inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {Math.floor(socTimer / 60)}:{String(socTimer % 60).padStart(2, '0')}
              </span>
            </div>
            {SOC_ALERTS.map((a) => {
              const t = triaged[a.id];
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedAlertId(a.id)}
                  className={`w-full text-left p-3 border-b border-white/[0.05] cursor-pointer transition-colors ${
                    a.id === activeAlert.id ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span className="font-mono">{a.id}</span>
                    <span className={a.severity === 'High' ? 'text-rose-300' : 'text-amber-300'}>{a.severity}</span>
                  </div>
                  <div className="text-xs font-semibold text-white mt-0.5 line-clamp-2">{a.title}</div>
                  {t && (
                    <div className={`text-[10px] mt-1 font-medium ${t.correct ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {t.correct ? 'Triaged accurately' : `Reviewed: ${t.choice}`}
                    </div>
                  )}
                </button>
              );
            })}
          </aside>

          <div className="flex-1 p-4 space-y-4 overflow-y-auto kali-scrollbar">
            <div className="space-y-1">
              <div className="text-[11px] text-slate-400">{activeAlert.source} · Host: {activeAlert.host} · {activeAlert.time}</div>
              <h3 className="text-sm font-semibold text-white">{activeAlert.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{activeAlert.detail}</p>
            </div>
            <pre className="bg-[#0a0e14] border border-white/[0.08] rounded-md p-3 font-mono text-[11px] text-sky-300 whitespace-pre-wrap">
              {activeAlert.rawLog}
            </pre>
            <div className="flex flex-wrap gap-2">
              {(['True Positive', 'False Positive'] as const).map((verdict) => (
                <button
                  key={verdict}
                  type="button"
                  onClick={() => {
                    const correct = verdict === activeAlert.verdict;
                    const next = { ...triaged, [activeAlert.id]: { choice: verdict, correct } };
                    setTriaged(next);
                    if (Object.values(next).filter((v) => v.correct).length === SOC_ALERTS.length) {
                      onUnlockFlag?.('LAB{soc_analyst_triage_complete}');
                    }
                  }}
                  className={`px-3.5 py-2 rounded text-xs font-semibold cursor-pointer ${
                    verdict === 'True Positive' ? 'bg-rose-600/85 hover:bg-rose-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  Mark {verdict}
                </button>
              ))}
            </div>
            <div className="text-xs text-slate-400 tabular-nums">
              Triage accuracy: <strong className="text-white">{socCorrect} / {SOC_ALERTS.length}</strong>
              {socCorrect === SOC_ALERTS.length && (
                <span className="ml-2 font-mono text-emerald-300">Flag: LAB&#123;soc_analyst_triage_complete&#125;</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
