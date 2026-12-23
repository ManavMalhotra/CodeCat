"use client";

import React, { useState, useEffect } from "react";
import { BookOpen, BookText, CheckCircle2, ChevronDown, FileText, Video } from "lucide-react";

const ModuleSidebar = ({
  modules = [],
  lessonsByModule = {},
  selectedModule,
  selectedLesson,
  completedLessonIds = [],
  onSelectModule,
  onSelectLesson,
}) => {
  const [expandedModule, setExpandedModule] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (selectedModule?.id) {
      setExpandedModule(selectedModule.id);
    }
  }, [selectedModule?.id]);

  const totalLessons = Object.values(lessonsByModule).flat().length;
  const doneCount = completedLessonIds.length;

  const renderLessonIcon = (lesson, done) => {
    if (done) return <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" aria-hidden="true" />;
    const type = String(lesson.type || "").toUpperCase();
    if (type === "TEXT") return <BookText className="w-4 h-4 text-[#3730A3] shrink-0" aria-hidden="true" />;
    if (type === "PDF") return <FileText className="w-4 h-4 text-[#9A3412] shrink-0" aria-hidden="true" />;
    return <Video className="w-4 h-4 text-[#665E57] shrink-0" aria-hidden="true" />;
  };

  const renderContent = () => (
    <div className="p-2.5 space-y-1.5">
      {modules.length === 0 ? (
        <p className="text-xs text-[#665E57] p-3">No modules added yet.</p>
      ) : (
        modules.map((mod, mIdx) => {
          const isExpanded = expandedModule === mod.id;
          const isSelected = selectedModule?.id === mod.id;
          const lessons = lessonsByModule[mod.id] || [];
          const modDone = lessons.filter((l) => completedLessonIds.includes(l.id)).length;

          return (
            <div key={mod.id} className="rounded-xl overflow-hidden border border-[#EFE9E0]">
              <button
                type="button"
                onClick={() => {
                  onSelectModule?.(mod);
                  setExpandedModule((prev) => (prev === mod.id ? null : mod.id));
                }}
                aria-expanded={isExpanded}
                className={`w-full text-left px-3.5 py-3 flex items-center justify-between gap-2 transition-colors ${
                  isSelected ? "bg-[#FFF0E5] text-[#9A3412]" : "bg-[#FAF7F2] text-[#1F1B18] hover:bg-[#F3EFEA]"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide opacity-70">
                    Module {mIdx + 1}
                  </p>
                  <p className="text-xs font-semibold truncate">{mod.title}</p>
                  {lessons.length > 0 && (
                    <p className="text-[11px] text-[#665E57] tabular-nums mt-0.5">
                      {modDone}/{lessons.length} done
                    </p>
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {isExpanded && (
                <div className="bg-white divide-y divide-[#F0EBE2]">
                  {lessons.length === 0 ? (
                    <p className="text-xs text-[#665E57] px-3.5 py-2.5">No lessons yet.</p>
                  ) : (
                    lessons.map((lesson) => {
                      const active = selectedLesson?.id === lesson.id;
                      const done = completedLessonIds.includes(lesson.id);
                      const tLabel = String(lesson.type || "").toUpperCase() === "TEXT"
                        ? "Read"
                        : String(lesson.type || "").toUpperCase() === "PDF"
                          ? "PDF"
                          : "Video";
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => {
                            onSelectModule?.(mod);
                            onSelectLesson?.(lesson);
                            setMobileOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-3 flex items-center gap-2.5 transition-colors ${
                            active
                              ? "bg-[#FAF7F2] text-[#9A3412] border-l-2 border-[#C2410C]"
                              : "text-[#524B45] hover:bg-[#FAF7F2]"
                          }`}
                        >
                          {renderLessonIcon(lesson, done)}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium truncate">{lesson.title}</p>
                            <p className="text-[11px] text-[#665E57] tabular-nums mt-0.5">
                              {tLabel}{lesson.duration > 0 ? ` · ${lesson.duration} min` : ""}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <aside className="w-full lg:w-[296px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#E6DFD5] flex flex-col">
      {/* Mobile collapsible header */}
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        className="lg:hidden w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left bg-white hover:bg-[#FAF7F2] transition-colors"
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F1B18]">
          <BookOpen className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          Course outline
          <span className="text-xs font-medium text-[#665E57] tabular-nums">
            ({doneCount}/{totalLessons})
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#524B45] transition-transform ${mobileOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {/* Desktop static header */}
      <div className="hidden lg:flex px-4 py-3.5 border-b border-[#EFE9E0] items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#1F1B18]">Course outline</h2>
        </span>
        <span className="text-xs text-[#665E57] tabular-nums">
          {doneCount}/{totalLessons}
        </span>
      </div>

      {/* Collapsible on mobile, always visible on desktop */}
      <div className={`${mobileOpen ? "block border-t border-[#EFE9E0] max-h-[52vh]" : "hidden"} lg:block lg:max-h-none overflow-y-auto flex-1`}>
        {renderContent()}
      </div>
    </aside>
  );
};

export default ModuleSidebar;
