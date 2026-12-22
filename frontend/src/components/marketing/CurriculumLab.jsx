"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sun, CloudRain, Umbrella } from "lucide-react";

const STAGES = [
  {
    id: "blocks",
    label: "Block Tinkering",
    ages: "Ages 6–9",
    trackQuery: "block-tinkering",
    summary: "Visual sequencing, conditions, and debugging intuition before typed syntax.",
    outcome: "Interactive stories, maze puzzles, and logic games built live each week.",
  },
  {
    id: "coding",
    label: "Practical Coding",
    ages: "Ages 10–13",
    trackQuery: "python-logic",
    summary: "Typed Python and web fundamentals grounded in projects kids want to customize.",
    outcome: "Working Python mini-games, interactive layouts, and responsive pages.",
  },
  {
    id: "ai",
    label: "AI Mental Models",
    ages: "Ages 12–16",
    trackQuery: "ai-mental-models",
    summary: "Conceptual experiments showing how inputs, weights, and uncertainty shape predictions.",
    outcome: "Clear grasp of what AI does well, where it fails, and how to test bias.",
  },
];

const AI_SCENARIOS = [
  {
    id: "sunny",
    label: "Sunny + 28°C",
    note: "Warm clear signals push Outdoor Game sharply ahead of indoor fallback options.",
    bars: [
      { name: "Outdoor Game", pct: 88, tone: "bg-[#163029]" },
      { name: "Indoor Build", pct: 9, tone: "bg-[#c2410c]" },
      { name: "Bring Jacket", pct: 3, tone: "bg-[#1f1b18]/30" },
    ],
  },
  {
    id: "cloudy",
    label: "Cloudy + 12°C",
    note: "Cool overcast weather splits confidence evenly because real models weigh multiple cues together.",
    bars: [
      { name: "Outdoor Game", pct: 24, tone: "bg-[#163029]" },
      { name: "Indoor Build", pct: 46, tone: "bg-[#c2410c]" },
      { name: "Bring Jacket", pct: 30, tone: "bg-[#1f1b18]/50" },
    ],
  },
  {
    id: "windy",
    label: "Windy + 5°C",
    note: "Low temperature spikes jacket priority, helping students see how thresholds shift outputs.",
    bars: [
      { name: "Outdoor Game", pct: 8, tone: "bg-[#163029]" },
      { name: "Indoor Build", pct: 34, tone: "bg-[#c2410c]" },
      { name: "Bring Jacket", pct: 58, tone: "bg-[#1f1b18]/65" },
    ],
  },
];

