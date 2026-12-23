"use client";

import React from "react";
import { Avatar } from "@/components/ui";
import { formatHour, parseTimestamp, toDateKey } from "@/lib/format";

function slotCoversHour(slot, hour) {
  if (!slot?.startTime) return false;
  const startH = parseInt(String(slot.startTime).split(":")[0], 10);
  const endH = slot.endTime ? parseInt(String(slot.endTime).split(":")[0], 10) : startH + 1;
  return Number.isFinite(startH) && Number.isFinite(endH) && hour >= startH && hour < endH;
}

function classAtHour(classes, teacherId, dateKey, hour) {
  return classes.find((c) => {
    if (c.status === "cancelled") return false;
    if (c.teacherId !== teacherId) return false;
    const d = parseTimestamp(c.startTime);
    if (!d) return false;
    return toDateKey(d) === dateKey && d.getHours() === hour;
  });
}

export default function AvailabilityGrid({
  teachers = [],
  availability = [],
  classes = [],
  dateKey,
  startHour = 14,
  hourCount = 6,
  onSlotClick,
  onClassClick,
  onTeacherClick,
  courseMap = {},
}) {
  const hours = Array.from({ length: hourCount }, (_, i) => startHour + i);

  if (!teachers.length) {
    return (
      <div className="py-10 text-center text-sm text-[#665E57]">
        No teachers found to display on the schedule matrix.
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#524B45] mb-3.5">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#EAF4EC] border border-[#BBF7D0]" aria-hidden="true" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#EEF2FF] border border-[#C7D2FE]" aria-hidden="true" />
          Booked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm slot-hatch border border-[#E6DFD5]" aria-hidden="true" />
          Unavailable
        </span>
      </div>

      <div className="overflow-x-auto -mx-1 px-1">
        <div
          className="grid gap-1.5 min-w-[680px]"
          style={{
            gridTemplateColumns: `minmax(170px, 1.5fr) repeat(${hours.length}, minmax(84px, 1fr))`,
          }}
        >
          <div className="text-xs font-semibold text-[#665E57] py-2 px-1">Teacher</div>
          {hours.map((h) => (
            <div key={h} className="text-xs font-semibold text-[#665E57] text-center py-2 tabular-nums">
              {formatHour(h)}
            </div>
          ))}

          {teachers.map((teacher, idx) => {
            const tId = teacher.id || teacher.uid;
            const teacherSlots = availability.filter((s) => s.teacherId === tId && s.date === dateKey);

            return (
              <React.Fragment key={tId}>
                <button
                  type="button"
                  onClick={() => onTeacherClick?.(teacher)}
                  className="flex items-center gap-2.5 py-1.5 px-1 text-left rounded-lg hover:bg-[#FAF7F2] transition-colors min-w-0"
                >
                  <Avatar name={teacher.name} src={teacher.avatarUrl} role="teacher" seed={tId || teacher.name} size="sm" tone={idx} />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#1F1B18] truncate">
                      {teacher.name || "Teacher"}
                    </div>
                    <div className="text-[11px] text-[#665E57] truncate">
                      {teacher.skills || teacher.email || "Instructor"}
                    </div>
                  </div>
                </button>

                {hours.map((h) => {
                  const bookedClass = classAtHour(classes, tId, dateKey, h);
                  const openSlot = teacherSlots.find(
                    (s) => s.status !== "blocked" && slotCoversHour(s, h)
                  );

                  if (bookedClass) {
                    const courseTitle =
                      bookedClass.title || courseMap[bookedClass.courseId]?.title || "Class";
                    return (
                      <button
                        key={`${tId}-${h}`}
                        type="button"
                        onClick={() => onClassClick?.(bookedClass)}
                        className={`rounded-xl px-2 py-2 text-left border transition-colors min-h-[52px] flex flex-col justify-center ${
                          bookedClass.status === "completed"
                            ? "bg-[#EAF4EC] border-[#BBF7D0] text-[#166534] hover:border-[#166534]"
                            : "bg-[#EEF2FF] border-[#C7D2FE] text-[#3730A3] hover:border-[#3730A3]"
                        }`}
                      >
                        <span className="text-[11.5px] font-semibold truncate leading-tight">
                          {courseTitle}
                        </span>
                        <span className="text-[10.5px] opacity-80 capitalize truncate mt-0.5">
                          {bookedClass.status}
                        </span>
                      </button>
                    );
                  }

                  if (openSlot) {
                    return (
                      <button
                        key={`${tId}-${h}`}
                        type="button"
                        onClick={() => onSlotClick?.({ teacher, hour: h, dateKey, slot: openSlot, available: true })}
                        className="rounded-xl px-2 py-2 border bg-[#EAF4EC] border-[#BBF7D0] text-[#166534] hover:border-[#166534] text-xs font-semibold min-h-[52px] transition-colors"
                      >
                        Free
                      </button>
                    );
                  }

                  return (
                    <button
                      key={`${tId}-${h}`}
                      type="button"
                      onClick={() => onSlotClick?.({ teacher, hour: h, dateKey, slot: null, available: false })}
                      className="rounded-xl px-2 py-2 border border-[#E6DFD5] slot-hatch text-[#665E57] hover:border-[#9A3412]/40 hover:text-[#1F1B18] text-xs font-medium min-h-[52px] transition-colors"
                    >
                      Off
                    </button>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
