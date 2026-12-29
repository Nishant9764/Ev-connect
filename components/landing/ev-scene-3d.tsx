"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bike, Car, PlugZap, Rotate3d, Unplug, Zap } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type VehicleMode = "car" | "bike";

const SPECS: Record<
  VehicleMode,
  { label: string; connector: string; maxKw: number; ratePerSec: number }
> = {
  car: {
    label: "EQS Sedan",
    connector: "CCS2 DC Fast",
    maxKw: 150,
    ratePerSec: 3.6,
  },
  bike: {
    label: "E-Bike",
    connector: "Type 2 Fast",
    maxKw: 12,
    ratePerSec: 5.0,
  },
};

function cubicBezierPoint(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
): [number, number] {
  const u = 1 - t;
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
  return [x, y];
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function EVScene3D({ className }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<VehicleMode>("car");
  const [plugged, setPlugged] = useState(true);
  const [soc, setSoc] = useState(66);
  const [kw, setKw] = useState(144.2);
  const [connectT, setConnectT] = useState(1); // 0 = holstered, 1 = plugged into car port
  const [pulsePhase, setPulsePhase] = useState(0);
  const [shockKey, setShockKey] = useState(0);
  const [tilt, setTilt] = useState({ rx: 2.2, ry: -3.5 });
  const [dragging, setDragging] = useState(false);

  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, targetRx: 2.2, targetRy: -3.5, currRx: 2.2, currRy: -3.5 });
  const stateRef = useRef({ mode: "car" as VehicleMode, plugged: true, soc: 66, kw: 144.2, connectT: 1, wasDocked: true });

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.plugged = plugged;
  }, [mode, plugged]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

    let last = performance.now();
    let raf = 0;
    let lastUiSync = 0;
    let phase = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const s = stateRef.current;
      const d = dragRef.current;

      // Subtle automatic idle sway when user isn't dragging
      if (!d.active && !prefersReduced) {
        const idleRy = Math.sin(now * 0.00055) * 4.2;
        const idleRx = 2.0 + Math.cos(now * 0.00042) * 1.4;
        d.targetRy += (idleRy - d.targetRy) * Math.min(1, dt * 1.6);
        d.targetRx += (idleRx - d.targetRx) * Math.min(1, dt * 1.6);
      }

      // Smooth spring damping on 3D gimbal tilt
      d.currRx += (d.targetRx - d.currRx) * Math.min(1, dt * 7);
      d.currRy += (d.targetRy - d.currRy) * Math.min(1, dt * 7);

      // Smooth plug-in / unplug arc interpolation
      const goal = s.plugged ? 1 : 0;
      s.connectT += (goal - s.connectT) * Math.min(1, dt * 3.1);
      if (Math.abs(goal - s.connectT) < 0.002) s.connectT = goal;

      const docked = s.connectT > 0.96 && s.plugged;
      if (docked && !s.wasDocked) {
        setShockKey((k) => k + 1);
      }
      s.wasDocked = docked;

      // Live SOC & kW telemetry simulation
      if (docked) {
        s.soc += SPECS[s.mode].ratePerSec * dt;
        if (s.soc > 99) s.soc = 24;
        const taper = s.soc > 80 ? 1 - ((s.soc - 80) / 25) * 0.42 : 1;
        s.kw = SPECS[s.mode].maxKw * taper + Math.sin(now * 0.004) * (s.mode === "car" ? 2.1 : 0.25);
        phase = (phase + dt * 0.62) % 1;
      } else {
        s.kw = Math.max(0, s.kw - dt * 140);
      }

      // Update React UI ~30fps for ultra-smooth cable + tilt with low overhead
      if (now - lastUiSync > 32) {
        lastUiSync = now;
        setTilt({ rx: Number(d.currRx.toFixed(2)), ry: Number(d.currRy.toFixed(2)) });
        setConnectT(s.connectT);
        setPulsePhase(phase);
        setSoc(Math.round(s.soc));
        setKw(Number(s.kw.toFixed(1)));
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d.active) {
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.targetRy = Math.max(-14, Math.min(14, d.targetRy + dx * 0.14));
      d.targetRx = Math.max(-6, Math.min(10, d.targetRx - dy * 0.12));
      return;
    }
    // Gentle hover parallax when moving cursor over stage
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    d.targetRy = nx * 8.5;
    d.targetRx = 2.0 - ny * 5.0;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setDragging(false);
  };

  // Compute exact synchronized SVG cable geometry inside the 1000 x 560 stage
  // Car image box is positioned at: left: 1%, top: 15%, width: 85% (aspect 1600/786 -> height: 41.75% of width = ~417px inside 1000px)
  // Exact port inside eqs-car.webp = (66.0%, 39.9%):
  //   X = 10 + 850 * 0.660 = 571
  //   Y = (560 * 0.15) + 417.5 * 0.399 = 84 + 166.6 = 250.6
  const cable = useMemo(() => {
    const port: [number, number] = [571, 251];
    const holster: [number, number] = [886, 266];
    const origin: [number, number] = [904, 344];

    const e = easeInOutCubic(connectT);
    const lift = Math.sin(e * Math.PI) * 58;
    const tipX = holster[0] + (port[0] - holster[0]) * e;
    const tipY = holster[1] + (port[1] - holster[1]) * e - lift;

    // Slight graceful slack downward forming a natural heavy EV charging cable drape
    const c1: [number, number] = [origin[0] - 58, origin[1] + 150 - e * 10];
    const c2: [number, number] = [
      tipX + 68 + (1 - e) * 18,
      Math.min(525, Math.max(origin[1], tipY) + 148 - e * 24),
    ];
    const end: [number, number] = [tipX + 26, tipY + 12];

    const d = `M ${origin[0]} ${origin[1]} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${end[0]} ${end[1]}`;
    const orbs = Array.from({ length: 6 }, (_, i) => {
      const t = (pulsePhase + i / 6) % 1;
      const [x, y] = cubicBezierPoint(t, origin, c1, c2, end);
      return { x, y, r: 4.5 + Math.sin(t * Math.PI) * 3.5, o: 0.35 + Math.sin(t * Math.PI) * 0.65 };
    });

    return { d, tipX, tipY, e, orbs, port };
  }, [connectT, pulsePhase]);

  const isDocked = connectT > 0.96 && plugged;
  const spec = SPECS[mode];
  const socPct = Math.min(100, Math.max(4, soc));

  return (
    <div
      className={cn(
        "relative select-none overflow-hidden rounded-[28px] border border-white/12 bg-[radial-gradient(ellipse_at_50%_18%,#0f2944_0%,#071423_52%,#040b14_100%)] shadow-[0_36px_90px_-28px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.1)]",
        className,
      )}
    >
      {/* Ambient studio spotlights */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-20 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full blur-[100px] transition-all duration-700",
          isDocked ? "bg-electric/22" : "bg-sky-400/14",
        )}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 right-8 h-56 w-56 rounded-full bg-cyan-glow/16 blur-[90px]"
      />
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-35" />

      {/* 3D Interactive Viewport */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={cn(
          "relative flex min-h-[370px] w-full items-center justify-center overflow-hidden sm:min-h-[450px] lg:min-h-[500px]",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ perspective: "1400px", touchAction: "pan-y" }}
      >
        {/* Gimbal-tilted 3D Stage */}
        <div
          className="relative aspect-[1000/560] w-full max-w-[920px]"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            willChange: "transform",
          }}
        >
          {/* ====== 3D SHOWROOM TURNTABLE FLOOR (Back Z plane) ====== */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[2%] bottom-[2%] h-[62%]"
            style={{ transform: "translateZ(-28px)", transformStyle: "preserve-3d" }}
          >
            {/* Solid dark reflective floor disc */}
            <div
              className="absolute left-1/2 top-1/2 h-[220%] w-[98%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-[radial-gradient(circle_at_50%_50%,rgba(46,230,138,0.14)_0%,rgba(12,31,52,0.75)_45%,rgba(4,11,20,0)_76%)]"
              style={{ transform: "rotateX(76deg)" }}
            />
            {/* Rotating emerald dashed orbital ring */}
            <div
              className="absolute left-1/2 top-1/2 h-[215%] w-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-electric/35"
              style={{ animation: "ev-spin-slow 38s linear infinite" }}
            />
            {/* Counter-rotating inner cyan energy ring */}
            <div
              className="absolute left-1/2 top-1/2 h-[170%] w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-glow/30"
              style={{ animation: "ev-spin-reverse 26s linear infinite" }}
            />
          </div>

          {/* ====== CAR MODE: Uploaded Photorealistic Mercedes EQS ====== */}
          <div
            className={cn(
              "absolute inset-0 transition-all duration-500",
              mode === "car" ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-95",
            )}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Glossy floor mirror reflection of the EQS */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-[1%] top-[69%] w-[85%] overflow-hidden opacity-28"
              style={{
                transform: "translateZ(-4px) scaleY(-0.55)",
                maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, transparent 65%)",
                WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, transparent 65%)",
                filter: "blur(2.5px)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/eqs-car.webp" alt="" className="h-auto w-full select-none" draggable={false} />
            </div>

            {/* Grounded emerald ambient underglow */}
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute left-[10%] top-[66%] h-[20%] w-[74%] rounded-full blur-2xl transition-opacity duration-500",
                isDocked ? "bg-electric/32 opacity-90" : "bg-sky-400/20 opacity-45",
              )}
              style={{ transform: "translateZ(-2px)" }}
            />

            {/* Main Photorealistic EQS Cutout Layer */}
            <div
              className="absolute left-[1%] top-[15%] w-[85%]"
              style={{ transform: "translateZ(26px)", transformStyle: "preserve-3d" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/eqs-car.webp"
                alt="Mercedes-Benz EQS electric sedan plugged into an EV CONNECT fast charger"
                className="block h-auto w-full select-none drop-shadow-[0_28px_36px_rgba(0,0,0,0.68)]"
                draggable={false}
              />

              {/* Subtle animated studio light sheen sweeping over EQS */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-full opacity-55"
                style={{
                  maskImage: "url(/images/eqs-car.webp)",
                  WebkitMaskImage: "url(/images/eqs-car.webp)",
                  maskSize: "100% 100%",
                  WebkitMaskSize: "100% 100%",
                }}
              >
                <div
                  className="absolute inset-y-0 w-[34%] bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  style={{ animation: "ev-sheen 6.5s ease-in-out infinite" }}
                />
              </div>

              {/* Exact Headlight & Full-Width LED Lightbar Pulse Overlay */}
              <svg
                viewBox="0 0 1600 786"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden
              >
                <defs>
                  <filter id="ev-led-blur" x="-30%" y="-80%" width="160%" height="260%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Full-width DRL bar matching exact image pixels */}
                <path
                  d="M 110 344 Q 488 378 763 342"
                  fill="none"
                  stroke={isDocked ? "#5cf5ab" : "#bfe9ff"}
                  strokeWidth="6"
                  strokeLinecap="round"
                  filter="url(#ev-led-blur)"
                  style={{ animation: "ev-headlight-breathe 2.6s ease-in-out infinite" }}
                />
                {/* Headlight bulb bloom */}
                <circle
                  cx="602"
                  cy="380"
                  r="20"
                  fill={isDocked ? "rgba(46,230,138,0.34)" : "rgba(186,230,253,0.36)"}
                  filter="url(#ev-led-blur)"
                />
                <circle
                  cx="672"
                  cy="376"
                  r="16"
                  fill={isDocked ? "rgba(24,215,255,0.34)" : "rgba(186,230,253,0.3)"}
                  filter="url(#ev-led-blur)"
                />
                {/* Lower chrome rocker strip live SOC charge progress bar */}
                <line
                  x1="1054"
                  y1="586"
                  x2="1457"
                  y2="483"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <line
                  x1="1054"
                  y1="586"
                  x2={1054 + (1457 - 1054) * (socPct / 100)}
                  y2={586 + (483 - 586) * (socPct / 100)}
                  stroke={isDocked ? "#2ee68a" : "#38bdf8"}
                  strokeWidth="7"
                  strokeLinecap="round"
                  filter="url(#ev-led-blur)"
                />
              </svg>

              {/* Exact Charging Port Halo Ring right under the EQ badge (66.0%, 39.9%) */}
              <div
                aria-hidden
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: "66.0%", top: "39.9%" }}
              >
                <div
                  className={cn(
                    "size-7 rounded-full border-2 transition-all duration-300 sm:size-9",
                    isDocked
                      ? "border-electric bg-electric/25 shadow-[0_0_24px_6px_rgba(46,230,138,0.85)]"
                      : "border-sky-300/80 bg-sky-400/15 shadow-[0_0_16px_3px_rgba(56,189,248,0.45)]",
                  )}
                />
                {isDocked && (
                  <div
                    className="absolute inset-0 rounded-full border-2 border-electric"
                    style={{ animation: "ev-pulse-ring 1.9s ease-out infinite" }}
                  />
                )}
                {shockKey > 0 && isDocked && (
                  <div
                    key={shockKey}
                    className="absolute left-1/2 top-1/2 size-12 rounded-full border-2 border-cyan-glow"
                    style={{ animation: "ev-shockwave 0.85s ease-out both" }}
                  />
                )}
              </div>
            </div>

            {/* Sleek Brushed-Titanium 3D Charging Pedestal (Right side, clear of car) */}
            <div
              className="pointer-events-none absolute bottom-[14%] right-[2%] w-[13.5%]"
              style={{ transform: "translateZ(36px)", transformStyle: "preserve-3d" }}
            >
              <div className="relative flex flex-col items-center rounded-[18px] border border-white/18 bg-gradient-to-b from-[#233344] via-[#13202f] to-[#0a141e] p-2 shadow-[0_24px_50px_-14px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.22)] sm:p-2.5">
                {/* Side glowing status LED strips */}
                <div
                  className={cn(
                    "absolute -left-[2px] bottom-5 top-5 w-[3px] rounded-full transition-all duration-300",
                    isDocked
                      ? "bg-electric shadow-[0_0_14px_2px_rgba(46,230,138,0.95)]"
                      : "bg-sky-400/70 shadow-[0_0_10px_1px_rgba(56,189,248,0.55)]",
                  )}
                />
                <div
                  className={cn(
                    "absolute -right-[2px] bottom-5 top-5 w-[3px] rounded-full transition-all duration-300",
                    isDocked
                      ? "bg-cyan-glow shadow-[0_0_14px_2px_rgba(24,215,255,0.9)]"
                      : "bg-sky-400/70 shadow-[0_0_10px_1px_rgba(56,189,248,0.55)]",
                  )}
                />
                {/* Top lightbar */}
                <div
                  className={cn(
                    "mb-2 h-1 w-3/4 rounded-full transition-all duration-300",
                    isDocked ? "bg-electric shadow-[0_0_12px_rgba(46,230,138,0.95)]" : "bg-sky-400",
                  )}
                />
                {/* Live OLED Pedestal Screen */}
                <div className="w-full rounded-xl border border-electric/30 bg-[#040d16] px-1.5 py-2.5 text-center shadow-inner sm:py-3.5">
                  <p className={cn("text-[7px] font-extrabold uppercase tracking-wider sm:text-[9px]", isDocked ? "text-electric" : "text-sky-300")}>
                    {isDocked ? "● LIVE" : "○ READY"}
                  </p>
                  <p className="mt-0.5 text-xs font-black text-white tabular-nums sm:text-lg">
                    {soc}%
                  </p>
                  <div className="mx-auto my-1.5 h-1 w-4/5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-electric to-cyan-glow transition-all duration-300"
                      style={{ width: `${socPct}%` }}
                    />
                  </div>
                  <p className="text-[8px] font-bold text-cyan-glow tabular-nums sm:text-[10px]">
                    {kw.toFixed(0)} kW
                  </p>
                  <p className="mt-1 hidden text-[7px] font-extrabold tracking-widest text-electric/80 sm:block">
                    EV CONNECT
                  </p>
                </div>
                {/* Base pedestal shaft */}
                <div className="mt-2 h-10 w-[55%] rounded-b-lg bg-gradient-to-b from-[#0e1a27] to-[#060c14] sm:h-16" />
              </div>
              {/* Pedestal ground shadow */}
              <div className="mx-auto -mt-1 h-3 w-[115%] rounded-full bg-black/75 blur-md" />
            </div>

            {/* Synchronized Animated Charging Cable + Moving CCS2 Plug */}
            <svg
              viewBox="0 0 1000 560"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              style={{ transform: "translateZ(44px)" }}
              aria-hidden
            >
              <defs>
                <linearGradient id="ev-cable-glow" x1="1" y1="0" x2="0" y2="0">
                  <stop offset="0%" stopColor="#18d7ff" />
                  <stop offset="50%" stopColor="#2ee68a" />
                  <stop offset="100%" stopColor="#5cf5ab" />
                </linearGradient>
                <filter id="ev-orb-glow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft outer cable aura when charging */}
              {isDocked && (
                <path
                  d={cable.d}
                  fill="none"
                  stroke="url(#ev-cable-glow)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.28"
                  filter="url(#ev-orb-glow)"
                />
              )}

              {/* Thick braided matte-black charging cable */}
              <path
                d={cable.d}
                fill="none"
                stroke="#0b131d"
                strokeWidth="9"
                strokeLinecap="round"
              />
              {/* Subtle highlight / active core along cable */}
              <path
                d={cable.d}
                fill="none"
                stroke={isDocked ? "url(#ev-cable-glow)" : "#334155"}
                strokeWidth={isDocked ? "3" : "2"}
                strokeLinecap="round"
                opacity={isDocked ? 0.92 : 0.65}
              />

              {/* Flowing glowing energy pulse orbs from charger → EQS fender socket */}
              {isDocked &&
                cable.orbs.map((orb, idx) => (
                  <circle
                    key={idx}
                    cx={orb.x}
                    cy={orb.y}
                    r={orb.r}
                    fill="#9dffcf"
                    opacity={orb.o}
                    filter="url(#ev-orb-glow)"
                  />
                ))}

              {/* Moving Sculpted CCS2 Connector Plug */}
              <g
                transform={`translate(${cable.tipX}, ${cable.tipY}) rotate(${-18 * (1 - cable.e)})`}
              >
                {/* Plug collar glow */}
                <circle
                  cx="2"
                  cy="0"
                  r="13"
                  fill={isDocked ? "rgba(46,230,138,0.32)" : "rgba(56,189,248,0.18)"}
                  filter="url(#ev-orb-glow)"
                />
                {/* Ergonomic plug body */}
                <rect x="-5" y="-9" width="32" height="18" rx="6" fill="#18222e" stroke="#475569" strokeWidth="1.5" />
                {/* Grip notch */}
                <rect x="11" y="-12" width="12" height="6" rx="2.5" fill="#0f172a" />
                {/* Plug status LED ring */}
                <rect
                  x="0"
                  y="-6"
                  width="5"
                  height="12"
                  rx="2.5"
                  fill={isDocked ? "#2ee68a" : "#38bdf8"}
                />
              </g>
            </svg>
          </div>

          {/* ====== E-BIKE MODE: Photorealistic Electric Motorcycle ====== */}
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center p-5 transition-all duration-500 sm:p-8",
              mode === "bike" ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-95",
            )}
            style={{ transform: "translateZ(26px)" }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[22px] border border-white/15 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.8)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ev-bike-charging.jpg"
                alt="Electric motorcycle charging at a sleek EV CONNECT urban pedestal"
                className="h-full w-full object-cover"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/70 via-transparent to-navy-deep/20" />
              {/* Glowing ring pulse over bike's charge port */}
              <div
                aria-hidden
                className={cn(
                  "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all duration-300",
                  isDocked
                    ? "size-12 border-electric bg-electric/20 shadow-[0_0_28px_8px_rgba(46,230,138,0.65)]"
                    : "size-10 border-sky-300/70 bg-sky-400/10",
                )}
                style={{ left: "48.8%", top: "55.5%" }}
              >
                {isDocked && (
                  <span
                    className="absolute inset-0 rounded-full border-2 border-cyan-glow"
                    style={{ animation: "ev-pulse-ring 1.9s ease-out infinite" }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Controls Bar */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/15 bg-navy-deep/75 p-1 backdrop-blur-xl">
          {(["car", "bike"] as const).map((m) => {
            const Icon = m === "car" ? Car : Bike;
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200",
                  active
                    ? "bg-gradient-to-r from-electric to-cyan-glow text-navy shadow-[0_4px_16px_-4px_rgba(46,230,138,0.75)]"
                    : "text-white/75 hover:text-white",
                )}
              >
                <Icon aria-hidden className="size-3.5" />
                {m === "car" ? "EQS Sedan" : "E-Bike"}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPlugged((p) => !p)}
          className={cn(
            "pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold backdrop-blur-xl transition-all duration-200",
            plugged
              ? "border-electric/45 bg-electric/15 text-electric hover:bg-electric/25"
              : "border-white/20 bg-white/10 text-white hover:border-electric/40 hover:bg-white/15",
          )}
        >
          {plugged ? <Unplug aria-hidden className="size-3.5" /> : <PlugZap aria-hidden className="size-3.5" />}
          {plugged ? "Unplug Cable" : "Connect Charger"}
        </button>
      </div>

      {/* Bottom Live Telemetry HUD */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2 sm:inset-x-5 sm:bottom-5">
        <div className="glass-dark flex min-w-[230px] flex-col gap-2 rounded-2xl px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/75">
              <span
                className={cn(
                  "size-2 rounded-full",
                  plugged ? "animate-pulse-ring bg-electric text-electric" : "bg-sky-400",
                )}
              />
              {plugged ? "Charging Active" : "Ready to Plug"}
            </span>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-cyan-glow">
              {spec.connector}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4 tabular-nums">
            <span className="text-2xl font-extrabold tracking-tight text-white">
              {soc}<span className="text-sm font-semibold text-white/60">%</span>
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-bold text-electric">
              <Zap aria-hidden className="size-3.5 fill-electric" />
              {kw.toFixed(1)} kW
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-electric to-cyan-glow transition-all duration-300"
              style={{ width: `${socPct}%` }}
            />
          </div>
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-navy-deep/70 px-3 py-1.5 text-[11px] font-semibold text-white/70 backdrop-blur-md sm:inline-flex">
          <Rotate3d aria-hidden className="size-3.5 text-electric" />
          Move or drag to tilt 3D
        </div>
      </div>
    </div>
  );
}
