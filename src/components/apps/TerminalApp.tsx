import React, { useEffect, useRef, useState } from 'react';
import { AppId, VirtualFile } from '../../types';
import { LAB_HOSTS, SAMPLE_HASHES, WIFI_APS } from '../../data/mockData';

interface TerminalLine {
  id: number;
  kind: 'prompt' | 'output' | 'info' | 'warn' | 'error' | 'success';
  text: string;
  cwd?: string;
}

interface TerminalAppProps {
  fontSize: number;
  accentColor: string;
  files: VirtualFile[];
  onCreateFile: (file: VirtualFile) => void;
  onOpenApp: (appId: AppId) => void;
  onCompleteTask: (taskId: string) => void;
  initialCommand?: string;
}

const KNOWN_COMMANDS = [
  'help',
  'ifconfig',
  'ip',
  'ping',
  'nmap',
  'ls',
  'cd',
  'pwd',
  'cat',
  'mkdir',
  'touch',
  'echo',
  'whoami',
  'uname',
  'ps',
  'netstat',
  'arp',
  'whois',
  'airmon-ng',
  'airodump-ng',
  'john',
  'hydra',
  'msfconsole',
  'wireshark',
  'burpsuite',
  'tutorial',
  'history',
  'clear',
];

const QUICK_COMMANDS = [
  'help',
  'ifconfig',
  'ping 10.10.24.1',
  'nmap -sV 10.10.24.0/24',
  'ls Desktop',
  'john hashes.txt',
  'airodump-ng wlan0mon',
];

