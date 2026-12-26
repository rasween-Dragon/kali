import React, { useEffect, useState } from 'react';
import { Play, Square, Filter, RotateCcw } from 'lucide-react';
import { SAMPLE_PACKETS } from '../../data/mockData';
import { SimPacket } from '../../types';

interface WiresharkAppProps {
  accentColor: string;
  onCompleteTask: (taskId: string) => void;
}

const PROTO_TEXT: Record<SimPacket['protocol'], string> = {
  ARP: 'text-amber-300',
  DNS: 'text-sky-300',
  TCP: 'text-slate-200',
  HTTP: 'text-emerald-300',
  ICMP: 'text-rose-300',
  TLS: 'text-indigo-300',
};

const QUICK_FILTERS = ['all', 'HTTP', 'DNS', 'TCP', 'ARP', 'ICMP', 'TLS'];

export function WiresharkApp({ accentColor, onCompleteTask }: WiresharkAppProps) {
  const [capturing, setCapturing] = useState(false);
  const [packets, setPackets] = useState<SimPacket[]>(SAMPLE_PACKETS.slice(0, 9));
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState<number>(SAMPLE_PACKETS[7].id);

  useEffect(() => {
    if (!capturing) return;
    const timer = window.setInterval(() => {
      setPackets((prev) => {
        if (prev.length >= SAMPLE_PACKETS.length) {
          setCapturing(false);
          return prev;
        }
        return [...prev, SAMPLE_PACKETS[prev.length]];
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [capturing]);

  const normalizedFilter = filter.trim().toLowerCase();
  const visible = packets.filter((p) => {
    if (!normalizedFilter || normalizedFilter === 'all') return true;
    return (
      p.protocol.toLowerCase().includes(normalizedFilter) ||
      p.src.toLowerCase().includes(normalizedFilter) ||
      p.dst.toLowerCase().includes(normalizedFilter) ||
      p.info.toLowerCase().includes(normalizedFilter)
    );
  });

  const selected = visible.find((p) => p.id === selectedId) || visible[0] || packets[0];

  return (
    <div className="flex flex-col h-full bg-[#0d121a] text-slate-100">
      {/* Toolbar */}
      <div className="shrink-0 p-2.5 border-b border-white/[0.08] bg-[#131a24] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (packets.length >= SAMPLE_PACKETS.length) {
              setPackets(SAMPLE_PACKETS.slice(0, 3));
            }
            setCapturing(true);
            onCompleteTask('task-wireshark');
          }}
          disabled={capturing}
          className="px-2.5 py-1.5 rounded text-xs font-medium bg-emerald-600/90 hover:bg-emerald-500 text-white inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          <Play className="w-3.5 h-3.5" />
          Capture
        </button>
        <button
          type="button"
          onClick={() => setCapturing(false)}
          disabled={!capturing}
          className="px-2.5 py-1.5 rounded text-xs font-medium bg-rose-600/80 hover:bg-rose-500 text-white inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer whitespace-nowrap"
        >
          <Square className="w-3.5 h-3.5" />
          Stop
        </button>
        <button
          type="button"
          onClick={() => {
            setCapturing(false);
            setPackets(SAMPLE_PACKETS);
          }}
          className="px-2.5 py-1.5 rounded text-xs font-medium bg-white/[0.07] hover:bg-white/[0.12] text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Load All (12)
        </button>

        <div className="flex-1 min-w-[180px] flex items-center gap-2 bg-[#0b0f14] border border-white/10 rounded px-2.5 py-1">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter (e.g. http, dns, tcp, 10.10.24.12)"
            aria-label="Display filter"
            className="flex-1 bg-transparent text-xs font-mono text-white outline-none placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Quick Protocol Tabs */}
      <div className="shrink-0 px-3 py-1.5 border-b border-white/[0.06] bg-[#101620] flex items-center gap-1.5 overflow-x-auto kali-scrollbar">
        <span className="text-[11px] text-slate-400 mr-1 whitespace-nowrap">Protocol:</span>
        {QUICK_FILTERS.map((q) => {
          const active = (q === 'all' && !normalizedFilter) || normalizedFilter === q.toLowerCase();
          return (
            <button
              key={q}
              type="button"
              onClick={() => setFilter(q === 'all' ? '' : q)}
              className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                active ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
              }`}
              style={active ? { backgroundColor: `${accentColor}40` } : undefined}
            >
              {q === 'all' ? 'All' : q}
            </button>
          );
        })}
        <span className="ml-auto text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
          {visible.length} / {packets.length} frames
        </span>
      </div>

      {/* Packet Table */}
      <div className="flex-1 min-h-[150px] overflow-auto kali-scrollbar border-b border-white/[0.08]">
        <table className="w-full text-left text-[11px] font-mono border-collapse">
          <thead className="sticky top-0 bg-[#141c28] text-slate-400 border-b border-white/[0.08]">
            <tr>
              <th className="py-1.5 px-3 font-medium">No.</th>
              <th className="py-1.5 px-3 font-medium">Time</th>
              <th className="py-1.5 px-3 font-medium">Source</th>
              <th className="py-1.5 px-3 font-medium">Destination</th>
              <th className="py-1.5 px-3 font-medium">Protocol</th>
              <th className="py-1.5 px-3 font-medium">Len</th>
              <th className="py-1.5 px-3 font-medium">Info</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04] tabular-nums">
            {visible.map((pkt) => {
              const isSel = selected?.id === pkt.id;
              return (
                <tr
                  key={pkt.id}
                  onClick={() => {
                    setSelectedId(pkt.id);
                    onCompleteTask('task-wireshark');
                  }}
                  className={`cursor-pointer transition-colors ${
                    isSel ? 'bg-sky-500/20' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <td className="py-1.5 px-3 text-slate-400">{pkt.id}</td>
                  <td className="py-1.5 px-3 text-slate-300">{pkt.time}</td>
                  <td className="py-1.5 px-3 text-slate-100">{pkt.src}</td>
                  <td className="py-1.5 px-3 text-slate-100">{pkt.dst}</td>
                  <td className={`py-1.5 px-3 font-semibold ${PROTO_TEXT[pkt.protocol]}`}>
                    {pkt.protocol}
                  </td>
                  <td className="py-1.5 px-3 text-slate-300">{pkt.length}</td>
                  <td className="py-1.5 px-3 text-slate-200 max-w-[340px] truncate">{pkt.info}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Inspector Split: Decoded Layers + Hex Bytes */}
      {selected && (
        <div className="h-44 shrink-0 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.08] bg-[#0b0f15]">
          <div className="overflow-y-auto kali-scrollbar p-3 space-y-2 text-xs">
            <div className="text-[11px] font-semibold text-slate-400">
              Frame #{selected.id} Protocol Breakdown
            </div>
            {selected.layers.map((layer) => (
              <div key={layer.name} className="space-y-1">
                <div className="text-[11px] font-semibold text-sky-300">{layer.name}</div>
                <div className="pl-3 space-y-0.5 text-[11px] font-mono text-slate-300">
                  {Object.entries(layer.fields).map(([k, v]) => (
                    <div key={k}>
                      <span className="text-slate-400">{k}:</span> {v}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="overflow-y-auto kali-scrollbar p-3">
            <div className="text-[11px] font-semibold text-slate-400 mb-2">
              Hexadecimal Payload Preview (Simulated)
            </div>
            <pre className="text-[11px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
              {selected.hex}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
