import React, { useEffect, useState } from 'react';
import { Play, RotateCcw, Server, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { LAB_HOSTS } from '../../data/mockData';

interface NmapAppProps {
  accentColor: string;
  onCompleteTask: (taskId: string) => void;
}

const PROFILES = [
  { id: 'quick', label: 'Quick Scan (-T4 -F)', flag: '-T4 -F' },
  { id: 'version', label: 'Service Version (-sV)', flag: '-sV' },
  { id: 'intense', label: 'Intense Scan (-sV -O)', flag: '-sV -O' },
];

export function NmapApp({ accentColor, onCompleteTask }: NmapAppProps) {
  const [target, setTarget] = useState('10.10.24.0/24');
  const [profile, setProfile] = useState('version');
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(100);
  const [selectedIp, setSelectedIp] = useState(LAB_HOSTS[1].ip);
  const [activeTab, setActiveTab] = useState<'ports' | 'topology' | 'output'>('ports');
  const [hasScanned, setHasScanned] = useState(false);

  useEffect(() => {
    if (!scanning) return;
    const timer = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          window.clearInterval(timer);
          setScanning(false);
          setHasScanned(true);
          onCompleteTask('task-nmap');
          return 100;
        }
        return p + 12;
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [scanning, onCompleteTask]);

  const startScan = () => {
    setProgress(0);
    setScanning(true);
  };

  const results =
    target.includes('/24') || !target.trim()
      ? LAB_HOSTS
      : LAB_HOSTS.filter((h) => h.ip === target.trim() || h.hostname.includes(target.trim()));
  const displayedHosts = results.length ? results : LAB_HOSTS;
  const activeHost = displayedHosts.find((h) => h.ip === selectedIp) || displayedHosts[0];
  const profileObj = PROFILES.find((p) => p.id === profile) || PROFILES[1];

  const rawOutput = displayedHosts
    .map((h) => {
      const lines = [
        `Nmap scan report for ${h.hostname} (${h.ip})`,
        `Host is up (${(h.latencyMs / 1000).toFixed(4)}s latency).`,
        'PORT      STATE     SERVICE         VERSION',
        ...h.ports.map(
          (p) => `${`${p.port}/${p.protocol}`.padEnd(9)} ${p.state.padEnd(9)} ${p.service.padEnd(15)} ${p.version}`
        ),
        `OS details (sim): ${h.os}`,
        `MAC Address: ${h.mac} (${h.vendor})`,
      ];
      return lines.join('\n');
    })
    .join('\n\n');

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      {/* Control Toolbar */}
      <div className="shrink-0 p-3 border-b border-white/[0.08] bg-[#131a24] flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <label htmlFor="nmap-target" className="text-xs text-slate-400 shrink-0">
            Target
          </label>
          <input
            id="nmap-target"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="flex-1 bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs font-mono text-white outline-none focus:border-sky-500"
          />
        </div>
        <select
          aria-label="Scan profile"
          value={profile}
          onChange={(e) => setProfile(e.target.value)}
          className="bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-sky-500 cursor-pointer"
        >
          {PROFILES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={startScan}
          disabled={scanning}
          className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 transition-opacity"
          style={{ backgroundColor: accentColor }}
        >
          {scanning ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          <span>{scanning ? `Scanning ${Math.min(progress, 100)}%` : 'Start Scan'}</span>
        </button>
      </div>

      {/* Command Preview & Progress */}
      <div className="shrink-0 px-3 py-2 border-b border-white/[0.06] bg-[#0f151e] flex items-center justify-between gap-4">
        <code className="text-[11px] text-sky-300 truncate">
          nmap {profileObj.flag} {target || '10.10.24.0/24'}
        </code>
        <div className="flex items-center gap-2 text-[11px] text-slate-400 shrink-0 tabular-nums">
          {hasScanned && !scanning && (
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Complete
            </span>
          )}
          <span>{displayedHosts.length} simulated hosts</span>
        </div>
      </div>

      {scanning && (
        <div className="h-1 w-full bg-white/5 shrink-0 overflow-hidden">
          <div
            className="h-full transition-all duration-150"
            style={{ width: `${Math.min(progress, 100)}%`, backgroundColor: accentColor }}
          />
        </div>
      )}

      {/* Main Split View */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row">
        {/* Hosts Sidebar */}
        <aside className="md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-white/[0.08] overflow-y-auto kali-scrollbar bg-[#101620]">
          <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 border-b border-white/[0.06]">
            Discovered Lab Hosts
          </div>
          {displayedHosts.map((host) => {
            const active = activeHost.ip === host.ip;
            const highCount = host.ports.filter((p) => p.risk === 'High').length;
            return (
              <button
                key={host.ip}
                type="button"
                onClick={() => setSelectedIp(host.ip)}
                className={`w-full text-left px-3 py-2.5 border-b border-white/[0.05] transition-colors cursor-pointer ${
                  active ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-100">
                    <Server className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    {host.ip}
                  </span>
                  {highCount > 0 && (
                    <span className="text-[11px] text-amber-300 inline-flex items-center gap-0.5">
                      <ShieldAlert className="w-3 h-3" />
                      {highCount}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                  {host.hostname} · {host.role}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Detail Panel */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Tabs */}
          <div className="shrink-0 flex items-center gap-1 px-3 pt-2 border-b border-white/[0.08] bg-[#111822]">
            {[
              { id: 'ports' as const, label: 'Ports & Services' },
              { id: 'topology' as const, label: 'Subnet Map' },
              { id: 'output' as const, label: 'Raw Output' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-t-md border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-white border-sky-400 bg-white/[0.04]'
                    : 'text-slate-400 border-transparent hover:text-slate-200'
                }`}
                style={activeTab === tab.id ? { borderColor: accentColor } : undefined}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-auto kali-scrollbar p-4">
            {activeTab === 'ports' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-white/[0.06]">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {activeHost.hostname} ({activeHost.ip})
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {activeHost.os} · {activeHost.vendor} · Latency {activeHost.latencyMs} ms
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-400">{activeHost.mac}</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-slate-400 border-b border-white/[0.08]">
                        <th className="py-2 pr-4 font-medium">Port</th>
                        <th className="py-2 pr-4 font-medium">State</th>
                        <th className="py-2 pr-4 font-medium">Service</th>
                        <th className="py-2 pr-4 font-medium">Version</th>
                        <th className="py-2 font-medium">Exposure</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] tabular-nums">
                      {activeHost.ports.map((p) => (
                        <tr key={`${p.port}-${p.protocol}`} className="hover:bg-white/[0.03]">
                          <td className="py-2.5 pr-4 font-mono text-slate-100">
                            {p.port}/{p.protocol}
                          </td>
                          <td className="py-2.5 pr-4 text-slate-200">{p.state}</td>
                          <td className="py-2.5 pr-4 font-mono text-sky-300">{p.service}</td>
                          <td className="py-2.5 pr-4 text-slate-300">{p.version}</td>
                          <td
                            className={`py-2.5 font-medium ${
                              p.risk === 'High'
                                ? 'text-rose-300'
                                : p.risk === 'Medium'
                                  ? 'text-amber-300'
                                  : 'text-emerald-300'
                            }`}
                          >
                            {p.risk} risk
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'topology' && (
              <div className="flex flex-col items-center justify-center min-h-[280px]">
                <svg viewBox="0 0 600 320" className="w-full max-w-xl h-auto">
                  {displayedHosts.map((h, idx) => {
                    const angles = [-140, -40, 40, 140];
                    const rad = (angles[idx % angles.length] * Math.PI) / 180;
                    const cx = 300 + Math.cos(rad) * 190;
                    const cy = 160 + Math.sin(rad) * 95;
                    const isSel = h.ip === activeHost.ip;
                    return (
                      <g key={h.ip} onClick={() => setSelectedIp(h.ip)} className="cursor-pointer">
                        <line
                          x1={300}
                          y1={160}
                          x2={cx}
                          y2={cy}
                          stroke={isSel ? accentColor : 'rgba(148,163,184,0.35)'}
                          strokeWidth={isSel ? 2 : 1.25}
                          strokeDasharray={isSel ? undefined : '4 4'}
                        />
                        <circle
                          cx={cx}
                          cy={cy}
                          r={28}
                          fill={isSel ? '#1d2b40' : '#131b26'}
                          stroke={isSel ? accentColor : 'rgba(148,163,184,0.4)'}
                          strokeWidth={1.8}
                        />
                        <text
                          x={cx}
                          y={cy + 4}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          .{h.ip.split('.')[3]}
                        </text>
                        <text
                          x={cx}
                          y={cy + 44}
                          textAnchor="middle"
                          fill="#cbd5e1"
                          fontSize="11"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {h.role}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx={300} cy={160} r={34} fill="#182436" stroke={accentColor} strokeWidth={2.2} />
                  <text
                    x={300}
                    y={156}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Kali Lab
                  </text>
                  <text
                    x={300}
                    y={170}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    10.10.24.10
                  </text>
                </svg>
                <p className="text-xs text-slate-400 mt-2">
                  Click any simulated node to inspect its open ports and service banners.
                </p>
              </div>
            )}

            {activeTab === 'output' && (
              <pre className="text-xs font-mono text-slate-200 leading-relaxed whitespace-pre-wrap bg-[#0b0f14] border border-white/[0.08] rounded-md p-4">
                {`Starting Nmap 7.94 (https://nmap.org) [SAFE SIMULATION]\n\n${rawOutput}\n\nNmap done: ${displayedHosts.length} IP addresses scanned in 1.42 seconds`}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
