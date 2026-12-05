"use client";

import React from "react";

interface VuMeterProps {
  level: number; // 0..1
  segments?: number;
  orientation?: "vertical" | "horizontal";
  className?: string;
}

export function VuMeter({
  level,
  segments = 14,
  orientation = "vertical",
  className = "",
}: VuMeterProps) {
  const activeCount = Math.round(Math.max(0, Math.min(1, level)) * segments);

  if (orientation === "horizontal") {
    return (
      <div className={`flex items-center gap-[2px] ${className}`}>
        {Array.from({ length: segments }).map((_, i) => {
          const isLit = i < activeCount;
          const ratio = (i + 1) / segments;
          const color =
            ratio > 0.85
              ? isLit
                ? "bg-red-500 shadow-[0_0_6px_#ef4444]"
                : "bg-red-950/50"
              : ratio > 0.65
                ? isLit
                  ? "bg-amber-400 shadow-[0_0_5px_#fbbf24]"
                  : "bg-amber-950/40"
                : isLit
                  ? "bg-emerald-400 shadow-[0_0_5px_#34d399]"
                  : "bg-emerald-950/40";
          return (
            <div
              key={i}
              className={`h-2 flex-1 rounded-[1px] transition-colors duration-75 ${color}`}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className={`flex flex-col-reverse gap-[2px] ${className}`}>
      {Array.from({ length: segments }).map((_, i) => {
        const isLit = i < activeCount;
        const ratio = (i + 1) / segments;
        const color =
          ratio > 0.85
            ? isLit
              ? "bg-red-500 shadow-[0_0_6px_#ef4444]"
              : "bg-zinc-800/70"
            : ratio > 0.65
              ? isLit
                ? "bg-amber-400 shadow-[0_0_5px_#fbbf24]"
                : "bg-zinc-800/70"
              : isLit
                ? "bg-emerald-400 shadow-[0_0_5px_#34d399]"
                : "bg-zinc-800/70";
        return (
          <div
            key={i}
            className={`w-2 h-[5px] rounded-[1px] transition-colors duration-75 ${color}`}
          />
        );
      })}
    </div>
  );
}
