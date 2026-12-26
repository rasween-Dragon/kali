import React, { useState } from 'react';
import { ArrowRight, ShieldAlert, Send } from 'lucide-react';
import { BURP_HISTORY } from '../../data/mockData';

interface BurpSuiteAppProps {
  accentColor: string;
  onCompleteTask: (taskId: string) => void;
}

export function BurpSuiteApp({ accentColor, onCompleteTask }: BurpSuiteAppProps) {
  const [tab, setTab] = useState<'proxy' | 'history' | 'repeater'>('history');
  const [interceptOn, setInterceptOn] = useState(true);
  const [queuedText, setQueuedText] = useState(
    `${BURP_HISTORY[1].requestHeaders}\n\n${BURP_HISTORY[1].requestBody}`
  );
  const [interceptState, setInterceptState] = useState<'paused' | 'forwarded' | 'dropped'>('paused');
  const [selectedId, setSelectedId] = useState<number>(BURP_HISTORY[0].id);
  const [repeaterReq, setRepeaterReq] = useState(
    `${BURP_HISTORY[0].requestHeaders}\n\n${BURP_HISTORY[0].requestBody}`
  );
  const [repeaterSent, setRepeaterSent] = useState(false);

  const selected = BURP_HISTORY.find((r) => r.id === selectedId) || BURP_HISTORY[0];

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      {/* Top Tabs */}
      <div className="shrink-0 flex items-center gap-1 px-3 pt-2 border-b border-white/[0.08] bg-[#131a24]">
        {[
          { id: 'history' as const, label: 'HTTP History' },
          { id: 'proxy' as const, label: 'Proxy Intercept' },
          { id: 'repeater' as const, label: 'Repeater' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-t-md border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'text-white bg-white/[0.05]'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
            style={tab === item.id ? { borderColor: accentColor } : undefined}
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-slate-400 hidden sm:inline pb-1">
          Simulated Target: web-sandbox.local
        </span>
      </div>

      {tab === 'proxy' && (
        <div className="flex-1 flex flex-col p-4 gap-3 overflow-y-auto kali-scrollbar">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setInterceptOn((v) => !v)}
              className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                interceptOn ? 'bg-amber-500/20 text-amber-200 border border-amber-500/35' : 'bg-white/[0.07] text-slate-300'
              }`}
            >
              Intercept is {interceptOn ? 'on' : 'off'}
            </button>
            <button
              type="button"
              onClick={() => {
                setInterceptState('forwarded');
                onCompleteTask('task-burp');
              }}
              className="px-3 py-1.5 rounded text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              Forward
            </button>
            <button
              type="button"
              onClick={() => {
                setInterceptState('dropped');
                onCompleteTask('task-burp');
              }}
              className="px-3 py-1.5 rounded text-xs font-medium bg-rose-600/80 hover:bg-rose-500 text-white cursor-pointer"
            >
              Drop
            </button>
            <button
              type="button"
              onClick={() => setInterceptState('paused')}
              className="px-3 py-1.5 rounded text-xs font-medium bg-white/[0.07] hover:bg-white/[0.12] text-slate-200 cursor-pointer"
            >
              Reset Sample
            </button>
          </div>

          <div className="text-xs text-slate-400">
            Status:{' '}
            <span className="text-slate-100 font-medium">
              {interceptState === 'paused'
                ? 'Paused before leaving browser (you can inspect or edit headers below).'
                : interceptState === 'forwarded'
                  ? 'Request forwarded to simulated server web-sandbox.local.'
                  : 'Request dropped safely before reaching the server.'}
            </span>
          </div>

          <textarea
            value={queuedText}
            onChange={(e) => setQueuedText(e.target.value)}
            aria-label="Intercepted HTTP request"
            className="flex-1 min-h-[220px] w-full bg-[#0a0e14] border border-white/10 rounded-md p-3 font-mono text-xs text-slate-200 outline-none focus:border-sky-500 resize-none"
          />
        </div>
      )}

      {tab === 'history' && (
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="shrink-0 overflow-x-auto border-b border-white/[0.08]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#141c28] text-slate-400 border-b border-white/[0.08]">
                <tr>
                  <th className="py-2 px-3 font-medium">#</th>
                  <th className="py-2 px-3 font-medium">Method</th>
                  <th className="py-2 px-3 font-medium">Path</th>
                  <th className="py-2 px-3 font-medium">Status</th>
                  <th className="py-2 px-3 font-medium">Size</th>
                  <th className="py-2 px-3 font-medium">Findings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] tabular-nums">
                {BURP_HISTORY.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => {
                      setSelectedId(req.id);
                      onCompleteTask('task-burp');
                    }}
                    className={`cursor-pointer transition-colors ${
                      selectedId === req.id ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-2 px-3 text-slate-400 font-mono">{req.id}</td>
                    <td className="py-2 px-3 font-mono font-semibold text-orange-300">{req.method}</td>
                    <td className="py-2 px-3 font-mono text-slate-100">{req.path}</td>
                    <td className={`py-2 px-3 font-mono ${req.status >= 400 ? 'text-amber-300' : 'text-emerald-300'}`}>
                      {req.status}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-300">{req.size} B</td>
                    <td className="py-2 px-3 text-slate-300">{req.findings.length} note(s)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.08] overflow-y-auto kali-scrollbar">
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400">Request</span>
                <button
                  type="button"
                  onClick={() => {
                    setRepeaterReq(`${selected.requestHeaders}\n\n${selected.requestBody}`);
                    setRepeaterSent(false);
                    setTab('repeater');
                  }}
                  className="text-[11px] text-sky-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  Send to Repeater <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <pre className="text-[11px] font-mono text-slate-200 bg-[#0a0e14] border border-white/[0.06] rounded p-3 whitespace-pre-wrap">
                {selected.requestHeaders}
                {selected.requestBody ? `\n\n${selected.requestBody}` : ''}
              </pre>
            </div>

            <div className="p-3 space-y-3">
              <div className="text-[11px] font-semibold text-slate-400">Response & Educational Notes</div>
              <pre className="text-[11px] font-mono text-slate-200 bg-[#0a0e14] border border-white/[0.06] rounded p-3 whitespace-pre-wrap">
                {selected.responseHeaders}
                {'\n\n'}
                {selected.responseBody}
              </pre>
              <div className="space-y-2">
                {selected.findings.map((f, i) => (
                  <div
                    key={i}
                    className="rounded border border-white/[0.08] bg-[#131a24] p-2.5 text-xs space-y-0.5"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {f.severity}: {f.title}
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{f.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'repeater' && (
        <div className="flex-1 min-h-0 flex flex-col p-4 gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">
              Edit a simulated HTTP request and replay it against the mock lab server.
            </span>
            <button
              type="button"
              onClick={() => {
                setRepeaterSent(true);
                onCompleteTask('task-burp');
              }}
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <Send className="w-3.5 h-3.5" />
              Send Request
            </button>
          </div>
          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea
              value={repeaterReq}
              onChange={(e) => setRepeaterReq(e.target.value)}
              aria-label="Repeater request editor"
              className="w-full h-full min-h-[200px] bg-[#0a0e14] border border-white/10 rounded-md p-3 font-mono text-xs text-slate-200 outline-none focus:border-sky-500 resize-none"
            />
            <div className="bg-[#0a0e14] border border-white/10 rounded-md p-3 font-mono text-xs text-slate-200 overflow-auto kali-scrollbar">
              {repeaterSent ? (
                <pre className="whitespace-pre-wrap m-0">
                  {`HTTP/1.1 200 OK (Simulated Repeater Response)\nStrict-Transport-Security: max-age=31536000; includeSubDomains\nX-Content-Type-Options: nosniff\nX-Frame-Options: DENY\n\n{\n  "status": "ok",\n  "note": "Server validated your input safely and included recommended security headers."\n}`}
                </pre>
              ) : (
                <p className="text-slate-500 font-sans">Click "Send Request" to view the simulated response.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
