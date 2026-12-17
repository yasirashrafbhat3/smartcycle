import React, { useEffect, useState } from 'react';

export const EnergyRing3D: React.FC<{ watts: number; voltage?: number; isPaused: boolean }> = ({
  watts,
  voltage = 0,
  isPaused,
}) => {
  const [angle, setAngle] = useState(0);
  const energy = Math.max(voltage, watts * 0.5);
  const active = !isPaused && energy > 0.05;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!isPaused) {
        // Degrees per second — speeds up directly with DC motor voltage/power
        const speedDeg = active ? 90 + Math.min(energy * 260, 720) : 12;
        setAngle((a) => (a + speedDeg * dt) % 360);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, energy, isPaused]);

  const spokes = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div className="relative flex h-[210px] w-full flex-col items-center justify-center bg-gradient-to-b from-blue-50/80 via-white to-sky-50/60">
      <svg
        width="170"
        height="170"
        viewBox="0 0 200 200"
        className="drop-shadow-md"
        style={{
          filter: active ? 'drop-shadow(0 0 14px rgba(37, 99, 235, 0.45))' : 'none',
        }}
      >
        {/* Outer static glow ring */}
        <circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke={active ? '#38bdf8' : '#e2e8f0'}
          strokeWidth="3"
          strokeDasharray={active ? '10 6' : 'none'}
        />

        {/* Rotating Bicycle Wheel */}
        <g transform={`rotate(${angle} 100 100)`}>
          {/* Tire */}
          <circle cx="100" cy="100" r="82" fill="none" stroke="#0f172a" strokeWidth="10" />
          {/* Blue Metallic Rim */}
          <circle
            cx="100"
            cy="100"
            r="73"
            fill="none"
            stroke={active ? '#2563eb' : '#3b82f6'}
            strokeWidth="5"
          />
          {/* Inner Energy Ring */}
          <circle cx="100" cy="100" r="62" fill="none" stroke="#38bdf8" strokeWidth="2" opacity="0.8" />

          {/* 12 Spokes */}
          {spokes.map((deg) => (
            <line
              key={deg}
              x1="100"
              y1="100"
              x2="100"
              y2="28"
              stroke="#94a3b8"
              strokeWidth="2.5"
              transform={`rotate(${deg} 100 100)`}
            />
          ))}

          {/* Bright marker on tire so rotation is super clear */}
          <rect x="93" y="13" width="14" height="16" rx="4" fill="#38bdf8" stroke="#1d4ed8" strokeWidth="1.5" />

          {/* Center Hub */}
          <circle cx="100" cy="100" r="14" fill="#1e3a8a" />
          <circle cx="100" cy="100" r="7" fill="#60a5fa" />
        </g>
      </svg>

      <span className="mt-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 border border-blue-100">
        {isPaused ? 'Paused' : active ? 'Spinning Live with Motor' : 'Idle Drift'}
      </span>
    </div>
  );
};
