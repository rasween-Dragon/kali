import React, { useState } from 'react';
import { Play, Search, ShieldCheck } from 'lucide-react';
import { MSF_MODULES } from '../../data/mockData';

interface MetasploitAppProps {
  accentColor: string;
}

export function MetasploitApp({ accentColor }: MetasploitAppProps) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(MSF_MODULES[0].id);
  const [rhosts, setRhosts] = useState(MSF_MODULES[0].defaultRhosts);
  const [rport, setRport] = useState(MSF_MODULES[0].defaultRport);
  const [consoleLog, setConsoleLog] = useState<string[]>([
    '       =[ metasploit v6.4-demo (Safe Educational Simulation) ]',
    '+ -- --=[ 4 curated lab scanner modules loaded              ]',
    '+ -- --=[ No real exploit payloads included in this sandbox ]',
    '',
    'Select a module on the left or press "Run Safe Check" to walk through the workflow.',
  ]);
  const [cmdInput, setCmdInput] = useState('');

  const filtered = MSF_MODULES.filter(
    (m) =>
      m.id.toLowerCase().includes(query.toLowerCase()) ||
      m.name.toLowerCase().includes(query.toLowerCase())
  );
  const active = MSF_MODULES.find((m) => m.id === selectedId) || MSF_MODULES[0];

  const handleSelect = (id: string) => {
    const mod = MSF_MODULES.find((m) => m.id === id);
    if (!mod) return;
    setSelectedId(id);
    setRhosts(mod.defaultRhosts);
    setRport(mod.defaultRport);
    setConsoleLog((prev) => [
      ...prev,
      `msf6 > use ${mod.id}`,
      `[*] Selected demo module: ${mod.name}`,
    ]);
  };

  const runCheck = () => {
    const resultLines =
      active.id.includes('ftp')
        ? [
            `msf6 auxiliary(${active.id.split('/').pop()}) > run`,
            `[*] Connecting to simulated host ${rhosts}:${rport}...`,
            `[!] Finding: Anonymous FTP login allowed on files-nas.local (lab simulation).`,
            `[*] Remediation: ${active.remediation}`,
          ]
        : active.id.includes('http_header')
          ? [
              `msf6 auxiliary(${active.id.split('/').pop()}) > run`,
              `[*] Requesting headers from http://${rhosts}:${rport}/portal/login (simulated)...`,
              `[!] Missing: Strict-Transport-Security, Content-Security-Policy, X-Frame-Options`,
              `[*] Remediation: ${active.remediation}`,
            ]
          : active.id.includes('ssh')
            ? [
                `msf6 auxiliary(${active.id.split('/').pop()}) > run`,
                `[+] ${rhosts}:${rport} Banner: SSH-2.0-OpenSSH_8.9p1 Ubuntu (simulated)`,
                `[*] Remediation: ${active.remediation}`,
              ]
            : [
                `msf6 auxiliary(${active.id.split('/').pop()}) > run`,
                `[+] ${rhosts}:22  - TCP OPEN (ssh)`,
                `[+] ${rhosts}:80  - TCP OPEN (http)`,
                `[+] ${rhosts}:8080 - TCP OPEN (http-proxy)`,
                `[*] Remediation: ${active.remediation}`,
              ];

    setConsoleLog((prev) => [...prev, '', ...resultLines]);
  };

  const handleConsoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cmdInput.trim();
    if (!trimmed) return;
    if (trimmed === 'clear') {
      setConsoleLog([]);
    } else if (trimmed === 'show options') {
      setConsoleLog((prev) => [
        ...prev,
        `msf6 > show options`,
        `  RHOSTS = ${rhosts} (lab target)`,
        `  RPORT  = ${rport}`,
      ]);
    } else if (trimmed === 'run' || trimmed === 'check') {
      runCheck();
    } else if (trimmed.startsWith('use ')) {
      const target = trimmed.slice(4).trim();
      const found = MSF_MODULES.find((m) => m.id.includes(target));
      if (found) handleSelect(found.id);
      else setConsoleLog((prev) => [...prev, `msf6 > ${trimmed}`, `[-] Module not found in safe demo catalog.`]);
    } else {
      setConsoleLog((prev) => [
        ...prev,
        `msf6 > ${trimmed}`,
        `[*] Available demo commands: show options, run, check, use <name>, clear`,
      ]);
    }
    setCmdInput('');
  };

  return (
    <div className="flex flex-col md:flex-row h-full bg-[#0d121a] text-slate-100">
      {/* Module List */}
      <aside className="md:w-72 shrink-0 border-b md:border-b-0 md:border-r border-white/[0.08] bg-[#101620] flex flex-col">
        <div className="p-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2 bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search demo modules"
              className="flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto kali-scrollbar divide-y divide-white/[0.05]">
          {filtered.map((mod) => {
            const isSel = mod.id === active.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => handleSelect(mod.id)}
                className={`w-full text-left p-3 transition-colors cursor-pointer ${
                  isSel ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                }`}
              >
                <div className="text-xs font-semibold text-slate-100">{mod.name}</div>
                <div className="text-[11px] font-mono text-sky-300 mt-1 break-all">{mod.id}</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Rank: {mod.rank} · Safe check
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Config & Console */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="shrink-0 p-4 border-b border-white/[0.08] bg-[#131a24] space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">{active.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5 max-w-2xl">{active.description}</p>
            </div>
            <button
              type="button"
              onClick={runCheck}
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <Play className="w-3.5 h-3.5" />
              Run Safe Check
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
            <label className="text-[11px] text-slate-400 space-y-1">
              <span>RHOSTS (simulated target)</span>
              <input
                value={rhosts}
                onChange={(e) => setRhosts(e.target.value)}
                className="w-full bg-[#0b0f14] border border-white/10 rounded px-2.5 py-1.5 text-xs font-mono text-white outline-none focus:border-sky-500"
              />
            </label>
            <label className="text-[11px] text-slate-400 space-y-1">
              <span>RPORT</span>
              <input
                value={rport}
                onChange={(e) => setRport(e.target.value)}
                className="w-full bg-[#0b0f14] border border-white/10 rounded px-2.5 py-1.5 text-xs font-mono text-white outline-none focus:border-sky-500"
              />
            </label>
          </div>

          <div className="flex items-start gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-md px-3 py-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Defense takeaway:</strong> {active.remediation}
            </span>
          </div>
        </div>

        {/* Mock Console Output */}
        <div className="flex-1 overflow-y-auto kali-scrollbar p-4 bg-[#0a0e14] font-mono text-xs space-y-1">
          {consoleLog.map((line, i) => (
            <pre
              key={i}
              className={`m-0 whitespace-pre-wrap break-words ${
                line.startsWith('[!]')
                  ? 'text-amber-300'
                  : line.startsWith('[+]')
                    ? 'text-emerald-300'
                    : line.startsWith('[*]')
                      ? 'text-sky-300'
                      : 'text-slate-300'
              }`}
            >
              {line || ' '}
            </pre>
          ))}
        </div>

        <form
          onSubmit={handleConsoleSubmit}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 border-t border-white/[0.08] bg-[#0f151d] font-mono text-xs"
        >
          <span className="text-rose-400 shrink-0">msf6 &gt;</span>
          <input
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            placeholder="Try: show options, run, clear"
            className="flex-1 bg-transparent outline-none text-white placeholder:text-slate-500"
          />
        </form>
      </div>
    </div>
  );
}