function BlockConditionDemo() {
  const [rainy, setRainy] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium text-[#524b45]">
          Interactive condition block
        </span>
        <button
          type="button"
          aria-pressed={rainy}
          onClick={() => setRainy((v) => !v)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1f1b18]/18 bg-[#faf7f2] px-4 text-sm font-medium text-[#1f1b18] transition hover:border-[#1f1b18]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1"
        >
          {rainy ? (
            <CloudRain className="h-4 w-4 text-[#9a3412]" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4 text-[#c2410c]" aria-hidden="true" />
          )}
          <span>Toggle condition: {rainy ? "Rainy" : "Sunny"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center border-t border-[#1f1b18]/10 pt-5">
        <div className="sm:col-span-7 space-y-2 font-mono text-[13px] leading-[1.6]">
          <div className="rounded-xl bg-[#1f1b18] px-4 py-2.5 text-white">
            if weather == &quot;{rainy ? "rainy" : "sunny"}&quot;
          </div>
          <div
            className={`ml-5 rounded-xl px-4 py-2.5 transition-colors ${
              !rainy ? "bg-[#fff0e5] text-[#9a3412] font-medium" : "bg-[#faf7f2] text-[#665e57]"
            }`}
          >
            go_to(&quot;park&quot;)
          </div>
          <div className="rounded-xl bg-[#1f1b18] px-4 py-2.5 text-white">
            else
          </div>
          <div
            className={`ml-5 rounded-xl px-4 py-2.5 transition-colors ${
              rainy ? "bg-[#fff0e5] text-[#9a3412] font-medium" : "bg-[#faf7f2] text-[#665e57]"
            }`}
          >
            pack_umbrella()
          </div>
        </div>

        <div className="sm:col-span-5 sm:border-l sm:border-[#1f1b18]/10 sm:pl-6 py-4 text-center space-y-2">
          {rainy ? (
            <Umbrella className="mx-auto h-7 w-7 text-[#9a3412]" aria-hidden="true" />
          ) : (
            <Sun className="mx-auto h-7 w-7 text-[#c2410c]" aria-hidden="true" />
          )}
          <p className="font-display text-base font-semibold text-[#1f1b18]">
            {rainy ? "Umbrella packed!" : "Heading to the park!"}
          </p>
          <p className="text-xs text-[#524b45]">
            {rainy ? "Else branch ran automatically." : "If branch ran automatically."}
          </p>
        </div>
      </div>
    </div>
  );
}

function CodingSliderDemo() {
  const [cols, setCols] = useState(4);
  const [rows, setRows] = useState(2);
  const totalTiles = cols * rows;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1">
          <span className="flex items-center justify-between text-sm font-medium text-[#1f1b18]">
            <span>columns</span>
            <span className="font-mono text-xs text-[#9a3412] tabular-nums">{cols}</span>
          </span>
          <input
            type="range"
            min={2}
            max={6}
            value={cols}
            onChange={(e) => setCols(Number(e.target.value))}
            className="w-full h-11 accent-[#c2410c] cursor-pointer"
          />
        </label>

        <label className="block space-y-1">
          <span className="flex items-center justify-between text-sm font-medium text-[#1f1b18]">
            <span>rows</span>
            <span className="font-mono text-xs text-[#9a3412] tabular-nums">{rows}</span>
          </span>
          <input
            type="range"
            min={1}
            max={4}
            value={rows}
            onChange={(e) => setRows(Number(e.target.value))}
            className="w-full h-11 accent-[#c2410c] cursor-pointer"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch border-t border-[#1f1b18]/10 pt-5">
        <div className="sm:col-span-6 rounded-xl bg-[#1f1b18] p-4 text-[#f5efe6] overflow-x-auto flex items-center">
          <pre className="font-mono text-[13px] leading-[1.6]">
            <code>{`columns = ${cols}
rows = ${rows}
tiles = columns * rows
# Draw ${totalTiles} game tiles`}</code>
          </pre>
        </div>

        <div className="sm:col-span-6 sm:pl-2 flex flex-col justify-between gap-3">
          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            aria-label={`Generated grid of ${totalTiles} tiles`}
          >
            {Array.from({ length: totalTiles }).map((_, i) => (
              <span
                key={i}
                className={`h-5 rounded ${
                  i % 3 === 0 ? "bg-[#c2410c]" : i % 2 === 0 ? "bg-[#1f1b18]" : "bg-[#163029]"
                }`}
              />
            ))}
          </div>
          <p className="text-xs font-medium text-[#524b45] tabular-nums">
            Output: {totalTiles} tiles rendered
          </p>
        </div>
      </div>
    </div>
  );
}

function AiConfidenceDemo() {
  const [scenarioId, setScenarioId] = useState("sunny");
  const scenario = AI_SCENARIOS.find((s) => s.id === scenarioId) || AI_SCENARIOS[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {AI_SCENARIOS.map((item) => {
          const active = item.id === scenarioId;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setScenarioId(item.id)}
              className={`min-h-[44px] rounded-xl border px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 ${
                active
                  ? "border-[#1f1b18] bg-[#1f1b18] text-white"
                  : "border-[#1f1b18]/15 bg-[#faf7f2] text-[#1f1b18] hover:border-[#1f1b18]/30"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3.5 border-t border-[#1f1b18]/10 pt-5">
        {scenario.bars.map((row) => (
          <div key={row.name} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-[#1f1b18]">{row.name}</span>
              <span className="font-mono text-xs text-[#524b45] tabular-nums">{row.pct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1f1b18]/10">
              <div
                className={`h-full rounded-full transition-all duration-300 ${row.tone}`}
                style={{ width: `${row.pct}%` }}
              />
            </div>
          </div>
        ))}
        <p className="pt-1 text-sm text-[#524b45] leading-relaxed">{scenario.note}</p>
      </div>
    </div>
  );
}

export default function CurriculumLab() {
  const [activeId, setActiveId] = useState("blocks");
  const tabRefs = useRef([]);
  const current = STAGES.find((s) => s.id === activeId) || STAGES[0];

  const handleKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % STAGES.length;
    else if (e.key === "ArrowLeft") nextIndex = (index - 1 + STAGES.length) % STAGES.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = STAGES.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      setActiveId(STAGES[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-xl">
          <h3 className="font-display text-[clamp(1.625rem,2.6vw,2.15rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-[#1f1b18]">
            Try a quick interactive preview
          </h3>
          <p className="mt-2.5 text-[16px] leading-[1.6] text-[#524b45]">
            Switch stages below to see how logic, code variables, and AI reasoning feel hands-on.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Interactive curriculum previews"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-[#1f1b18]/12 bg-white p-1 shrink-0"
        >
          {STAGES.map((stage, idx) => {
            const active = stage.id === activeId;
            return (
              <button
                key={stage.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`curriculum-tab-${stage.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`curriculum-panel-${stage.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveId(stage.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`relative inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 ${
                  active ? "text-white" : "text-[#524b45] hover:text-[#1f1b18]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeTrackPill"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-lg bg-[#1f1b18]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">{stage.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          id={`curriculum-panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`curriculum-tab-${current.id}`}
          tabIndex={0}
          initial={{ opacity: 0.92, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0.92, y: -6 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          <div className="lg:col-span-5 space-y-4 pt-2">
            <p className="text-sm font-medium text-[#9a3412]">
              {current.ages} · Live + Playbook
            </p>
            <h4 className="font-display text-2xl sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1f1b18]">
              {current.label}
            </h4>
            <p className="text-[16px] leading-[1.6] text-[#524b45]">
              {current.summary}
            </p>
            <p className="border-t border-[#1f1b18]/10 pt-4 text-sm leading-relaxed text-[#1f1b18]/85">
              <strong className="font-semibold text-[#1f1b18]">Weekly outcome:</strong>{" "}
              {current.outcome}
            </p>
            <Link
              href={`/book-free-class?track=${encodeURIComponent(current.trackQuery)}`}
              className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#9a3412] hover:underline rounded-lg"
            >
              <span>Try a free {current.label} class</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="lg:col-span-7 elevated-card rounded-[20px] p-6 sm:p-7 min-h-[280px]">
            {current.id === "blocks" && <BlockConditionDemo />}
            {current.id === "coding" && <CodingSliderDemo />}
            {current.id === "ai" && <AiConfidenceDemo />}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
