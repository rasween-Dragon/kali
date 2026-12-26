import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (username: string) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('kali');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setInterval(() => setClock(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);

  // Draw crisp symmetric teal fingerprint-ridge curves matching the Kali LightDM aesthetic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Deep black base
      ctx.fillStyle = '#010608';
      ctx.fillRect(0, 0, w, h);

      // Subtle teal radial core glow
      const grad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, Math.max(w, h) * 0.65);
      grad.addColorStop(0, 'rgba(14, 116, 144, 0.22)');
      grad.addColorStop(0.55, 'rgba(8, 51, 68, 0.14)');
      grad.addColorStop(1, 'rgba(1, 6, 8, 0.95)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const drawHalf = (mirror: 1 | -1) => {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(mirror, 1);

        const cols = Math.ceil((w / 2) / 14) + 2;
        const rows = Math.ceil(h / 14) + 4;
        const startY = -h / 2 - 20;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = c * 14;
            const y = startY + r * 14;
            const nx = x / 170;
            const ny = y / 160;
            const angle =
              Math.sin(nx * 2.1 + Math.cos(ny * 1.9)) * 1.25 +
              Math.cos(ny * 2.4 - nx * 1.3) * 0.75 +
              Math.atan2(y, x + 28) * 0.55;

            const len = 18 + (Math.sin(nx * 3.1 + ny * 2.7) * 0.5 + 0.5) * 24;
            const shade = Math.sin(nx * 4 + ny * 3) * 0.5 + 0.5;
            const lum = Math.round(28 + shade * 40);
            const alpha = 0.24 + shade * 0.5;

            // Shadow backing for raised ridge look
            ctx.beginPath();
            ctx.moveTo(x - Math.cos(angle) * len * 0.45, y - Math.sin(angle) * len * 0.45 + 2.5);
            ctx.quadraticCurveTo(
              x + Math.sin(angle) * 6,
              y - Math.cos(angle) * 6 + 2.5,
              x + Math.cos(angle) * len * 0.55,
              y + Math.sin(angle) * len * 0.55 + 2.5
            );
            ctx.strokeStyle = 'rgba(0,0,0,0.75)';
            ctx.lineWidth = 7.2;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Teal ridge highlight
            ctx.beginPath();
            ctx.moveTo(x - Math.cos(angle) * len * 0.45, y - Math.sin(angle) * len * 0.45);
            ctx.quadraticCurveTo(
              x + Math.sin(angle) * 6,
              y - Math.cos(angle) * 6,
              x + Math.cos(angle) * len * 0.55,
              y + Math.sin(angle) * len * 0.55
            );
            ctx.strokeStyle = `hsla(${188 + shade * 12}, 76%, ${lum}%, ${alpha})`;
            ctx.lineWidth = 4.6;
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }
        ctx.restore();
      };

      drawHalf(1);
      drawHalf(-1);

      // Gentle vignette so login card pops cleanly
      const vig = ctx.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0.06)');
      vig.addColorStop(1, 'rgba(0,0,0,0.58)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };

    render();
    window.addEventListener('resize', render);
    return () => window.removeEventListener('resize', render);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'kali') {
      setError(null);
      onLogin(username.trim() || 'kali');
    } else {
      setError('Authentication failed. Hint: password is kali');
      setShaking(true);
      window.setTimeout(() => setShaking(false), 380);
      passwordRef.current?.select();
    }
  };

  const handleCancel = () => {
    setPassword('');
    setError(null);
    passwordRef.current?.focus();
  };

  return (
    <div className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-[#010608] overflow-hidden select-none">
      {/* Procedural symmetric teal ridge canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Subtle top-right session bar */}
      <div className="fixed top-3 right-4 z-10 flex items-center gap-3 text-xs text-slate-200/90 font-mono bg-black/40 backdrop-blur-sm border border-white/10 rounded px-3 py-1">
        <span>kali-lab</span>
        <span aria-hidden="true">·</span>
        <span>{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>

      {/* Centered Kali LightDM-style Login Card */}
      <form
        onSubmit={handleSubmit}
        className={`relative z-10 w-[min(92vw,420px)] rounded-[6px] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.85)] border border-white/25 transition-transform duration-150 ${
          shaking ? 'translate-x-2' : ''
        }`}
      >
        <div className="px-6 py-7 flex items-center gap-6 bg-gradient-to-br from-[#f8fafc] via-[#edf2f7] to-[#e2e9f2]">
          {/* Blue Circular Kali Emblem */}
          <div className="w-[74px] h-[74px] rounded-full shrink-0 bg-gradient-to-b from-[#3ea2ff] to-[#1e6fe8] shadow-inner flex items-center justify-center border border-white/70">
            <svg viewBox="0 0 64 64" className="w-11 h-11 text-white" fill="currentColor" aria-hidden="true">
              <path d="M12 20c9-5 20-5 29 1 5 3 8 8 9 14-4-4-9-6-15-6 3 4 4 9 3 14-3-4-7-6-12-6 2 3 2 7 0 11 1-4-1-8-5-10-4-2-8-1-11 2 2-6 5-10 11-11-5-1-9 0-13 3 2-5 6-8 12-9-3-1-6-2-8-3zm27-1c5 1 9 4 12 8-4-1-8-1-11 1 2 3 2 6 1 9-1-3-3-5-6-6 3-1 6-1 8 0-1-3-3-5-6-7 1-2 1-3 2-5z" />
            </svg>
          </div>

          {/* Stacked Inputs */}
          <div className="flex-1 min-w-0 space-y-2.5">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-label="Username"
              autoComplete="username"
              placeholder="Username"
              className="w-full h-9 px-3 rounded-[4px] bg-white/95 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#2471f3] focus:ring-2 focus:ring-[#2471f3]/20"
            />

            <div className="relative">
              <input
                ref={passwordRef}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                autoFocus
                aria-label="Password"
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full h-9 pl-3 pr-9 rounded-[4px] bg-white/95 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#2471f3] focus:ring-2 focus:ring-[#2471f3]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="px-5 py-1.5 bg-rose-50 border-t border-rose-200 text-[11px] font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Action Strip */}
        <div className="px-5 py-3 bg-[#f1f5f9] border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={handleCancel}
            className="h-8 px-4 rounded-[4px] bg-white border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-8 px-5 rounded-[4px] bg-[#2471f3] hover:bg-[#1a62db] text-xs font-semibold text-white shadow-sm cursor-pointer transition-colors"
          >
            Log In
          </button>
        </div>
      </form>

      {/* Bottom Framed KALI Label */}
      <div className="relative z-10 mt-14 flex flex-col items-center gap-2">
        <div className="border-[3px] border-white/95 rounded-[2px] px-6 py-1.5 bg-black/35 backdrop-blur-[2px]">
          <span className="text-white text-2xl sm:text-3xl font-semibold tracking-[0.26em] pl-[0.26em]">
            KALI
          </span>
        </div>
        <span className="text-[11px] text-cyan-100/80 tracking-wide">
          Educational Simulator · Demo password: <strong className="font-mono text-white">kali</strong>
        </span>
      </div>
    </div>
  );
}
