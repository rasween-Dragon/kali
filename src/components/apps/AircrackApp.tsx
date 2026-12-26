import React, { useState } from 'react';
import { Wifi, Radio, ShieldCheck, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { WIFI_APS } from '../../data/mockData';

interface AircrackAppProps {
  accentColor: string;
  onCompleteTask: (taskId: string) => void;
}

export function AircrackApp({ accentColor, onCompleteTask }: AircrackAppProps) {
  const [monitorMode, setMonitorMode] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [selectedBssid, setSelectedBssid] = useState<string>(WIFI_APS[2].bssid);
  const [captured, setCaptured] = useState<Record<string, boolean>>({});
  const [capturing, setCapturing] = useState(false);

  const selected = WIFI_APS.find((ap) => ap.bssid === selectedBssid) || WIFI_APS[0];

  const enableMonitor = () => {
    setMonitorMode(true);
    setScanning(true);
    onCompleteTask('task-wifi');
    window.setTimeout(() => setScanning(false), 900);
  };

  const simulateHandshake = () => {
    setCapturing(true);
    window.setTimeout(() => {
      setCaptured((prev) => ({ ...prev, [selected.bssid]: true }));
      setCapturing(false);
      onCompleteTask('task-wifi');
    }, 1000);
  };

  const signalPercent = (dbm: number) => Math.max(12, Math.min(100, Math.round((dbm + 95) * 1.65)));

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      {/* Control Strip */}
      <div className="shrink-0 p-3 border-b border-white/[0.08] bg-[#131a24] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="text-xs">
            <div className="font-semibold text-white">
              Virtual Adapter: {monitorMode ? 'wlan0mon (Monitor Mode)' : 'wlan0 (Managed Mode)'}
            </div>
            <div className="text-[11px] text-slate-400">
              Simulated radio survey · No real WiFi packets transmitted or captured
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!monitorMode ? (
            <button
              type="button"
              onClick={enableMonitor}
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: accentColor }}
            >
              <Radio className="w-3.5 h-3.5" />
              Enable Monitor Mode
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setScanning(true);
                window.setTimeout(() => setScanning(false), 700);
              }}
              className="px-3 py-1.5 rounded-md text-xs font-medium bg-white/[0.08] hover:bg-white/[0.14] text-slate-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
              Rescan Channels
            </button>
          )}
        </div>
      </div>

      {!monitorMode ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-300 mb-4">
            <Wifi className="w-7 h-7" />
          </div>
          <h3 className="text-base font-semibold text-white">Start Your Simulated WiFi Survey</h3>
          <p className="text-xs text-slate-400 leading-relaxed mt-2">
            Switch the virtual wireless adapter into Monitor Mode to view 5 fictional nearby access
            points, compare WPA3 vs WPA2 vs WEP encryption strength, and practice how handshake
            auditing works safely.
          </p>
          <button
            type="button"
            onClick={enableMonitor}
            className="mt-5 px-4 py-2 rounded-md text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: accentColor }}
          >
            Enable Monitor Mode (wlan0mon)
          </button>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* AP Table */}
          <div className="flex-1 overflow-auto kali-scrollbar border-b lg:border-b-0 lg:border-r border-white/[0.08]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-[#141c28] text-slate-400 border-b border-white/[0.08]">
                <tr>
                  <th className="py-2 px-3 font-medium">Network (ESSID)</th>
                  <th className="py-2 px-3 font-medium">Ch</th>
                  <th className="py-2 px-3 font-medium">Signal</th>
                  <th className="py-2 px-3 font-medium">Security</th>
                  <th className="py-2 px-3 font-medium">Clients</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] tabular-nums">
                {WIFI_APS.map((ap) => {
                  const isSel = ap.bssid === selected.bssid;
                  const pct = signalPercent(ap.signal);
                  const weak = ap.encryption === 'WEP' || ap.encryption === 'Open';
                  return (
                    <tr
                      key={ap.bssid}
                      onClick={() => {
                        setSelectedBssid(ap.bssid);
                        onCompleteTask('task-wifi');
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-100">{ap.essid}</div>
                        <div className="text-[11px] font-mono text-slate-400">{ap.bssid}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-300">
                        {ap.channel}
                        <span className="block text-[10px] text-slate-500">{ap.frequency}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: pct > 65 ? '#34d399' : pct > 40 ? '#fbbf24' : '#f87171',
                              }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-slate-300">{ap.signal} dBm</span>
                        </div>
                      </td>
                      <td
                        className={`py-2.5 px-3 font-medium ${
                          weak ? 'text-rose-300' : ap.encryption === 'WPA3-SAE' ? 'text-emerald-300' : 'text-sky-300'
                        }`}
                      >
                        {ap.encryption}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-300">{ap.clients}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Simple Signal Comparison Bars */}
            <div className="p-4 border-t border-white/[0.06] bg-[#101620]">
              <div className="text-[11px] font-semibold text-slate-400 mb-3">
                Simulated Relative Signal Strength
              </div>
              <div className="space-y-2">
                {WIFI_APS.map((ap) => (
                  <div key={ap.bssid} className="flex items-center gap-3 text-[11px]">
                    <span className="w-36 truncate text-slate-300">{ap.essid}</span>
                    <div className="flex-1 h-2 bg-white/5 rounded overflow-hidden">
                      <div
                        className="h-full rounded transition-all duration-300"
                        style={{
                          width: `${signalPercent(ap.signal)}%`,
                          backgroundColor: ap.bssid === selected.bssid ? accentColor : 'rgba(148,163,184,0.35)',
                        }}
                      />
                    </div>
                    <span className="w-16 text-right font-mono text-slate-400 tabular-nums">
                      {ap.signal} dBm
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Selected AP Assessment */}
          <aside className="lg:w-80 shrink-0 p-4 overflow-y-auto kali-scrollbar bg-[#101620] space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-white">{selected.essid}</h3>
              <p className="text-[11px] font-mono text-slate-400 mt-0.5">{selected.bssid}</p>
            </div>

            <div className="space-y-2 text-xs border-y border-white/[0.06] py-3">
              <div className="flex justify-between">
                <span className="text-slate-400">Encryption</span>
                <span className="font-semibold text-slate-100">{selected.encryption}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Cipher</span>
                <span className="font-mono text-slate-200">{selected.cipher}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Band / Channel</span>
                <span className="text-slate-200">
                  {selected.frequency} · Ch {selected.channel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hardware Vendor</span>
                <span className="text-slate-200">{selected.vendor}</span>
              </div>
            </div>

            <div
              className={`rounded-md border p-3 text-xs flex items-start gap-2 ${
                selected.encryption === 'WEP' || selected.encryption === 'Open'
                  ? 'bg-rose-500/10 border-rose-500/25 text-rose-200'
                  : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
              }`}
            >
              {selected.encryption === 'WEP' || selected.encryption === 'Open' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{selected.note}</span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={simulateHandshake}
                disabled={capturing || selected.encryption === 'Open'}
                className="w-full py-2 rounded-md text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: accentColor }}
              >
                {selected.encryption === 'Open'
                  ? 'No Handshake (Open Network)'
                  : capturing
                    ? 'Listening for simulated 4-way handshake...'
                    : captured[selected.bssid]
                      ? 'Replay Simulated Handshake'
                      : 'Simulate Handshake Capture'}
              </button>

              {captured[selected.bssid] && (
                <div className="text-[11px] bg-[#0b0f14] border border-white/[0.08] rounded-md p-3 font-mono text-emerald-300 space-y-1">
                  <div className="flex items-center gap-1.5 font-sans font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Simulated Capture Complete
                  </div>
                  <div className="text-slate-300 font-sans leading-relaxed">
                    {selected.encryption === 'WPA3-SAE'
                      ? 'WPA3 uses Simultaneous Authentication of Equals—offline dictionary cracking does not work.'
                      : selected.encryption === 'WEP'
                        ? 'WEP leaks keystream weaknesses rapidly. Upgrade router firmware to WPA2/WPA3 immediately.'
                        : 'A real auditor would now test whether the owner chose a weak dictionary passphrase.'}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
