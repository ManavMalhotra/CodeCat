"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  RotateCcw,
  Cat,
  Star,
  ArrowUp,
  CornerUpRight,
  CheckCircle2,
  Circle,
  MessageSquare,
} from "lucide-react";

// Saved playable Live Studio classroom widget for future use.
// Re-import into page.jsx when you want to bring back the interactive block runner.

const BLOCKS = [
  { id: 0, label: "When Run clicked", detail: "Start", tone: "bg-[#c2410c] text-white", icon: Play },
  { id: 1, label: "Repeat 3 steps", detail: "Loop", tone: "bg-[#1f1b18] text-white", icon: ArrowUp },
  { id: 2, label: "Turn & collect star", detail: "Goal", tone: "bg-[#1f5e3b] text-white", icon: CornerUpRight },
];

const FRAMES = [
  { col: 0, row: 3, activeBlock: -1, collected: false, status: "Press Run to step through the loop" },
  { col: 0, row: 2, activeBlock: 0, collected: false, status: "Starting sequence..." },
  { col: 0, row: 1, activeBlock: 1, collected: false, status: "Looping: moving forward (2/2)" },
  { col: 1, row: 1, activeBlock: 1, collected: false, status: "Turning right toward star..." },
  { col: 2, row: 1, activeBlock: 2, collected: true, status: "Goal reached · +1 star" },
];

const TRAIL_KEYS = new Set(["0-3", "0-2", "0-1", "1-1", "2-1"]);
const OBSTACLE_KEYS = new Set(["1-3", "2-2", "3-0"]);

const TASKS = [
  { id: "trace", label: "Trace the loop", doneAt: 1 },
  { id: "turn", label: "Clear obstacle corner", doneAt: 3 },
  { id: "test", label: "Collect target star", doneAt: 4 },
];

export default function HeroClassroomStage() {
  const [frameIdx, setFrameIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const handleRun = () => {
    clearTimers();
    setFrameIdx(0);
    setRunning(true);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setFrameIdx(FRAMES.length - 1);
      setRunning(false);
      return;
    }

    FRAMES.slice(1).forEach((_, i) => {
      const id = setTimeout(() => {
        const nextIdx = i + 1;
        setFrameIdx(nextIdx);
        if (nextIdx === FRAMES.length - 1) setRunning(false);
      }, (i + 1) * 320);
      timersRef.current.push(id);
    });
  };

  const handleReset = () => {
    clearTimers();
    setRunning(false);
    setFrameIdx(0);
  };

  const frame = FRAMES[frameIdx];
  const isComplete = frameIdx === FRAMES.length - 1;

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 left-1/2 -z-0 h-44 w-3/4 -translate-x-1/2 rounded-full bg-[#ffe4d1]/70 blur-3xl"
      />

      <div
        className="relative z-10 overflow-hidden rounded-t-[20px] border border-b-0 border-[#1f1b18]/12 bg-white stage-shadow"
        aria-label="Playable live classroom preview"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f1b18]/10 bg-[#faf8f5] px-4 sm:px-5 h-auto min-h-[44px] py-2">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#d6d1ca]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#d6d1ca]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#d6d1ca]" />
            </div>
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#524b45]">
              Session 04 · Block Logic
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#1f1b18]/10 bg-white px-2.5 py-1">
            <span className="h-2 w-2 rounded-full bg-[#16a34a]" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.03em] text-[#1f1b18]">
              Sample room · Max 5 seats
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-6 lg:col-span-4 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <ol className="space-y-2" aria-label="Program blocks">
              {BLOCKS.map((block) => {
                const Icon = block.icon;
                const isActive = frame.activeBlock === block.id;
                return (
                  <li
                    key={block.id}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-200 ${block.tone} ${
                      isActive ? "ring-2 ring-[#c2410c] ring-offset-2 scale-[1.01]" : ""
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{block.label}</span>
                    <span className="ml-auto font-mono text-[11px] text-white tabular-nums">
                      0{block.id + 1}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={isComplete ? handleReset : handleRun}
                disabled={running}
                className="btn-primary min-h-[44px] px-4 py-2 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_0_#8c2d07]"
              >
                {isComplete ? (
                  <>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Reset</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>{running ? "Running..." : "Run"}</span>
                  </>
                )}
              </button>
              <p
                aria-live="polite"
                className={`text-xs font-medium text-right leading-snug ${
                  isComplete ? "text-[#15803d] font-semibold" : "text-[#524b45]"
                }`}
              >
                {frame.status}
              </p>
            </div>
          </div>

          <div className="md:col-span-6 lg:col-span-4 border-t md:border-t-0 md:border-l border-[#1f1b18]/10 bg-[#faf8f5] p-4 sm:p-5 flex items-center justify-center">
            <div className="grid grid-cols-4 gap-1.5 w-full max-w-[208px]" aria-label="4 by 4 coordinate grid">
              {Array.from({ length: 16 }).map((_, idx) => {
                const col = idx % 4;
                const row = Math.floor(idx / 4);
                const key = `${col}-${row}`;
                const hasCat = frame.col === col && frame.row === row;
                const hasStar = col === 2 && row === 1 && !frame.collected;
                const isTrail = TRAIL_KEYS.has(key);
                const isObstacle = OBSTACLE_KEYS.has(key);

                return (
                  <div
                    key={key}
                    className={`aspect-square rounded-lg flex items-center justify-center transition-colors duration-200 border ${
                      hasCat
                        ? "bg-[#fff1e6] border-[#c2410c]/50"
                        : isObstacle
                        ? "bg-[#1f1b18]/10 border-[#1f1b18]/10"
                        : "bg-white border-[#1f1b18]/10"
                    }`}
                  >
                    {hasCat ? (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#c2410c] text-white">
                        <Cat className="h-4 w-4" aria-hidden="true" />
                      </span>
                    ) : hasStar ? (
                      <Star className="h-4 w-4 text-[#c2410c] fill-[#fde9d7]" aria-hidden="true" />
                    ) : isTrail && !isObstacle ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#c2410c]/30" aria-hidden="true" />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-4 border-l border-[#1f1b18]/10 bg-white p-5 flex-col justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#6e665e]">
                Session checklist
              </p>
              <ul className="mt-3 space-y-2.5">
                {TASKS.map((task, idx) => {
                  const done = frameIdx >= task.doneAt;
                  return (
                    <li key={task.id} className="flex items-center gap-2.5 text-sm">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-[#15803d] shrink-0" aria-hidden="true" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#1f1b18]/25 shrink-0" aria-hidden="true" />
                      )}
                      <span className={done ? "text-[#1f1b18] font-medium" : "text-[#524b45]"}>
                        {idx + 1}. {task.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-[#1f1b18]/10 pt-3.5 flex items-start gap-2.5">
              <MessageSquare className="h-4 w-4 text-[#9a3412] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-[#524b45]">
                <span className="font-semibold text-[#1f1b18]">Mentor prompt:</span>{" "}
                {isComplete
                  ? "Nice run! Next try changing Repeat to 4 to spot the edge case."
                  : "Hit Run and watch how one loop replaces three separate move blocks."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
