import React, { useState } from 'react';
import { CameraOff, ShieldCheck, AlertTriangle, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { CAM_AWARENESS_AVATAR } from '../../data/mockData';

interface CamAwarenessAppProps {
  accentColor: string;
  onCompleteTask: (taskId: string) => void;
}

const STAGES = [
  {
    step: 1,
    title: 'Social-Engineering Lure',
    summary:
      'An attacker sends an unexpected link promising a prize, photo filter, or urgent video check. No real link is generated in this simulator.',
    redFlags: ['Shortened or misspelled domain', 'Urgency ("verify within 2 minutes")', 'Unsolicited message from a stranger or compromised friend'],
  },
  {
    step: 2,
    title: 'Fake Framing Page',
    summary:
      'The deceptive webpage shows a friendly template (such as "Free Filter Preview") designed to make a browser permission prompt feel normal.',
    redFlags: ['Generic brand copy or awkward grammar', 'No clear privacy policy or legitimate video feature', 'Asking for camera access before explaining why'],
  },
  {
    step: 3,
    title: 'Browser Permission Gate',
    summary:
      'Modern browsers block silent camera access. Scammers depend on users clicking "Allow" without reading which domain is asking.',
    redFlags: ['Unfamiliar domain name inside the permission dialog', 'No reason for a contest or invoice page to use your camera'],
  },
  {
    step: 4,
    title: 'Safe Defense Response',
    summary:
      'Clicking "Block", closing the tab, and revoking unexpected permissions in browser settings stops camera phishing completely.',
    redFlags: ['Watch for the camera indicator icon in your address bar', 'Check the physical LED next to your webcam lens', 'Enable 2FA on messaging accounts used to spread lures'],
  },
];

const CHECKLIST = [
  'I check the exact domain name before granting any browser permission.',
  'I click "Block" when unexpected links ask for Camera or Microphone access.',
  'I inspect browser Site Settings periodically and remove unknown permissions.',
  'I verify suspicious links directly with friends using a separate channel.',
];

export function CamAwarenessApp({ accentColor, onCompleteTask }: CamAwarenessAppProps) {
  const [stageIdx, setStageIdx] = useState(0);
  const [mockPermission, setMockPermission] = useState<'pending' | 'blocked' | 'allowed-demo'>('pending');
  const [checked, setChecked] = useState<boolean[]>([false, false, false, false]);

  const stage = STAGES[stageIdx];
  const allChecked = checked.every(Boolean);

  const goStage = (idx: number) => {
    setStageIdx(idx);
    if (idx === STAGES.length - 1) {
      onCompleteTask('task-camphish');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full bg-[#0d121a] text-slate-100 overflow-y-auto lg:overflow-hidden">
      {/* Main Safe Visual Walkthrough */}
      <div className="flex-1 flex flex-col p-4 gap-4 overflow-y-auto kali-scrollbar">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <CameraOff className="w-4 h-4 text-pink-300" />
            <h3 className="text-sm font-semibold text-white">
              CamPhish Defense & Consent Awareness Simulator
            </h3>
          </div>
          <span className="text-[11px] text-emerald-300 inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Camera access disabled (static illustration only)
          </span>
        </div>

        {/* Stage Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STAGES.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              onClick={() => goStage(idx)}
              className={`text-left px-3 py-2 rounded-md border text-xs transition-colors cursor-pointer ${
                idx === stageIdx
                  ? 'bg-white/[0.09] text-white border-sky-400/60'
                  : 'bg-[#101620] text-slate-400 border-white/[0.07] hover:text-slate-200'
              }`}
            >
              <div className="text-[10px] opacity-80">Step {s.step}</div>
              <div className="font-semibold truncate">{s.title}</div>
            </button>
          ))}
        </div>

        {/* Safe Preview Frame */}
        <div className="relative rounded-lg overflow-hidden border border-white/10 bg-[#141c28] aspect-video max-h-[300px] w-full flex items-center justify-center">
          <img
            src={CAM_AWARENESS_AVATAR}
            alt="Safe illustrated silhouette representing a simulated camera preview"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-all duration-300 ${
              mockPermission === 'blocked' ? 'grayscale opacity-35 blur-sm' : 'opacity-90'
            }`}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35 flex flex-col justify-between p-4">
            <div className="flex items-center justify-between text-[11px]">
              <span className="bg-black/60 border border-white/15 rounded px-2 py-0.5 text-slate-200">
                Simulated Demo Frame · Not Your Real Camera
              </span>
              <span className="bg-black/60 border border-white/15 rounded px-2 py-0.5 text-slate-200">
                Stage {stage.step} / 4
              </span>
            </div>

            {stage.step === 3 && mockPermission === 'pending' && (
              <div className="self-center max-w-sm w-full bg-[#1a2230]/95 border border-white/20 rounded-lg p-3.5 shadow-2xl space-y-2.5">
                <div className="text-xs font-semibold text-white">
                  Simulated Browser Prompt
                </div>
                <p className="text-[11px] text-slate-300">
                  <span className="font-mono text-amber-300">free-photo-gift.example</span> wants to
                  use your camera.
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMockPermission('blocked');
                      onCompleteTask('task-camphish');
                    }}
                    className="px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                  >
                    Block (Recommended)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMockPermission('allowed-demo')}
                    className="px-3 py-1.5 rounded text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
                  >
                    Preview Risk
                  </button>
                </div>
              </div>
            )}

            <div className="text-xs text-slate-100">
              {mockPermission === 'blocked' && (
                <span className="text-emerald-300 font-semibold">
                  Safe choice! Blocking the prompt prevents any camera stream from starting.
                </span>
              )}
              {mockPermission === 'allowed-demo' && (
                <span className="text-amber-300 font-semibold">
                  In a real scam, clicking Allow lets the page snap frames until you close the tab. Always verify the domain first.
                </span>
              )}
              {mockPermission === 'pending' && (
                <span>
                  {stage.title}: {stage.summary}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setStageIdx(0);
              setMockPermission('pending');
            }}
            className="px-3 py-1.5 rounded text-xs text-slate-300 bg-white/[0.06] hover:bg-white/[0.12] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart Walkthrough
          </button>

          {stageIdx < STAGES.length - 1 && (
            <button
              type="button"
              onClick={() => goStage(stageIdx + 1)}
              className="px-3.5 py-1.5 rounded text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              Next Stage
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Red Flags & Checklist */}
      <aside className="lg:w-80 shrink-0 p-4 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#101620] space-y-5 overflow-y-auto kali-scrollbar">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <AlertTriangle className="w-4 h-4" />
            <span>Red Flags in Stage {stage.step}</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-300 list-disc pl-4">
            {stage.redFlags.map((flag) => (
              <li key={flag} className="leading-relaxed">
                {flag}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
          <div className="text-xs font-semibold text-white">Defense Habits Checklist</div>
          {CHECKLIST.map((item, idx) => (
            <label key={item} className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={checked[idx]}
                onChange={() => {
                  const next = checked.map((val, i) => (i === idx ? !val : val));
                  setChecked(next);
                  if (next.every(Boolean)) onCompleteTask('task-camphish');
                }}
                className="mt-0.5 accent-emerald-500"
              />
              <span className={checked[idx] ? 'line-through text-slate-500' : ''}>{item}</span>
            </label>
          ))}

          {allChecked && (
            <div className="text-xs text-emerald-300 flex items-center gap-1.5 pt-1">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              All defense checks completed.
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
