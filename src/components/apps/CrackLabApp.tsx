import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Square,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Cpu,
  RotateCcw,
  Lock,
} from 'lucide-react';
import {
  HASHCAT_MODES,
  HASHCAT_SAMPLES,
  HASHCAT_WORDLISTS,
  HYDRA_TARGETS,
} from '../../data/arenaData';

interface CrackLabAppProps {
  accentColor: string;
  onCompleteTask: (taskId: string) => void;
}

type LabTab = 'hashcat' | 'hydra';
type AttackMode = '0' | '3' | 'rule';

export function CrackLabApp({ accentColor, onCompleteTask }: CrackLabAppProps) {
  const [tab, setTab] = useState<LabTab>('hashcat');

  // Hashcat state
  const [sampleId, setSampleId] = useState(HASHCAT_SAMPLES[0].id);
  const [modeCode, setModeCode] = useState(HASHCAT_SAMPLES[0].modeCode);
  const [attackMode, setAttackMode] = useState<AttackMode>('0');
  const [wordlistName, setWordlistName] = useState<keyof typeof HASHCAT_WORDLISTS>('rockyou-mini.txt');
  const [mask, setMask] = useState('?d?d?d?d');
  const [hcRunning, setHcRunning] = useState(false);
  const [hcProgress, setHcProgress] = useState(0);
  const [hcTested, setHcTested] = useState(0);
  const [hcLog, setHcLog] = useState<string[]>([
    'hashcat (v6.2.6-edu) ready — Safe Offline Simulation.',
    'Select a sample hash, attack mode (-a 0 dictionary, -a 3 mask, or rule mutation), and click Start.',
  ]);
  const [hcResult, setHcResult] = useState<'idle' | 'cracked' | 'exhausted'>('idle');
  const hcTimer = useRef<number | null>(null);

  // Hydra state
  const [targetId, setTargetId] = useState(HYDRA_TARGETS[0].id);
  const [hydraUser, setHydraUser] = useState(HYDRA_TARGETS[0].validUser);
  const [hydraList, setHydraList] = useState<keyof typeof HASHCAT_WORDLISTS>('lab-common.txt');
  const [threads, setThreads] = useState(4);
  const [fail2banEnabled, setFail2banEnabled] = useState(false);
  const [hyRunning, setHyRunning] = useState(false);
  const [hyLog, setHyLog] = useState<string[]>([
    'Hydra v9.5-edu ready — Simulated Authorized Lab Auditing.',
    'Toggle Fail2Ban Defense to watch how rate limiting stops online password guessing.',
  ]);
  const [hyResult, setHyResult] = useState<'idle' | 'found' | 'blocked' | 'exhausted'>('idle');
  const hyTimer = useRef<number | null>(null);

  const sample = HASHCAT_SAMPLES.find((s) => s.id === sampleId) || HASHCAT_SAMPLES[0];
  const hcMode = HASHCAT_MODES.find((m) => m.code === modeCode) || HASHCAT_MODES[0];
  const target = HYDRA_TARGETS.find((t) => t.id === targetId) || HYDRA_TARGETS[0];

  useEffect(() => {
    return () => {
      if (hcTimer.current) window.clearInterval(hcTimer.current);
      if (hyTimer.current) window.clearInterval(hyTimer.current);
    };
  }, []);

  const stopHashcat = () => {
    if (hcTimer.current) {
      window.clearInterval(hcTimer.current);
      hcTimer.current = null;
    }
    setHcRunning(false);
  };

  const stopHydra = () => {
    if (hyTimer.current) {
      window.clearInterval(hyTimer.current);
      hyTimer.current = null;
    }
    setHyRunning(false);
  };

  const hcCommand =
    attackMode === '3'
      ? `hashcat -m ${modeCode} -a 3 hash.txt ${mask}`
      : attackMode === 'rule'
        ? `hashcat -m ${modeCode} -a 0 hash.txt ${wordlistName} -r best64.rule`
        : `hashcat -m ${modeCode} -a 0 hash.txt ${wordlistName}`;

  const hydraCommand =
    target.service === 'http-post-form'
      ? `hydra -l ${hydraUser} -P ${hydraList} -t ${threads} ${target.ip} http-post-form "/login:user=^USER^&pass=^PASS^:Invalid"`
      : `hydra -l ${hydraUser} -P ${hydraList} -t ${threads} ${target.service}://${target.ip}:${target.port}`;

  const runHashcat = () => {
    stopHashcat();
    setHcRunning(true);
    setHcProgress(0);
    setHcTested(0);
    setHcResult('idle');
    onCompleteTask('task-password');

    const baseCandidates =
      attackMode === '3'
        ? ['0000', '0123', '1111', '1212', '1234', '2026', '4321', '7777', '9999']
        : attackMode === 'rule'
          ? [...HASHCAT_WORDLISTS['mutated-rules.txt'], 'summer2026!', 'P@ssword']
          : [...HASHCAT_WORDLISTS[wordlistName], 'P@ssword'];

    const mismatchMode = sample.modeCode !== modeCode;
    setHcLog([
      `$ ${hcCommand}`,
      `Hash mode: ${hcMode.name} (-m ${hcMode.code}) · Simulated speed: ${hcMode.speedLabel}`,
      mismatchMode
        ? `[!] Note: Selected hash mode (-m ${modeCode}) differs from sample format (-m ${sample.modeCode}). Running check anyway...`
        : `[*] Loaded 1 hash (${sample.label}). Starting simulation...`,
    ]);

    let idx = 0;
    hcTimer.current = window.setInterval(() => {
      if (idx >= baseCandidates.length) {
        stopHashcat();
        setHcProgress(100);
        setHcResult('exhausted');
        setHcLog((prev) => [
          ...prev,
          '',
          sample.plaintext
            ? `[-] Status: Exhausted — try matching mode (-m ${sample.modeCode}) or switch attack type (${sample.attackHint === 'mask' ? 'Brute-Force Mask ?d?d?d?d' : sample.attackHint === 'rule' ? 'Rule Mutation' : 'Dictionary'}).`
            : '[+] Status: Exhausted — bcrypt salt + high work factor resisted offline guessing!',
        ]);
        return;
      }

      const candidate = baseCandidates[idx];
      const pct = Math.round(((idx + 1) / baseCandidates.length) * 100);
      setHcProgress(pct);
      setHcTested((t) => t + (attackMode === '3' ? 1250 : 1));

      const matched =
        !mismatchMode &&
        sample.plaintext !== null &&
        candidate.toLowerCase() === sample.plaintext.toLowerCase() &&
        ((attackMode === '3' && sample.attackHint === 'mask' && mask.includes('?d')) ||
          (attackMode === 'rule' && (sample.attackHint === 'rule' || sample.attackHint === 'dict')) ||
          (attackMode === '0' && sample.attackHint !== 'mask'));

      setHcLog((prev) => [
        ...prev.slice(-14),
        `  [${String(pct).padStart(3, ' ')}%] Testing candidate "${candidate}" ... ${matched ? 'MATCH!' : 'miss'}`,
      ]);

      if (matched) {
        stopHashcat();
        setHcProgress(100);
        setHcResult('cracked');
        setHcLog((prev) => [
          ...prev,
          '',
          `[+] CRACKED: ${sample.hash}:${sample.plaintext}`,
          `[*] ${sample.explanation}`,
        ]);
        return;
      }

      idx += 1;
    }, 240);
  };

  const runHydra = () => {
    stopHydra();
    setHyRunning(true);
    setHyResult('idle');
    onCompleteTask('task-password');

    const candidates = HASHCAT_WORDLISTS[hydraList];
    const listWithTarget =
      candidates.includes(target.validPass)
        ? candidates
        : [...candidates.slice(0, 6), target.validPass];

    setHyLog([
      `$ ${hydraCommand}`,
      `[DATA] attacking ${target.service}://${target.ip}:${target.port}/ (simulated lab host)`,
      fail2banEnabled
        ? '[DEFENSE] Fail2Ban active — IP will be throttled after 4 failed attempts.'
        : '[INFO] Rate limiting disabled on this lab target.',
    ]);

    let idx = 0;
    let fails = 0;
    hyTimer.current = window.setInterval(() => {
      if (idx >= listWithTarget.length) {
        stopHydra();
        setHyResult('exhausted');
        setHyLog((prev) => [...prev, '[STATUS] Wordlist finished — no valid password found.']);
        return;
      }

      const candidate = listWithTarget[idx];
      const ok =
        hydraUser.trim().toLowerCase() === target.validUser && candidate === target.validPass;

      if (fail2banEnabled && fails >= 4 && !ok) {
        stopHydra();
        setHyResult('blocked');
        setHyLog((prev) => [
          ...prev,
          `[DEFENSE] 429 / Connection refused by Fail2Ban after ${fails} failed logins!`,
          '[+] Simulated defender successfully blocked the brute-force source IP.',
        ]);
        return;
      }

      if (ok) {
        stopHydra();
        setHyResult('found');
        setHyLog((prev) => [
          ...prev,
          `[${target.port}][${target.service}] host: ${target.ip}   login: ${target.validUser}   password: ${candidate}`,
          '[+] 1 valid password found! (Educational simulation complete)',
        ]);
        return;
      }

      fails += 1;
      setHyLog((prev) => [
        ...prev.slice(-14),
        `[ATTEMPT ${idx + 1}] user="${hydraUser}" pass="${candidate}" -> Auth failed`,
      ]);
      idx += 1;
    }, Math.max(120, Math.round(520 / Math.max(1, threads / 3))));
  };

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      {/* Mode Switch Tabs */}
      <div className="shrink-0 flex items-center gap-1 px-3 pt-2 border-b border-white/[0.08] bg-[#131a24]">
        <button
          type="button"
          onClick={() => setTab('hashcat')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
            tab === 'hashcat' ? 'text-white bg-white/[0.05]' : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
          style={tab === 'hashcat' ? { borderColor: accentColor } : undefined}
        >
          <Flame className="w-3.5 h-3.5 text-rose-400" />
          Hashcat (Offline Hashes)
        </button>
        <button
          type="button"
          onClick={() => setTab('hydra')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
            tab === 'hydra' ? 'text-white bg-white/[0.05]' : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
          style={tab === 'hydra' ? { borderColor: accentColor } : undefined}
        >
          <Lock className="w-3.5 h-3.5 text-amber-300" />
          Hydra (Online Services)
        </button>
        <span className="ml-auto pb-1.5 text-[11px] text-emerald-300 hidden sm:inline">
          Safe Offline Simulation
        </span>
      </div>

      {tab === 'hashcat' ? (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          {/* Config Sidebar */}
          <aside className="lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#101620] p-4 space-y-4 overflow-y-auto kali-scrollbar">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-300 block">
                Sample Target Hash
              </label>
              <select
                value={sampleId}
                onChange={(e) => {
                  const found = HASHCAT_SAMPLES.find((s) => s.id === e.target.value);
                  if (!found) return;
                  setSampleId(found.id);
                  setModeCode(found.modeCode);
                  if (found.attackHint === 'mask') {
                    setAttackMode('3');
                    setMask(found.maskExample);
                  } else if (found.attackHint === 'rule') {
                    setAttackMode('rule');
                  } else {
                    setAttackMode('0');
                  }
                  setHcResult('idle');
                  setHcProgress(0);
                }}
                className="w-full bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-sky-500 cursor-pointer"
              >
                {HASHCAT_SAMPLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <div className="font-mono text-[10px] text-slate-400 break-all bg-[#0b0f14] border border-white/[0.06] rounded p-2">
                {sample.hash}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-300 block">
                Hash Algorithm (-m)
              </label>
              <select
                value={modeCode}
                onChange={(e) => setModeCode(e.target.value)}
                className="w-full bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none cursor-pointer"
              >
                {HASHCAT_MODES.map((m) => (
                  <option key={m.code} value={m.code}>
                    -m {m.code} · {m.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 leading-relaxed">{hcMode.strengthNote}</p>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-300 block">Attack Mode (-a)</span>
              <div className="grid grid-cols-3 gap-1 bg-[#0b0f14] p-1 rounded-md border border-white/[0.06]">
                {[
                  { id: '0' as const, label: 'Dictionary' },
                  { id: '3' as const, label: 'Mask / BF' },
                  { id: 'rule' as const, label: 'Rules' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAttackMode(opt.id)}
                    className={`py-1.5 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                      attackMode === opt.id ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {attackMode === '3' ? (
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-300 block">
                  Brute-Force Mask (?d digit, ?l lower, ?u upper, ?s symbol)
                </label>
                <input
                  value={mask}
                  onChange={(e) => setMask(e.target.value)}
                  className="w-full bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs font-mono text-white outline-none focus:border-sky-500"
                />
                <div className="flex flex-wrap gap-1.5">
                  {['?d?d?d?d', '?l?l?l?l', '?u?l?l?l?d?d'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMask(preset)}
                      className="px-2 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.12] font-mono text-[10px] text-sky-300 cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-300 block">
                  Wordlist File
                </label>
                <select
                  value={wordlistName}
                  onChange={(e) => setWordlistName(e.target.value as keyof typeof HASHCAT_WORDLISTS)}
                  className="w-full bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none cursor-pointer"
                >
                  {Object.keys(HASHCAT_WORDLISTS).map((wl) => (
                    <option key={wl} value={wl}>
                      {wl} ({HASHCAT_WORDLISTS[wl].length} words)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={runHashcat}
                disabled={hcRunning}
                className="flex-1 py-2 rounded-md text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                <Play className="w-3.5 h-3.5" />
                {hcRunning ? 'Running...' : 'Start Hashcat'}
              </button>
              <button
                type="button"
                onClick={stopHashcat}
                disabled={!hcRunning}
                className="px-3 py-2 rounded-md text-xs bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 disabled:opacity-40 cursor-pointer"
                aria-label="Stop Hashcat"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>

          {/* Output & GPU Telemetry */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="shrink-0 p-3.5 border-b border-white/[0.08] bg-[#121923] space-y-2.5">
              <code className="block text-[11px] font-mono text-sky-300 truncate">{hcCommand}</code>
              <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
                <div>
                  <span className="text-[10px] text-slate-400 block">Simulated Rate</span>
                  <span className="font-mono text-slate-100 inline-flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-sky-400" />
                    {hcMode.speedLabel.replace(' (sim GPU)', '')}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Candidates</span>
                  <span className="font-mono text-slate-100">{hcTested.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Status</span>
                  <span
                    className={`font-semibold ${
                      hcResult === 'cracked'
                        ? 'text-amber-300'
                        : hcResult === 'exhausted'
                          ? 'text-emerald-300'
                          : 'text-slate-200'
                    }`}
                  >
                    {hcRunning
                      ? 'Running'
                      : hcResult === 'cracked'
                        ? 'Cracked'
                        : hcResult === 'exhausted'
                          ? 'Exhausted'
                          : 'Ready'}
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full transition-all duration-150"
                  style={{ width: `${hcProgress}%`, backgroundColor: accentColor }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto kali-scrollbar p-4 bg-[#0a0e14] font-mono text-xs space-y-1">
              {hcLog.map((line, i) => (
                <pre
                  key={i}
                  className={`m-0 whitespace-pre-wrap break-words ${
                    line.startsWith('[+] CRACKED')
                      ? 'text-amber-300 font-semibold'
                      : line.startsWith('[+]')
                        ? 'text-emerald-300'
                        : line.startsWith('[!]')
                          ? 'text-amber-200'
                          : line.startsWith('[*]')
                            ? 'text-sky-300'
                            : line.startsWith('$')
                              ? 'text-white font-semibold'
                              : 'text-slate-300'
                  }`}
                >
                  {line || ' '}
                </pre>
              ))}
            </div>

            <div className="shrink-0 p-3 border-t border-white/[0.08] bg-[#101620] text-xs text-emerald-300 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Defender takeaway: Replace MD5/SHA-1/unsalted hashes with salted Argon2id or bcrypt
                and enforce 14+ character passphrases so GPU guessing becomes impractical.
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          {/* Hydra Controls */}
          <aside className="lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#101620] p-4 space-y-4 overflow-y-auto kali-scrollbar">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-300 block">
                Lab Target Service
              </label>
              <select
                value={targetId}
                onChange={(e) => {
                  const found = HYDRA_TARGETS.find((t) => t.id === e.target.value);
                  if (!found) return;
                  setTargetId(found.id);
                  setHydraUser(found.validUser);
                  setHyResult('idle');
                }}
                className="w-full bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none cursor-pointer"
              >
                {HYDRA_TARGETS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.service.toUpperCase()} · {t.ip}:{t.port} ({t.host})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 leading-relaxed">{target.note}</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-300 block">Username (-l)</label>
              <input
                value={hydraUser}
                onChange={(e) => setHydraUser(e.target.value)}
                className="w-full bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs font-mono text-white outline-none focus:border-sky-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-300 block">Wordlist (-P)</label>
              <select
                value={hydraList}
                onChange={(e) => setHydraList(e.target.value as keyof typeof HASHCAT_WORDLISTS)}
                className="w-full bg-[#0b0f14] border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none cursor-pointer"
              >
                {Object.keys(HASHCAT_WORDLISTS).map((wl) => (
                  <option key={wl} value={wl}>
                    {wl}
                  </option>
                ))}
              </select>
            </div>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="font-semibold text-slate-300">Threads (-t)</span>
                <span className="font-mono text-slate-400 tabular-nums">{threads} parallel</span>
              </div>
              <input
                type="range"
                min={1}
                max={16}
                value={threads}
                onChange={(e) => setThreads(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </label>

            <label className="flex items-start gap-2.5 text-xs bg-[#0b0f14] border border-white/10 rounded-md p-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={fail2banEnabled}
                onChange={(e) => setFail2banEnabled(e.target.checked)}
                className="mt-0.5 accent-emerald-500"
              />
              <span>
                <span className="block font-semibold text-emerald-300">Enable Fail2Ban Defense</span>
                <span className="text-[11px] text-slate-400">
                  Simulate rate limiting that locks out repeated failed logins.
                </span>
              </span>
            </label>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={runHydra}
                disabled={hyRunning}
                className="flex-1 py-2 rounded-md text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                <Play className="w-3.5 h-3.5" />
                {hyRunning ? 'Auditing...' : 'Start Hydra'}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopHydra();
                  setHyResult('idle');
                  setHyLog(['Hydra v9.5-edu reset. Ready for next simulation.']);
                }}
                className="px-3 py-2 rounded-md text-xs bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 cursor-pointer"
                aria-label="Reset Hydra"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>

          {/* Hydra Console */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="shrink-0 p-3.5 border-b border-white/[0.08] bg-[#121923] flex flex-wrap items-center justify-between gap-2">
              <code className="text-[11px] font-mono text-sky-300 break-all">{hydraCommand}</code>
              {hyResult === 'blocked' && (
                <span className="text-xs font-semibold text-emerald-300 inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  Blocked by Fail2Ban
                </span>
              )}
              {hyResult === 'found' && (
                <span className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" />
                  Weak Credential Found
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto kali-scrollbar p-4 bg-[#0a0e14] font-mono text-xs space-y-1">
              {hyLog.map((line, i) => (
                <pre
                  key={i}
                  className={`m-0 whitespace-pre-wrap break-words ${
                    line.startsWith('[DEFENSE]')
                      ? 'text-emerald-300 font-semibold'
                      : line.startsWith('[+]')
                        ? 'text-amber-300 font-semibold'
                        : line.startsWith('[') && line.includes('password:')
                          ? 'text-amber-200 font-semibold'
                          : line.startsWith('$')
                            ? 'text-white font-semibold'
                            : 'text-slate-300'
                  }`}
                >
                  {line}
                </pre>
              ))}
            </div>

            <div className="shrink-0 p-3 border-t border-white/[0.08] bg-[#101620] text-xs text-emerald-300 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Remediation:</strong> {target.remediation}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
