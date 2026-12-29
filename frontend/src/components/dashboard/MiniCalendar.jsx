"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { toDateKey, formatDate, formatTime } from "@/lib/format";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

export default function MiniCalendar({
  events = [],
  selectedDate,
  onSelectDate,
  onEventClick,
  timeZone,
  title = "Schedule",
}) {
  const todayKey = toDateKey(new Date(), timeZone);
  const activeKey = selectedDate || todayKey;

  const [monthOffset, setMonthOffset] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const eventMap = useMemo(() => {
    const map = {};
    for (const ev of events) {
      const key = ev.dateKey || toDateKey(ev.startTime || ev.date, timeZone);
      if (!key) continue;
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    }
    return map;
  }, [events, timeZone]);

  const cells = useMemo(() => {
    const now = new Date();
    if (!expanded) {
      const dow = (now.getDay() + 6) % 7;
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return { date: d, key: toDateKey(d), spacer: false };
      });
    }
    const base = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const leading = (base.getDay() + 6) % 7;
    const total = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const list = Array.from({ length: leading }, (_, i) => ({ spacer: true, key: `sp-${i}` }));
    for (let day = 1; day <= total; day += 1) {
      const d = new Date(base.getFullYear(), base.getMonth(), day);
      list.push({ date: d, key: toDateKey(d), spacer: false });
    }
    return list;
  }, [expanded, monthOffset]);

  const headerLabel = useMemo(() => {
    const now = new Date();
    const base = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    return base.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }, [monthOffset]);

  const selectedEvents = eventMap[activeKey] || [];

  return (
    <section className="surface-card p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-[14.5px] font-semibold text-[#1F1B18]">{title}</h2>
        <button
          type="button"
          onClick={() => {
            setExpanded((v) => !v);
            setMonthOffset(0);
          }}
          className="text-xs font-semibold text-[#9A3412] hover:text-[#7C2D12] transition-colors px-2 py-1 rounded-lg hover:bg-[#FFF0E5]"
        >
          {expanded ? "Week" : "Month"}
        </button>
      </div>

      {expanded && (
        <div className="flex items-center justify-between mb-2.5">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setMonthOffset((m) => m - 1)}
            className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-[#524B45] hover:bg-[#FAF7F2]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="text-xs font-semibold text-[#1F1B18]">{headerLabel}</span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setMonthOffset((m) => m + 1)}
            className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-[#524B45] hover:bg-[#FAF7F2]"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="text-[11px] font-medium text-[#665E57] py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-3.5">
        {cells.map((cell) => {
          if (cell.spacer) return <span key={cell.key} />;
          const isSelected = cell.key === activeKey;
          const isToday = cell.key === todayKey;
          const hasEvents = Boolean(eventMap[cell.key]?.length);
          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => onSelectDate?.(cell.key)}
              aria-label={formatDate(cell.key)}
              aria-pressed={isSelected}
              className={`relative h-9 pb-1 rounded-lg text-xs font-medium transition-colors flex items-center justify-center tabular-nums ${
                isSelected
                  ? "bg-[#1F1B18] text-white font-semibold"
                  : isToday
                    ? "bg-[#FFF0E5] text-[#9A3412] font-semibold"
                    : "text-[#524B45] hover:bg-[#FAF7F2] hover:text-[#1F1B18]"
              }`}
            >
              {cell.date.getDate()}
              {hasEvents && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 w-1 h-1 rounded-full ${
                    isSelected ? "bg-[#F3AB70]" : "bg-[#C2410C]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="border-t border-[#EFE9E0] pt-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#524B45]">
            {activeKey === todayKey ? "Today" : formatDate(activeKey)}
          </span>
          <span className="text-[11px] text-[#665E57] tabular-nums">
            {selectedEvents.length} {selectedEvents.length === 1 ? "class" : "classes"}
          </span>
        </div>

        {selectedEvents.length === 0 ? (
          <div className="flex items-center gap-2 py-2.5 px-3 rounded-xl bg-[#FAF7F2] text-xs text-[#665E57]">
            <CalendarDays className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>No classes scheduled</span>
          </div>
        ) : (
          <div className="space-y-2">
            {selectedEvents.slice(0, 3).map((ev, idx) => (
              <button
                key={ev.id ?? idx}
                type="button"
                onClick={() => onEventClick?.(ev)}
                className="w-full text-left p-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#FFF0E5] border border-[#EFE9E0] hover:border-[#F9CEA8] transition-colors flex items-center gap-2.5"
              >
                <span className="w-2 h-2 rounded-full bg-[#C2410C] shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#1F1B18] truncate">
                    {ev.title || "Class session"}
                  </div>
                  <div className="text-[11px] text-[#665E57] truncate tabular-nums">
                    {ev.startTime ? formatTime(ev.startTime, timeZone, true) : ev.timeLabel || "Time TBD"}
                    {ev.meta ? ` · ${ev.meta}` : ""}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