export function TerminalApp({
  fontSize,
  accentColor,
  files,
  onCreateFile,
  onOpenApp,
  onCompleteTask,
  initialCommand,
}: TerminalAppProps) {
  const [cwd, setCwd] = useState('/home/kali');
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const idCounter = useRef(10);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ranInitial = useRef(false);

  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 1, kind: 'info', text: 'Kali GNU/Linux Rolling — Educational Lab Terminal (Simulation Only)' },
    { id: 2, kind: 'output', text: 'All commands produce safe simulated output. No real network traffic is sent.' },
    { id: 3, kind: 'output', text: "Type 'help' to list available commands or click a starter command below." },
  ]);

  const appendLines = (entries: Omit<TerminalLine, 'id'>[]) => {
    setLines((prev) => [
      ...prev,
      ...entries.map((entry) => ({
        ...entry,
        id: idCounter.current++,
      })),
    ]);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const resolvePath = (target: string): string => {
    if (!target || target === '~') return '/home/kali';
    if (target.startsWith('~/')) return `/home/kali/${target.slice(2)}`;
    if (target.startsWith('/')) return target.replace(/\/+$/, '') || '/';
    if (target === '..') {
      const parts = cwd.split('/').filter(Boolean);
      parts.pop();
      return '/' + parts.join('/') || '/';
    }
    return `${cwd.replace(/\/+$/, '')}/${target}`.replace(/\/+/g, '/');
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      appendLines([{ kind: 'prompt', text: '', cwd }]);
      return;
    }

    setCmdHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    appendLines([{ kind: 'prompt', text: trimmed, cwd }]);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    if (cmd === 'clear') {
      setLines([]);
      return;
    }

    if (cmd === 'help') {
      appendLines([
        { kind: 'info', text: 'Simulated Kali Lab Commands:' },
        { kind: 'output', text: '  ifconfig / ip a           Show simulated network interfaces & IP' },
        { kind: 'output', text: '  ping <host>               Test simulated reachability (e.g. ping 10.10.24.1)' },
        { kind: 'output', text: '  nmap [-sV] <target>       Scan simulated lab subnet 10.10.24.0/24' },
        { kind: 'output', text: '  arp -a / netstat -tuln    Inspect ARP cache and listening sockets' },
        { kind: 'output', text: '  whois <domain>            Show mock WHOIS registration record' },
        { kind: 'output', text: '  airmon-ng / airodump-ng   Preview simulated WiFi access points' },
        { kind: 'output', text: '  john / hydra              Educational password auditing simulation' },
        { kind: 'output', text: '  msfconsole                Launch Metasploit demo interface' },
        { kind: 'output', text: '  wireshark / burpsuite     Launch graphical lab tools' },
        { kind: 'output', text: '  ls, cd, pwd, cat, mkdir   Navigate the simulated home directory' },
        { kind: 'output', text: '  touch, echo, whoami, ps   Basic Linux shell utilities' },
        { kind: 'output', text: '  tutorial, history, clear  View guided tasks or clear screen' },
      ]);
      return;
    }

    if (cmd === 'whoami') {
      appendLines([{ kind: 'output', text: 'kali (simulated unprivileged lab student)' }]);
      return;
    }

    if (cmd === 'pwd') {
      appendLines([{ kind: 'output', text: cwd }]);
      return;
    }

    if (cmd === 'uname') {
      appendLines([
        {
          kind: 'output',
          text: args.includes('-a')
            ? 'Linux kali-lab 6.6.15-kali-sim #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux'
            : 'Linux',
        },
      ]);
      return;
    }

    if (cmd === 'history') {
      appendLines(
        cmdHistory.length
          ? cmdHistory.map((item, idx) => ({ kind: 'output', text: `  ${String(idx + 1).padStart(3, ' ')}  ${item}` }))
          : [{ kind: 'output', text: '  (no prior commands)' }]
      );
      return;
    }

    if (cmd === 'echo') {
      appendLines([{ kind: 'output', text: args.join(' ') }]);
      return;
    }

    if (cmd === 'ifconfig' || (cmd === 'ip' && (args[0] === 'a' || args[0] === 'addr' || args.length === 0))) {
      onCompleteTask('task-ifconfig');
      appendLines([
        { kind: 'output', text: 'eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500' },
        { kind: 'output', text: '        inet 10.10.24.10  netmask 255.255.255.0  broadcast 10.10.24.255' },
        { kind: 'output', text: '        ether 52:54:00:aa:bb:10  txqueuelen 1000  (Ethernet - Simulated)' },
        { kind: 'output', text: '        RX packets 1482  bytes 214908 (209.8 KiB)' },
        { kind: 'output', text: '        TX packets 934   bytes 118422 (115.6 KiB)' },
        { kind: 'output', text: '' },
        { kind: 'output', text: 'lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536' },
        { kind: 'output', text: '        inet 127.0.0.1  netmask 255.0.0.0' },
        { kind: 'output', text: '' },
        { kind: 'output', text: 'wlan0: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500 (Virtual Radio)' },
        { kind: 'output', text: '        ether 02:11:22:33:44:55  txqueuelen 1000' },
        { kind: 'success', text: 'Beginner tip: 10.10.24.10 is your simulated IP on the /24 lab subnet.' },
      ]);
      return;
    }

    if (cmd === 'ping') {
      const target = args.find((a) => !a.startsWith('-')) || '10.10.24.1';
      const host = LAB_HOSTS.find((h) => h.ip === target || h.hostname === target);
      const ip = host ? host.ip : target === 'localhost' ? '127.0.0.1' : target;
      const baseMs = host ? host.latencyMs : target === 'localhost' ? 0.04 : 18.2;
      appendLines([
        { kind: 'output', text: `PING ${target} (${ip}) 56(84) bytes of data.  [simulated]` },
        { kind: 'output', text: `64 bytes from ${ip}: icmp_seq=1 ttl=64 time=${baseMs.toFixed(2)} ms` },
        { kind: 'output', text: `64 bytes from ${ip}: icmp_seq=2 ttl=64 time=${(baseMs + 0.31).toFixed(2)} ms` },
        { kind: 'output', text: `64 bytes from ${ip}: icmp_seq=3 ttl=64 time=${(baseMs - 0.12).toFixed(2)} ms` },
        { kind: 'output', text: `64 bytes from ${ip}: icmp_seq=4 ttl=64 time=${(baseMs + 0.19).toFixed(2)} ms` },
        { kind: 'output', text: '' },
        { kind: 'output', text: `--- ${target} ping statistics ---` },
        { kind: 'success', text: '4 packets transmitted, 4 received, 0% packet loss (simulated lab reply)' },
      ]);
      return;
    }

    if (cmd === 'nmap') {
      onCompleteTask('task-nmap');
      const target = args.find((a) => !a.startsWith('-')) || '10.10.24.0/24';
      const matched =
        target.includes('/24') || target === 'scan'
          ? LAB_HOSTS
          : LAB_HOSTS.filter((h) => h.ip === target || h.hostname.includes(target));
      const list = matched.length > 0 ? matched : [LAB_HOSTS[1]];
      const output: Omit<TerminalLine, 'id'>[] = [
        { kind: 'info', text: `Starting Nmap 7.94 (simulated educational output) for ${target}` },
      ];
      list.forEach((h) => {
        output.push({ kind: 'output', text: '' });
        output.push({ kind: 'output', text: `Nmap scan report for ${h.hostname} (${h.ip})` });
        output.push({ kind: 'output', text: `Host is up (${(h.latencyMs / 1000).toFixed(4)}s latency).` });
        output.push({ kind: 'output', text: 'PORT      STATE     SERVICE         VERSION' });
        h.ports.forEach((p) => {
          output.push({
            kind: p.risk === 'High' ? 'warn' : 'output',
            text: `${`${p.port}/${p.protocol}`.padEnd(9)} ${p.state.padEnd(9)} ${p.service.padEnd(15)} ${p.version}`,
          });
        });
        output.push({ kind: 'output', text: `MAC Address: ${h.mac} (${h.vendor})` });
      });
      output.push({ kind: 'output', text: '' });
      output.push({ kind: 'success', text: `Nmap done: ${list.length} lab host(s) scanned in 1.42s (simulated).` });
      appendLines(output);
      return;
    }

    if (cmd === 'arp') {
      appendLines([
        { kind: 'output', text: 'Address          HWtype  HWaddress           Iface' },
        ...LAB_HOSTS.map((h) => ({
          kind: 'output' as const,
          text: `${h.ip.padEnd(16)} ether   ${h.mac}   eth0`,
        })),
      ]);
      return;
    }

    if (cmd === 'netstat' || cmd === 'ss') {
      appendLines([
        { kind: 'output', text: 'Proto Local Address          Foreign Address        State       Program' },
        { kind: 'output', text: 'tcp   127.0.0.1:8080         0.0.0.0:*              LISTEN      burp-sim' },
        { kind: 'output', text: 'tcp   10.10.24.10:53418      10.10.24.12:80         ESTABLISHED browser-sim' },
        { kind: 'output', text: 'udp   0.0.0.0:68             0.0.0.0:*              -           dhclient' },
      ]);
      return;
    }

    if (cmd === 'ps') {
      appendLines([
        { kind: 'output', text: '  PID TTY          TIME CMD' },
        { kind: 'output', text: '  101 pts/0    00:00:00 bash' },
        { kind: 'output', text: '  412 ?        00:00:02 xfce4-session' },
        { kind: 'output', text: '  519 ?        00:00:01 xfce4-panel' },
        { kind: 'output', text: '  844 pts/0    00:00:00 lab-simulator' },
      ]);
      return;
    }

    if (cmd === 'whois') {
      const domain = args[0] || 'web-sandbox.local';
      appendLines([
        { kind: 'info', text: `WHOIS Record (Simulated Lab Entry): ${domain}` },
        { kind: 'output', text: 'Registrar:        Training Lab Authority' },
        { kind: 'output', text: 'Creation Date:    2026-01-10T00:00:00Z' },
        { kind: 'output', text: 'Name Servers:     ns1.lab.local, ns2.lab.local' },
        { kind: 'output', text: 'Status:           sandboxActive (educational use only)' },
      ]);
      return;
    }

    if (cmd === 'ls') {
      const target = args.find((a) => !a.startsWith('-'));
      const dirPath = target ? resolvePath(target) : cwd;
      const children = files.filter((f) => {
        if (!f.path.startsWith(dirPath === '/' ? '/' : dirPath + '/')) return false;
        const remainder = f.path.slice((dirPath === '/' ? '/' : dirPath + '/').length);
        return !remainder.includes('/');
      });
      if (children.length === 0) {
        appendLines([{ kind: 'output', text: '(empty directory or path not found)' }]);
      } else {
        appendLines(
          children.map((c) => ({
            kind: c.type === 'folder' ? 'info' : 'output',
            text: `${c.type === 'folder' ? 'd' : '-'}rwxr-xr-x  kali kali  ${(c.size || '4096 B').padStart(7)}  ${c.name}${c.type === 'folder' ? '/' : ''}`,
          }))
        );
      }
      return;
    }

    if (cmd === 'cd') {
      const next = resolvePath(args[0] || '/home/kali');
      if (next === '/home/kali' || files.some((f) => f.type === 'folder' && f.path === next)) {
        setCwd(next);
      } else {
        appendLines([{ kind: 'error', text: `bash: cd: ${args[0]}: No such file or directory` }]);
      }
      return;
    }

    if (cmd === 'cat') {
      const target = args[0];
      if (!target) {
        appendLines([{ kind: 'warn', text: 'Usage: cat <filename>' }]);
        return;
      }
      const fullPath = resolvePath(target);
      const found = files.find((f) => f.path === fullPath || f.name === target);
      if (!found || found.type !== 'file') {
        appendLines([{ kind: 'error', text: `cat: ${target}: No such file` }]);
        return;
      }
      appendLines((found.content || '').split('\n').map((line) => ({ kind: 'output', text: line })));
      return;
    }

    if (cmd === 'mkdir' || cmd === 'touch') {
      const name = args[0];
      if (!name) {
        appendLines([{ kind: 'warn', text: `Usage: ${cmd} <name>` }]);
        return;
      }
      const fullPath = resolvePath(name);
      if (files.some((f) => f.path === fullPath)) {
        appendLines([{ kind: 'warn', text: `${name} already exists.` }]);
        return;
      }
      onCreateFile({
        name: name.split('/').pop() || name,
        path: fullPath,
        type: cmd === 'mkdir' ? 'folder' : 'file',
        size: cmd === 'touch' ? '0 B' : undefined,
        modified: new Date().toISOString().slice(0, 16).replace('T', ' '),
        content: cmd === 'touch' ? '' : undefined,
      });
      appendLines([{ kind: 'success', text: `Created ${cmd === 'mkdir' ? 'directory' : 'file'} ${fullPath}` }]);
      return;
    }

    if (cmd === 'airmon-ng') {
      appendLines([
        { kind: 'info', text: 'PHY    Interface   Driver       Chipset' },
        { kind: 'output', text: 'phy0   wlan0mon    sim80211     Virtual Lab Radio (Monitor Mode Enabled)' },
        { kind: 'output', text: 'Try `airodump-ng wlan0mon` or open the Aircrack-ng WiFi Lab app.' },
      ]);
      return;
    }

    if (cmd === 'airodump-ng') {
      onCompleteTask('task-wifi');
      appendLines([
        { kind: 'info', text: 'CH  PWR  ENC        CIPHER   CLIENTS  ESSID (Simulated Nearby WiFi)' },
        ...WIFI_APS.map((ap) => ({
          kind: (ap.encryption === 'WEP' || ap.encryption === 'Open' ? 'warn' : 'output') as TerminalLine['kind'],
          text: `${String(ap.channel).padEnd(3)} ${String(ap.signal).padEnd(4)} ${ap.encryption.padEnd(10)} ${ap.cipher.padEnd(8)} ${String(ap.clients).padEnd(8)} ${ap.essid}`,
        })),
        { kind: 'success', text: 'Tip: Open Aircrack-ng from Applications for the visual radar & handshake lab.' },
      ]);
      return;
    }

    if (cmd === 'john' || cmd === 'hashcat' || cmd === 'hydra') {
      onCompleteTask('task-password');
      appendLines([
        { kind: 'info', text: `${cmd} educational simulation — opening CrackLab (Hashcat & Hydra)...` },
        ...SAMPLE_HASHES.slice(0, 2).map((h) => ({
          kind: 'warn' as const,
          text: `${(h.plaintext || 'PROTECTED').padEnd(14)} (${h.label})`,
        })),
        { kind: 'success', text: 'Tip: Use CrackLab to practice -a 0 dictionary, -a 3 masks, rules, and Fail2Ban.' },
      ]);
      if (cmd === 'hashcat' || cmd === 'hydra') {
        onOpenApp('cracklab');
      }
      return;
    }

    if (cmd === 'labarena') {
      onOpenApp('labarena');
      appendLines([{ kind: 'success', text: 'Launching LabArena guided hacking rooms...' }]);
      return;
    }

    if (cmd === 'msfconsole') {
      onOpenApp('metasploit');
      appendLines([{ kind: 'success', text: 'Launching Metasploit Framework Demo interface...' }]);
      return;
    }

    if (cmd === 'wireshark') {
      onOpenApp('wireshark');
      appendLines([{ kind: 'success', text: 'Launching Wireshark Packet Analyzer simulation...' }]);
      return;
    }

    if (cmd === 'burpsuite') {
      onOpenApp('burpsuite');
      appendLines([{ kind: 'success', text: 'Launching Burp Suite Proxy simulation...' }]);
      return;
    }

    if (cmd === 'tutorial') {
      onOpenApp('guided');
      appendLines([{ kind: 'success', text: 'Opened Guided Lab Tasks window.' }]);
      return;
    }

    appendLines([
      { kind: 'error', text: `bash: ${cmd}: command not found in simulator.` },
      { kind: 'output', text: "Type 'help' to see all available educational commands." },
    ]);
  };

  useEffect(() => {
    if (initialCommand && !ranInitial.current) {
      ranInitial.current = true;
      runCommand(initialCommand);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCommand]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      runCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyIndex < cmdHistory.length - 1 ? historyIndex + 1 : cmdHistory.length - 1;
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[cmdHistory.length - 1 - nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
        return;
      }
      const nextIdx = historyIndex - 1;
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[cmdHistory.length - 1 - nextIdx]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const first = KNOWN_COMMANDS.find((c) => c.startsWith(input.toLowerCase()));
      if (first) setInput(first);
    }
  };

  const displayCwd = cwd.startsWith('/home/kali') ? '~' + cwd.slice('/home/kali'.length) : cwd;

  return (
    <div
      className="flex flex-col h-full bg-[#0b0f14] text-slate-200 font-mono"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Output area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto kali-scrollbar p-4 space-y-1 leading-relaxed"
        style={{ fontSize: `${fontSize}px` }}
      >
        {lines.map((line) => {
          if (line.kind === 'prompt') {
            const pCwd = (line.cwd || cwd).startsWith('/home/kali')
              ? '~' + (line.cwd || cwd).slice('/home/kali'.length)
              : line.cwd || cwd;
            return (
              <div key={line.id} className="pt-1.5">
                <div className="flex flex-wrap items-center gap-1">
                  <span style={{ color: accentColor }} className="font-semibold">
                    ┌──(kali㉿lab)-[{pCwd}]
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span style={{ color: accentColor }} className="font-semibold shrink-0">
                    └─$
                  </span>
                  <span className="text-white break-all">{line.text}</span>
                </div>
              </div>
            );
          }

          const colorClass =
            line.kind === 'info'
              ? 'text-sky-300'
              : line.kind === 'warn'
                ? 'text-amber-300'
                : line.kind === 'error'
                  ? 'text-rose-400'
                  : line.kind === 'success'
                    ? 'text-emerald-300'
                    : 'text-slate-300';

          return (
            <pre key={line.id} className={`${colorClass} whitespace-pre-wrap break-words font-mono m-0`}>
              {line.text || ' '}
            </pre>
          );
        })}

        {/* Active Prompt */}
        <div className="pt-1.5">
          <div className="flex items-center gap-1 font-semibold" style={{ color: accentColor }}>
            <span>┌──(kali㉿lab)-[{displayCwd}]</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold shrink-0" style={{ color: accentColor }}>
              └─$
            </span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              aria-label="Terminal command input"
              className="flex-1 bg-transparent outline-none text-white caret-sky-400 min-w-0 font-mono"
              style={{ fontSize: `${fontSize}px` }}
            />
          </div>
        </div>
      </div>

      {/* Starter Command Bar */}
      <div className="shrink-0 border-t border-white/[0.08] bg-[#10161f] px-3 py-2 flex items-center gap-2 overflow-x-auto kali-scrollbar">
        <span className="text-[11px] font-sans text-slate-400 whitespace-nowrap shrink-0">Try:</span>
        {QUICK_COMMANDS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(q);
              inputRef.current?.focus();
            }}
            className="px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-[11px] text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
