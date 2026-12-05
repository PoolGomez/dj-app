"use client";

import React, { useRef, useState } from "react";

interface RotaryKnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  defaultValue: number;
  onChange: (value: number) => void;
  bipolar?: boolean;
  accentColor?: string;
  size?: number;
  disabled?: boolean;
  valueFormatter?: (v: number) => string;
}

export function RotaryKnob({
  label,
  value,
  min,
  max,
  defaultValue,
  onChange,
  bipolar = false,
  accentColor = "#00e5ff",
  size = 42,
  disabled = false,
  valueFormatter,
}: RotaryKnobProps) {
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef(0);
  const startValRef = useRef(value);

  const normalized = (value - min) / (max - min); // 0..1
  // Angle from -135 deg to +135 deg (270 deg sweep)
  const angle = -135 + normalized * 270;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    startYRef.current = e.clientY;
    startValRef.current = value;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || disabled) return;
    const dy = startYRef.current - e.clientY;
    const sensitivity = e.shiftKey ? 280 : 120;
    const delta = (dy / sensitivity) * (max - min);
    let next = Math.max(min, Math.min(max, startValRef.current + delta));
    // Subtle center detent for bipolar knobs
    if (bipolar && Math.abs(next - defaultValue) < (max - min) * 0.025) {
      next = defaultValue;
    }
    onChange(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    const step = (max - min) * (e.shiftKey ? 0.015 : 0.05);
    const next = Math.max(min, Math.min(max, value + (e.deltaY < 0 ? step : -step)));
    onChange(next);
  };

  const handleDoubleClick = () => {
    if (disabled) return;
    onChange(defaultValue);
  };

  // SVG arc math
  const r = size * 0.42;
  const cx = size / 2;
  const cy = size / 2;

  const polarToCartesian = (deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const describeArc = (startDeg: number, endDeg: number) => {
    if (Math.abs(endDeg - startDeg) < 0.5) return "";
    const s = Math.min(startDeg, endDeg);
    const e = Math.max(startDeg, endDeg);
    const start = polarToCartesian(e);
    const end = polarToCartesian(s);
    const largeArc = e - s <= 180 ? "0" : "1";
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  };

  const bgArc = describeArc(-135, 135);
  const activeArc = bipolar
    ? describeArc(0, angle)
    : describeArc(-135, angle);

  return (
    <div className="flex flex-col items-center gap-0.5 select-none">
      <div
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Number(value.toFixed(2))}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        title={`${label}: ${valueFormatter ? valueFormatter(value) : value.toFixed(2)} (Doble clic para resetear)`}
        className={`relative flex items-center justify-center rounded-full touch-none ${
          disabled ? "opacity-40 cursor-not-allowed" : "cursor-ns-resize"
        }`}
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="overflow-visible">
          {/* Background track arc */}
          <path
            d={bgArc}
            fill="none"
            stroke="#272b38"
            strokeWidth={3}
            strokeLinecap="round"
          />
          {/* Active LED arc */}
          {activeArc && (
            <path
              d={activeArc}
              fill="none"
              stroke={accentColor}
              strokeWidth={3}
              strokeLinecap="round"
              style={{
                filter: `drop-shadow(0 0 4px ${accentColor}88)`,
              }}
            />
          )}
        </svg>

        {/* Physical metallic knob cap */}
        <div
          className="absolute rounded-full border border-zinc-700/80 shadow-[0_3px_8px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.16)] flex items-start justify-center"
          style={{
            width: size * 0.66,
            height: size * 0.66,
            background: "radial-gradient(circle at 35% 30%, #3a3f50 0%, #171a22 72%, #0e1016 100%)",
            transform: `rotate(${angle}deg)`,
          }}
        >
          <div
            className="w-[2.5px] rounded-full mt-[3px]"
            style={{
              height: size * 0.22,
              backgroundColor: isDragging ? "#ffffff" : accentColor,
              boxShadow: `0 0 5px ${accentColor}`,
            }}
          />
        </div>
      </div>

      <span className="text-[9px] font-semibold tracking-wider uppercase text-zinc-400 leading-none">
        {label}
      </span>
      {valueFormatter && isDragging && (
        <span className="text-[9px] font-mono text-cyan-300 leading-none">
          {valueFormatter(value)}
        </span>
      )}
    </div>
  );
}
