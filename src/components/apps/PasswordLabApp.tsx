import React, { useMemo, useState } from 'react';
import { KeyRound, Play, ShieldCheck, AlertTriangle } from 'lucide-react';
import { MINI_WORDLIST, SAMPLE_HASHES } from '../../data/mockData';

interface PasswordLabAppProps {
  accentColor: string;
  onCompleteTask: (taskId: string) => void;
}

function evaluateStrength(pw: string) {
  if (!pw) return { score: 0, label: 'Empty', entropy: 0, crackTime: '—' };
  let charset = 0;
  if (/[a-z]/.test(pw)) charset += 26;
  if (/[A-Z]/.test(pw)) charset += 26;
  if (/[0-9]/.test(pw)) charset += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) charset += 32;
  const entropy = Math.round(pw.length * Math.log2(Math.max(charset, 1)));
  const inWordlist = MINI_WORDLIST.includes(pw.toLowerCase());

  if (inWordlist || entropy < 32) {
    return { score: 1, label: 'Very Weak', entropy, crackTime: 'Less than 1 second' };
  }
  if (entropy < 50) {
    return { score: 2, label: 'Weak', entropy, crackTime: 'Minutes to hours' };
  }
  if (entropy < 70) {
    return { score: 3, label: 'Moderate', entropy, crackTime: 'Months to years' };
  }
  return { score: 4, label: 'Strong', entropy, crackTime: 'Centuries (offline resistant)' };
}

export function PasswordLabApp({ accentColor, onCompleteTask }: PasswordLabAppProps) {
  const [selectedId, setSelectedId] = useState(SAMPLE_HASHES[0].id);
  const [running, setRunning] = useState(false);
  const [attempts, setAttempts] = useState<string[]>([]);
  const [result, setResult] = useState<'idle' | 'cracked' | 'resisted'>('idle');
  const [customPw, setCustomPw] = useState('summer2026!');

  const active = SAMPLE_HASHES.find((h) => h.id === selectedId) || SAMPLE_HASHES[0];
  const strength = useMemo(() => evaluateStrength(customPw), [customPw]);

  const runDictionaryCheck = () => {
    setRunning(true);
    setAttempts([]);
    setResult('idle');
    onCompleteTask('task-password');

    let i = 0;
    const timer = window.setInterval(() => {
      const candidate = MINI_WORDLIST[i];
      if (!candidate) {
        window.clearInterval(timer);
        setRunning(false);
        setResult('resisted');
        return;
      }
      setAttempts((prev) => [...prev.slice(-7), candidate]);
      if (active.plaintext && candidate === active.plaintext) {
        window.clearInterval(timer);
        setRunning(false);
        setResult('cracked');
        return;
      }
      i += 1;
    }, 110);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full bg-[#0d121a] text-slate-100 overflow-y-auto lg:overflow-hidden">
      {/* Left: Sample Hash Dictionary Audit */}
      <div className="flex-1 flex flex-col border-b lg:border-b-0 lg:border-r border-white/[0.08] min-h-0">
        <div className="p-4 border-b border-white/[0.08] bg-[#131a24] space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-300" />
            <h3 className="text-sm font-semibold text-white">
              Simulated Dictionary Audit (John / Hashcat Demo)
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Select a fake training hash and test it against a tiny 20-word educational wordlist to
            see why common passwords and unsalted legacy hashes fail quickly.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto kali-scrollbar p-4 space-y-3">
          <div className="grid grid-cols-1 gap-2">
            {SAMPLE_HASHES.map((item) => {
              const isSel = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setAttempts([]);
                    setResult('idle');
                  }}
                  className={`text-left rounded-md border p-3 transition-colors cursor-pointer ${
                    isSel
                      ? 'bg-white/[0.08] border-sky-400/60'
                      : 'bg-[#101620] border-white/[0.07] hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-100">{item.label}</span>
                    <span className="text-[11px] text-slate-400">{item.algorithm}</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400 truncate mt-1">
                    {item.hash}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={runDictionaryCheck}
            disabled={running}
            className="px-4 py-2 rounded-md text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: accentColor }}
          >
            <Play className="w-3.5 h-3.5" />
            {running ? 'Testing sample wordlist...' : 'Run Dictionary Check'}
          </button>

          {(attempts.length > 0 || result !== 'idle') && (
            <div className="bg-[#0a0e14] border border-white/[0.08] rounded-md p-3 font-mono text-[11px] space-y-1">
              <div className="text-slate-400">rockyou-mini.txt candidates tested:</div>
              {attempts.map((a, idx) => (
                <div key={`${a}-${idx}`} className="text-slate-300">
                  trying &quot;{a}&quot; ...{' '}
                  {active.plaintext === a ? (
                    <span className="text-amber-300 font-semibold">MATCH</span>
                  ) : (
                    <span className="text-slate-500">no match</span>
                  )}
                </div>
              ))}

              {result === 'cracked' && (
                <div className="pt-2 mt-2 border-t border-white/[0.08] text-amber-300 font-sans text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Simulated match found: <strong>{active.plaintext}</strong>. {active.note}
                  </span>
                </div>
              )}

              {result === 'resisted' && (
                <div className="pt-2 mt-2 border-t border-white/[0.08] text-emerald-300 font-sans text-xs flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Wordlist exhausted—hash resisted simulation. {active.note}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Password Strength & Entropy Lab */}
      <aside className="lg:w-80 shrink-0 p-4 bg-[#101620] space-y-4 overflow-y-auto kali-scrollbar">
        <div>
          <h3 className="text-sm font-semibold text-white">Password Strength Checker</h3>
          <p className="text-xs text-slate-400 mt-1">
            Everything stays locally in your browser. Never enter a real personal password.
          </p>
        </div>

        <label className="block space-y-1.5 text-xs text-slate-300">
          <span>Test a sample passphrase</span>
          <input
            value={customPw}
            onChange={(e) => setCustomPw(e.target.value)}
            placeholder="Try: correct-horse-lantern-7"
            className="w-full bg-[#0b0f14] border border-white/10 rounded-md px-3 py-2 font-mono text-xs text-white outline-none focus:border-sky-500"
          />
        </label>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((seg) => (
              <div
                key={seg}
                className="h-2 flex-1 rounded-full transition-colors"
                style={{
                  backgroundColor:
                    strength.score >= seg
                      ? strength.score <= 1
                        ? '#f43f5e'
                        : strength.score === 2
                          ? '#f59e0b'
                          : strength.score === 3
                            ? '#38bdf8'
                            : '#10b981'
                      : 'rgba(255,255,255,0.08)',
                }}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs tabular-nums">
            <span className="font-semibold text-slate-100">{strength.label}</span>
            <span className="text-slate-400">{strength.entropy} bits entropy</span>
          </div>
        </div>

        <div className="rounded-md border border-white/[0.08] bg-[#0b0f14] p-3 text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-400">Length</span>
            <span className="font-mono text-slate-100 tabular-nums">{customPw.length} chars</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Estimated resistance</span>
            <span className="font-medium text-slate-100 text-right">{strength.crackTime}</span>
          </div>
        </div>

        <div className="space-y-1.5 text-xs text-slate-300">
          <div className="font-semibold text-white">Try stronger examples:</div>
          {[
            'maple-river-cobalt-92',
            'K7!qP2#vR9$mX4@z',
          ].map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setCustomPw(ex)}
              className="w-full text-left font-mono text-[11px] px-2.5 py-1.5 rounded bg-white/[0.05] hover:bg-white/[0.1] text-sky-300 cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
