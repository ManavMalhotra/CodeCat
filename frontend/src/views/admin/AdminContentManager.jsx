"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowUp,
  ArrowDown,
  BookText,
  ChevronDown,
  Code2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Link2,
  Lock,
  Pencil,
  Plus,
  Presentation,
  Trash2,
  Video,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { useAuth } from "@/context/AuthContext";
import {
  Badge,
  EmptyState,
  FilterTabs,
  Modal,
  SectionCard,
  Spinner,
} from "@/components/ui";
import {
  getModulesByCourse,
  getLessonsByModule,
  createModule,
  createLesson,
  updateLesson,
  createAssignment,
  createClass,
  getCourseById,
  reorderModules,
  reorderLessons,
  getClassesByCourse,
  deleteModule,
  deleteLesson,
  deleteClass,
  getAssignmentsByCourse,
  getSubmissionsByAssignment,
  updateSubmission,
} from "@/services/api";
import { formatDateTime, safeHttpUrl } from "@/lib/format";
import { queryKeys } from "@/lib/queryClient";

const EMPTY_RESOURCES = {
  slidesUrl: "",
  scratchUrl: "",
  practiceSheetUrl: "",
  teacherNotes: "",
  links: [],
};

function resourcesFromLesson(lesson) {
  return {
    slidesUrl: lesson?.slidesUrl || "",
    scratchUrl: lesson?.scratchUrl || "",
    practiceSheetUrl: lesson?.practiceSheetUrl || "",
    teacherNotes: lesson?.teacherNotes || "",
    links: Array.isArray(lesson?.links)
      ? lesson.links.map((item) => ({ label: item?.label || "", url: item?.url || "" }))
      : [],
  };
}

function buildValidatedResources(values) {
  const urlChecks = [
    ["slidesUrl", "Google Slides URL"],
    ["scratchUrl", "Scratch project URL"],
    ["practiceSheetUrl", "practice sheet URL"],
  ];
  const out = {};
  for (const [key, label] of urlChecks) {
    const raw = String(values?.[key] || "").trim();
    if (!raw) {
      out[key] = "";
      continue;
    }
    const safe = safeHttpUrl(raw);
    if (!safe) return { error: `Please enter a valid http(s) ${label}.` };
    out[key] = safe;
  }

  const cleanLinks = [];
  for (const row of values?.links || []) {
    const rawUrl = String(row?.url || "").trim();
    const rawLabel = String(row?.label || "").trim();
    if (!rawUrl && !rawLabel) continue;
    const safe = safeHttpUrl(rawUrl);
    if (!safe) return { error: "Each reference link needs a valid http(s) URL." };
    cleanLinks.push({ label: rawLabel || safe, url: safe });
    if (cleanLinks.length >= 20) break;
  }

  out.links = cleanLinks;
  out.teacherNotes = String(values?.teacherNotes || "").trim();
  return { data: out };
}

function LessonResourceFields({ values, onChange, idPrefix }) {
  const updateField = (key, value) => onChange({ ...values, [key]: value });
  const updateLink = (idx, key, value) => {
    const next = values.links.map((row, i) => (i === idx ? { ...row, [key]: value } : row));
    updateField("links", next);
  };
  const addLink = () => {
    if (values.links.length >= 20) return;
    updateField("links", [...values.links, { label: "", url: "" }]);
  };
  const removeLink = (idx) => {
    updateField("links", values.links.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3 pt-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${idPrefix}-slides`} className="flex items-center gap-1.5 text-xs font-medium text-[#524B45] mb-1">
            <Presentation className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
            Google Slides notes
          </label>
          <input
            id={`${idPrefix}-slides`}
            type="url"
            value={values.slidesUrl}
            onChange={(e) => updateField("slidesUrl", e.target.value)}
            placeholder="https://docs.google.com/presentation/d/..."
            className="input-field text-sm"
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-scratch`} className="flex items-center gap-1.5 text-xs font-medium text-[#524B45] mb-1">
            <Code2 className="w-3.5 h-3.5 text-[#3730A3]" aria-hidden="true" />
            Scratch project
          </label>
          <input
            id={`${idPrefix}-scratch`}
            type="url"
            value={values.scratchUrl}
            onChange={(e) => updateField("scratchUrl", e.target.value)}
            placeholder="https://scratch.mit.edu/projects/..."
            className="input-field text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-sheet`} className="flex items-center gap-1.5 text-xs font-medium text-[#524B45] mb-1">
          <FileSpreadsheet className="w-3.5 h-3.5 text-[#166534]" aria-hidden="true" />
          Practice sheet (PDF or link)
        </label>
        <input
          id={`${idPrefix}-sheet`}
          type="url"
          value={values.practiceSheetUrl}
          onChange={(e) => updateField("practiceSheetUrl", e.target.value)}
          placeholder="https://... (worksheet, PDF, or assignment link)"
          className="input-field text-sm"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#524B45]">
            <Link2 className="w-3.5 h-3.5 text-[#524B45]" aria-hidden="true" />
            Reference links ({values.links.length}/20)
          </span>
          <button
            type="button"
            onClick={addLink}
            disabled={values.links.length >= 20}
            className="text-xs font-semibold text-[#9A3412] hover:underline disabled:opacity-40 inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add link
          </button>
        </div>
        {values.links.length > 0 && (
          <div className="space-y-2">
            {values.links.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) => updateLink(idx, "label", e.target.value)}
                  placeholder="Label (e.g., Arduino kit guide)"
                  className="input-field text-sm sm:col-span-5"
                />
                <input
                  type="url"
                  value={row.url}
                  onChange={(e) => updateLink(idx, "url", e.target.value)}
                  placeholder="https://..."
                  className="input-field text-sm sm:col-span-6"
                />
                <button
                  type="button"
                  aria-label="Remove link"
                  onClick={() => removeLink(idx)}
                  className="p-2 rounded-lg text-[#B91C1C] hover:bg-[#FEF2F2] justify-self-start sm:justify-self-center"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label htmlFor={`${idPrefix}-teacher-notes`} className="flex items-center gap-1.5 text-xs font-medium text-[#7C5300] mb-1">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          Teacher notes (private)
        </label>
        <textarea
          id={`${idPrefix}-teacher-notes`}
          rows={3}
          value={values.teacherNotes}
          onChange={(e) => updateField("teacherNotes", e.target.value)}
          placeholder="Lesson pacing, common mistakes, answer keys. Hidden from students."
          className="input-field text-sm resize-y bg-[#FEF9EC]/60 border-[#EAB308]/40 focus:border-[#B45309]"
        />
      </div>
    </div>
  );
}

export default function AdminContentManager() {
  const { courseId } = useParams();
  const { timeZone } = useAuth();
  const queryClient = useQueryClient();
  const invalidateOutline = () => queryClient.invalidateQueries({ queryKey: queryKeys.courseOutline(courseId) });
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);
  const [activeTab, setActiveTab] = useState("curriculum");
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [recurring, setRecurring] = useState("none");
  const [lessonType, setLessonType] = useState("VIDEO");
  const [newResources, setNewResources] = useState(EMPTY_RESOURCES);
  const [showAddResources, setShowAddResources] = useState(false);
  const [savingLesson, setSavingLesson] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchModules = useCallback(async () => {
    try {
      const res = await getModulesByCourse(courseId);
      setModules(res.data || []);
    } catch {
      toast.error("Failed to load modules");
    }
  }, [courseId]);

  const fetchLiveClasses = useCallback(async () => {
    try {
      const res = await getClassesByCourse(courseId);
      setLiveClasses(res.data || []);
    } catch {
      setLiveClasses([]);
    }
  }, [courseId]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getCourseById(courseId), fetchModules(), fetchLiveClasses()])
      .then(([cRes]) => {
        if (!active) return;
        if (cRes.status === "fulfilled") setCourse(cRes.value?.data || null);
        else toast.error("Course not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId, fetchModules, fetchLiveClasses]);

  const handleSelectModule = async (mod) => {
    setSelectedModule(mod);
    try {
      const res = await getLessonsByModule(mod.id);
      setLessons(res.data || []);
    } catch {
      toast.error("Failed to load lessons");
    }
  };

  const handleDeleteModule = async (id) => {
    if (!window.confirm("Delete this module and its lessons?")) return;
    try {
      await deleteModule(id);
      toast.success("Module deleted");
      invalidateOutline();
      await fetchModules();
      if (selectedModule?.id === id) {
        setSelectedModule(null);
        setLessons([]);
      }
    } catch {
      toast.error("Failed to delete module");
    }
  };

  const handleAddModule = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const title = String(formData.get("title") || "").trim();
    if (!title) return;
    try {
      await createModule({ courseId, title, orderNo: modules.length + 1 });
      toast.success("Module added");
      setShowModuleModal(false);
      invalidateOutline();
      await fetchModules();
    } catch {
      toast.error("Error creating module");
    }
  };

  const handleReorder = async (type, index, direction) => {
    const items = type === "module" ? [...modules] : [...lessons];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= items.length) return;
    [items[index], items[newIndex]] = [items[newIndex], items[index]];
    const ids = items.map((i) => i.id);
    try {
      if (type === "module") {
        await reorderModules(courseId, ids);
        setModules(items);
      } else {
        await reorderLessons(selectedModule.id, ids);
        setLessons(items);
      }
      invalidateOutline();
      toast.success("Order updated");
    } catch {
      toast.error("Reorder failed");
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    if (!selectedModule) return;
    const formData = new FormData(e.target);
    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const rawDuration = parseInt(formData.get("duration"), 10);
    const rawUrl = String(formData.get("url") || "").trim();
    const content = String(formData.get("content") || "").trim();

    if (!title) {
      toast.error("Please enter a lesson title.");
      return;
    }

    const payload = {
      moduleId: selectedModule.id,
      courseId,
      title,
      description: description || undefined,
      type: lessonType,
      orderNo: lessons.length + 1,
    };

    if (lessonType === "TEXT") {
      if (!content) {
        toast.error("Please write the reading content for this lesson.");
        return;
      }
      payload.content = content;
      const words = content.split(/\s+/).filter(Boolean).length;
      payload.duration = rawDuration > 0 ? rawDuration : Math.max(1, Math.ceil(words / 200));
    } else if (lessonType === "PDF") {
      const safe = safeHttpUrl(rawUrl);
      if (!safe) {
        toast.error("Please enter a valid http(s) PDF link.");
        return;
      }
      payload.notesPdfUrl = safe;
      payload.duration = rawDuration > 0 ? rawDuration : 0;
    } else {
      const safe = safeHttpUrl(rawUrl);
      if (!safe) {
        toast.error("Please enter a valid http(s) video link.");
        return;
      }
      payload.videoUrl = safe;
      payload.duration = rawDuration > 0 ? rawDuration : 0;
    }

    const validated = buildValidatedResources(newResources);
    if (validated.error) {
      toast.error(validated.error);
      return;
    }
    if (validated.data.slidesUrl) payload.slidesUrl = validated.data.slidesUrl;
    if (validated.data.scratchUrl) payload.scratchUrl = validated.data.scratchUrl;
    if (validated.data.practiceSheetUrl) payload.practiceSheetUrl = validated.data.practiceSheetUrl;
    if (validated.data.links.length > 0) payload.links = validated.data.links;
    if (validated.data.teacherNotes) payload.teacherNotes = validated.data.teacherNotes;

    setSavingLesson(true);
    try {
      await createLesson(payload);
      toast.success(
        lessonType === "TEXT"
          ? "Reading lesson added"
          : lessonType === "PDF"
            ? "PDF lesson added"
            : "Video lesson added"
      );
      e.target.reset();
      setNewResources(EMPTY_RESOURCES);
      setShowAddResources(false);
      invalidateOutline();
      await handleSelectModule(selectedModule);
    } catch {
      toast.error("Failed to add lesson");
    } finally {
      setSavingLesson(false);
    }
  };

  const openEditLesson = (lesson) => {
    const rawType = String(lesson.type || "").toUpperCase();
    const inferredType =
      rawType || (lesson.content ? "TEXT" : lesson.notesPdfUrl && !lesson.videoUrl ? "PDF" : "VIDEO");
    setEditingLesson(lesson);
    setEditForm({
      title: lesson.title || "",
      description: lesson.description || "",
      type: inferredType,
      duration: lesson.duration > 0 ? String(lesson.duration) : "",
      url: inferredType === "PDF" ? lesson.notesPdfUrl || lesson.videoUrl || "" : lesson.videoUrl || "",
      content: lesson.content || "",
      resources: resourcesFromLesson(lesson),
    });
  };

  const handleSaveEditLesson = async (e) => {
    e.preventDefault();
    if (!editingLesson || !editForm) return;
    const title = editForm.title.trim();
    if (!title) {
      toast.error("Please enter a lesson title.");
      return;
    }

    const validated = buildValidatedResources(editForm.resources);
    if (validated.error) {
      toast.error(validated.error);
      return;
    }

    const rawDuration = parseInt(editForm.duration, 10);
    const payload = {
      moduleId: editingLesson.moduleId || selectedModule?.id,
      courseId: editingLesson.courseId || courseId,
      orderNo: editingLesson.orderNo || 0,
      isPreviewFree: Boolean(editingLesson.isPreviewFree),
      title,
      description: editForm.description.trim(),
      type: editForm.type,
      slidesUrl: validated.data.slidesUrl,
      scratchUrl: validated.data.scratchUrl,
      practiceSheetUrl: validated.data.practiceSheetUrl,
      links: validated.data.links,
      teacherNotes: validated.data.teacherNotes,
    };

    if (editForm.type === "TEXT") {
      const content = editForm.content.trim();
      if (!content) {
        toast.error("Please write the reading content for this lesson.");
        return;
      }
      payload.content = content;
      const words = content.split(/\s+/).filter(Boolean).length;
      payload.duration = rawDuration > 0 ? rawDuration : Math.max(1, Math.ceil(words / 200));
    } else if (editForm.type === "PDF") {
      const safe = safeHttpUrl(editForm.url.trim());
      if (!safe) {
        toast.error("Please enter a valid http(s) PDF link.");
        return;
      }
      payload.notesPdfUrl = safe;
      payload.duration = rawDuration > 0 ? rawDuration : 0;
    } else {
      const safe = safeHttpUrl(editForm.url.trim());
      if (!safe) {
        toast.error("Please enter a valid http(s) video link.");
        return;
      }
      payload.videoUrl = safe;
      payload.duration = rawDuration > 0 ? rawDuration : 0;
    }

    setSavingEdit(true);
    try {
      await updateLesson(editingLesson.id, payload);
      toast.success("Lesson updated");
      setEditingLesson(null);
      setEditForm(null);
      invalidateOutline();
      if (selectedModule) await handleSelectModule(selectedModule);
    } catch {
      toast.error("Failed to update lesson");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleScheduleClass = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const title = String(formData.get("title") || "").trim();
    const startTime = String(formData.get("startTime") || "");
    const endDate = String(formData.get("endDate") || "");
    const occurrences = Math.min(Math.max(parseInt(formData.get("occurrences"), 10) || 10, 1), 60);
    const meetingLink = String(formData.get("link") || "").trim();
    if (!title || !startTime || !meetingLink) {
      toast.error("Title, start time, and meeting link are required.");
      return;
    }

    try {
      if (recurring === "none") {
        await createClass({
          courseId,
          teacherId: course?.teacherId,
          title,
          startTime: new Date(startTime).toISOString(),
          meetingLink,
          status: "scheduled",
        });
        toast.success("Class scheduled");
      } else {
        let current = new Date(startTime);
        const end = endDate ? new Date(`${endDate}T23:59:59`) : null;
        const payloads = [];
        while (payloads.length < occurrences) {
          if (end && current > end) break;
          payloads.push({
            courseId,
            teacherId: course?.teacherId,
            title: `${title} (${current.toLocaleDateString("en-GB", { day: "numeric", month: "short" })})`,
            startTime: current.toISOString(),
            meetingLink,
            status: "scheduled",
          });
          current = new Date(current);
          current.setDate(current.getDate() + (recurring === "daily" ? 1 : 7));
        }
        for (const payload of payloads) {
          await createClass(payload);
        }
        toast.success(`Scheduled ${payloads.length} classes`);
      }
      e.target.reset();
      setRecurring("none");
      queryClient.invalidateQueries({ queryKey: queryKeys.allClasses });
      await fetchLiveClasses();
    } catch {
      toast.error("Failed to schedule class");
    }
  };

  const handleAddAssignment = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      await createAssignment({
        courseId,
        title: String(formData.get("title") || "").trim(),
        description: String(formData.get("description") || "").trim(),
        dueDate: String(formData.get("dueDate") || ""),
      });
      toast.success("Assignment created");
      queryClient.invalidateQueries({ queryKey: queryKeys.courseAssignments(courseId) });
      e.target.reset();
    } catch {
      toast.error("Failed to create assignment");
    }
  };

  if (loading) {
    return (
      <Layout title="Content manager">
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title={course?.title || "Content manager"}
      subtitle="Manage modules, lessons, assignments, and live classes"
    >
      <div className="mb-5">
        <FilterTabs
          tabs={[
            { id: "curriculum", label: "Curriculum", count: modules.length },
            { id: "assignments", label: "Assignments" },
            { id: "classes", label: "Live classes", count: liveClasses.length },
          ]}
          active={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === "curriculum" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SectionCard
            className="lg:col-span-4"
            title="Modules"
            action={
              <button
                type="button"
                onClick={() => setShowModuleModal(true)}
                className="btn-primary py-1.5 px-3 text-xs"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Module
              </button>
            }
          >
            {modules.length === 0 ? (
              <p className="text-xs text-[#665E57]">No modules yet. Add your first module.</p>
            ) : (
              <div className="space-y-2">
                {modules.map((m, idx) => {
                  const selected = selectedModule?.id === m.id;
                  return (
                    <div
                      key={m.id}
                      onClick={() => handleSelectModule(m)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && handleSelectModule(m)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                        selected
                          ? "bg-[#FFF0E5] border-[#F9CEA8] text-[#9A3412]"
                          : "bg-[#FAF7F2] border-[#E6DFD5] text-[#1F1B18] hover:border-[#C9BFB0]"
                      }`}
                    >
                      <span className="text-sm font-medium truncate">{m.title}</span>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          aria-label="Move module up"
                          disabled={idx === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder("module", idx, "up");
                          }}
                          className="p-1 rounded hover:bg-white/70 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move module down"
                          disabled={idx === modules.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder("module", idx, "down");
                          }}
                          className="p-1 rounded hover:bg-white/70 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete module"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteModule(m.id);
                          }}
                          className="p-1 rounded text-[#B91C1C] hover:bg-[#FEF2F2]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-8"
            title={selectedModule ? `Lessons in ${selectedModule.title}` : "Lessons"}
          >
            {selectedModule ? (
              <div className="space-y-5">
                <form
                  onSubmit={handleAddLesson}
                  className="space-y-3.5 p-4 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5]"
                >
                  <div className="grid grid-cols-3 gap-2" role="group" aria-label="Lesson format">
                    {[
                      { id: "VIDEO", label: "Video", icon: Video },
                      { id: "PDF", label: "PDF notes", icon: FileText },
                      { id: "TEXT", label: "Text / Read", icon: BookText },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = lessonType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setLessonType(opt.id)}
                          aria-pressed={active}
                          className={`min-h-[42px] px-2.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                            active
                              ? "bg-[#1F1B18] text-white border-[#1F1B18]"
                              : "bg-white text-[#524B45] border-[#E6DFD5] hover:border-[#C9BFB0]"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input name="title" placeholder="Lesson title" className="input-field sm:col-span-2" required />
                    <input
                      name="duration"
                      type="number"
                      min="0"
                      placeholder={lessonType === "TEXT" ? "Min (auto)" : "Duration (min)"}
                      className="input-field"
                    />
                  </div>

                  <input
                    name="description"
                    placeholder="Short summary shown above the lesson (optional)"
                    className="input-field"
                  />

                  {lessonType === "TEXT" ? (
                    <div className="space-y-1.5">
                      <textarea
                        name="content"
                        rows={7}
                        placeholder={"# Lesson heading\n\nWrite clear paragraphs for your students.\n\n- Bullet point\n- Use **bold** or `inline code`\n\n```python\nprint(\"Hello CodeCat!\")\n```"}
                        className="input-field font-mono text-sm leading-relaxed resize-y"
                        required
                      />
                      <p className="text-[11.5px] text-[#665E57]">
                        Supports headings (<code>#</code>), bold (<code>**text**</code>), lists (<code>-</code>), inline <code>`code`</code>, and fenced code blocks.
                      </p>
                    </div>
                  ) : (
                    <input
                      name="url"
                      type="url"
                      placeholder={
                        lessonType === "PDF"
                          ? "https://... (PDF link)"
                          : "https://youtube.com/... or direct MP4 URL"
                      }
                      className="input-field"
                      required
                    />
                  )}

                  <div className="rounded-xl border border-[#E6DFD5] bg-white px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => setShowAddResources((v) => !v)}
                      aria-expanded={showAddResources}
                      className="w-full flex items-center justify-between gap-2 text-xs font-semibold text-[#524B45]"
                    >
                      <span>Attachments &amp; teacher notes (Slides, Scratch, sheet, links)</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${showAddResources ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                    {showAddResources && (
                      <div className="mt-3 pt-3 border-t border-[#EFE9E0]">
                        <LessonResourceFields
                          values={newResources}
                          onChange={setNewResources}
                          idPrefix="add-lesson"
                        />
                      </div>
                    )}
                  </div>

                  <button type="submit" disabled={savingLesson} className="w-full btn-primary justify-center">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    {savingLesson
                      ? "Adding..."
                      : lessonType === "TEXT"
                        ? "Add reading lesson"
                        : lessonType === "PDF"
                          ? "Add PDF lesson"
                          : "Add video lesson"}
                  </button>
                </form>

                {lessons.length === 0 ? (
                  <p className="text-sm text-[#665E57]">No lessons in this module yet.</p>
                ) : (
                  <div className="space-y-2">
                    {lessons.map((l, idx) => (
                      <div
                        key={l.id}
                        className="px-4 py-3 rounded-xl bg-white border border-[#E6DFD5] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-semibold text-[#665E57] tabular-nums w-5 shrink-0">
                              {idx + 1}.
                            </span>
                            {String(l.type || "").toUpperCase() === "TEXT" ? (
                              <BookText className="w-4 h-4 text-[#3730A3] shrink-0" aria-hidden="true" />
                            ) : String(l.type || "").toUpperCase() === "PDF" ? (
                              <FileText className="w-4 h-4 text-[#9A3412] shrink-0" aria-hidden="true" />
                            ) : (
                              <Video className="w-4 h-4 text-[#166534] shrink-0" aria-hidden="true" />
                            )}
                            <span className="text-sm font-medium text-[#1F1B18] truncate">{l.title}</span>
                            <Badge variant={String(l.type || "").toUpperCase() === "TEXT" ? "info" : String(l.type || "").toUpperCase() === "PDF" ? "brand" : "success"}>
                              {String(l.type || "").toUpperCase() === "TEXT" ? "Read" : String(l.type || "").toUpperCase() === "PDF" ? "PDF" : "Video"}
                            </Badge>
                            {l.duration > 0 && (
                              <span className="text-xs text-[#665E57] tabular-nums shrink-0">
                                {l.duration} min
                              </span>
                            )}
                          </div>
                          {(l.slidesUrl || l.scratchUrl || l.practiceSheetUrl || (Array.isArray(l.links) && l.links.length > 0) || l.teacherNotes) && (
                            <div className="pl-7 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#665E57]">
                              {l.slidesUrl && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFF0E5] text-[#9A3412]">
                                  <Presentation className="w-3 h-3" aria-hidden="true" /> Slides
                                </span>
                              )}
                              {l.scratchUrl && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#3730A3]">
                                  <Code2 className="w-3 h-3" aria-hidden="true" /> Scratch
                                </span>
                              )}
                              {l.practiceSheetUrl && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EAF4EC] text-[#166534]">
                                  <FileSpreadsheet className="w-3 h-3" aria-hidden="true" /> Sheet
                                </span>
                              )}
                              {Array.isArray(l.links) && l.links.length > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F3EFEA] text-[#524B45]">
                                  <Link2 className="w-3 h-3" aria-hidden="true" /> {l.links.length} {l.links.length === 1 ? "link" : "links"}
                                </span>
                              )}
                              {l.teacherNotes && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF9EC] text-[#92400E] border border-[#EAB308]/40">
                                  <Lock className="w-3 h-3" aria-hidden="true" /> Notes
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="Edit lesson"
                            onClick={() => openEditLesson(l)}
                            className="p-1.5 rounded-lg text-[#524B45] hover:bg-[#FAF7F2]"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move lesson up"
                            disabled={idx === 0}
                            onClick={() => handleReorder("lesson", idx, "up")}
                            className="p-1.5 rounded-lg text-[#524B45] hover:bg-[#FAF7F2] disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move lesson down"
                            disabled={idx === lessons.length - 1}
                            onClick={() => handleReorder("lesson", idx, "down")}
                            className="p-1.5 rounded-lg text-[#524B45] hover:bg-[#FAF7F2] disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete lesson"
                            onClick={async () => {
                              if (!window.confirm("Delete this lesson?")) return;
                              try {
                                await deleteLesson(l.id);
                                toast.success("Lesson deleted");
                                invalidateOutline();
                                await handleSelectModule(selectedModule);
                              } catch {
                                toast.error("Failed to delete lesson");
                              }
                            }}
                            className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <EmptyState
                icon={<FileText />}
                title="Select a module"
                description="Choose a module on the left to add or reorder lessons."
              />
            )}
          </SectionCard>
        </div>
      )}

      {activeTab === "classes" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SectionCard title="Schedule live session">
            <form onSubmit={handleScheduleClass} className="space-y-4">
              <input name="title" placeholder="Class topic" className="input-field" required />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="cm-start" className="block text-xs font-medium text-[#524B45] mb-1">
                    Start time
                  </label>
                  <input id="cm-start" name="startTime" type="datetime-local" className="input-field" required />
                </div>
                <div>
                  <label htmlFor="cm-rec" className="block text-xs font-medium text-[#524B45] mb-1">
                    Recurrence
                  </label>
                  <select
                    id="cm-rec"
                    value={recurring}
                    onChange={(e) => setRecurring(e.target.value)}
                    className="input-field"
                  >
                    <option value="none">One time</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              </div>
              {recurring !== "none" && (
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="cm-end" className="block text-xs font-medium text-[#524B45] mb-1">
                      End date (optional)
                    </label>
                    <input id="cm-end" name="endDate" type="date" className="input-field" />
                  </div>
                  <div>
                    <label htmlFor="cm-occ" className="block text-xs font-medium text-[#524B45] mb-1">
                      Occurrences
                    </label>
                    <input id="cm-occ" name="occurrences" type="number" min="1" max="60" defaultValue={8} className="input-field" />
                  </div>
                </div>
              )}
              <input name="link" type="url" placeholder="Meeting link (https://...)" className="input-field" required />
              <button type="submit" className="btn-primary w-full justify-center">
                Schedule class
              </button>
            </form>
          </SectionCard>

          <SectionCard title="Scheduled classes" padded={false}>
            {liveClasses.length === 0 ? (
              <EmptyState icon={<Video />} title="No live sessions yet" />
            ) : (
              <div className="divide-y divide-[#F0EBE2]">
                {liveClasses.map((c) => (
                  <div key={c.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1F1B18] truncate">{c.title}</p>
                      <p className="text-xs text-[#665E57] tabular-nums">
                        {c.startTime ? formatDateTime(c.startTime, timeZone, true) : "TBD"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm("Remove this scheduled class?")) return;
                        try {
                          await deleteClass(c.id);
                          toast.success("Class removed");
                          queryClient.invalidateQueries({ queryKey: queryKeys.allClasses });
                          await fetchLiveClasses();
                        } catch {
                          toast.error("Failed to remove class");
                        }
                      }}
                      className="btn-ghost text-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {activeTab === "assignments" && (
        <div className="max-w-4xl space-y-5">
          <SectionCard title="Create assignment">
            <form onSubmit={handleAddAssignment} className="space-y-4">
              <input name="title" placeholder="Assignment title" className="input-field" required />
              <textarea
                name="description"
                placeholder="Instructions for students..."
                rows={3}
                className="input-field resize-none"
                required
              />
              <div className="max-w-xs">
                <label htmlFor="cm-due" className="block text-xs font-medium text-[#524B45] mb-1">
                  Due date
                </label>
                <input id="cm-due" name="dueDate" type="date" className="input-field" required />
              </div>
              <button type="submit" className="btn-primary">
                Publish assignment
              </button>
            </form>
          </SectionCard>

          <SubmissionsViewer courseId={courseId} />
        </div>
      )}

      <Modal isOpen={showModuleModal} onClose={() => setShowModuleModal(false)} title="New module">
        <form onSubmit={handleAddModule} className="space-y-4">
          <input name="title" placeholder="e.g., Loops and Conditionals" className="input-field" required />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowModuleModal(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Create module</button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(editingLesson && editForm)}
        onClose={() => {
          setEditingLesson(null);
          setEditForm(null);
        }}
        title="Edit lesson"
        subtitle={editingLesson?.title}
      >
        {editForm && (
          <form onSubmit={handleSaveEditLesson} className="space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Lesson format">
              {[
                { id: "VIDEO", label: "Video", icon: Video },
                { id: "PDF", label: "PDF notes", icon: FileText },
                { id: "TEXT", label: "Text / Read", icon: BookText },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = editForm.type === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEditForm((prev) => ({ ...prev, type: opt.id }))}
                    aria-pressed={active}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      active
                        ? "bg-[#1F1B18] text-white border-[#1F1B18]"
                        : "bg-white text-[#524B45] border-[#E6DFD5] hover:border-[#C9BFB0]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                value={editForm.title}
                onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Lesson title"
                className="input-field sm:col-span-2"
                required
              />
              <input
                type="number"
                min="0"
                value={editForm.duration}
                onChange={(e) => setEditForm((prev) => ({ ...prev, duration: e.target.value }))}
                placeholder={editForm.type === "TEXT" ? "Min (auto)" : "Duration (min)"}
                className="input-field"
              />
            </div>

            <input
              value={editForm.description}
              onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Short summary (optional)"
              className="input-field"
            />

            {editForm.type === "TEXT" ? (
              <textarea
                rows={6}
                value={editForm.content}
                onChange={(e) => setEditForm((prev) => ({ ...prev, content: e.target.value }))}
                className="input-field font-mono text-sm leading-relaxed resize-y"
                required
              />
            ) : (
              <input
                type="url"
                value={editForm.url}
                onChange={(e) => setEditForm((prev) => ({ ...prev, url: e.target.value }))}
                placeholder={editForm.type === "PDF" ? "https://... (PDF link)" : "https://youtube.com/... or direct MP4 URL"}
                className="input-field"
                required
              />
            )}

            <div className="pt-2 border-t border-[#EFE9E0]">
              <LessonResourceFields
                values={editForm.resources}
                onChange={(resources) => setEditForm((prev) => ({ ...prev, resources }))}
                idPrefix="edit-lesson"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingLesson(null);
                  setEditForm(null);
                }}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="btn-primary">
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </Layout>
  );
}

function SubmissionsViewer({ courseId }) {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewingFile, setViewingFile] = useState(null);
  const [reviewSub, setReviewSub] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [grade, setGrade] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAssignmentsByCourse(courseId)
      .then((res) => setAssignments(res.data || []))
      .catch(() => toast.error("Failed to load assignments"))
      .finally(() => setLoading(false));
  }, [courseId]);

  const toggleExpand = async (assignmentId) => {
    if (expanded === assignmentId) {
      setExpanded(null);
      return;
    }
    try {
      const res = await getSubmissionsByAssignment(assignmentId);
      setSubmissions((prev) => ({ ...prev, [assignmentId]: res.data || [] }));
      setExpanded(assignmentId);
    } catch {
      toast.error("Failed to load submissions");
    }
  };

  const getViewerUrl = (fileUrl) =>
    `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`;
  const getDownloadUrl = (fileUrl) =>
    fileUrl ? fileUrl.replace("/raw/upload/", "/raw/upload/fl_attachment/") : "#";

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!reviewSub) return;
    setSaving(true);
    try {
      const res = await updateSubmission(reviewSub.id, {
        feedback: feedback.trim(),
        grade: grade !== "" ? Number(grade) : undefined,
        status: grade !== "" ? "graded" : "reviewed",
      });
      setSubmissions((prev) => ({
        ...prev,
        [reviewSub.assignmentId]: (prev[reviewSub.assignmentId] || []).map((s) =>
          s.id === reviewSub.id ? res.data || { ...s, feedback: feedback.trim(), status: "reviewed" } : s
        ),
      }));
      toast.success("Feedback saved");
      setReviewSub(null);
    } catch (err) {
      toast.error(err.message || "Failed to save feedback");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-[#665E57]">Loading assignments...</div>;
  if (assignments.length === 0) {
    return (
      <SectionCard>
        <EmptyState icon={<FileText />} title="No assignments created yet" />
      </SectionCard>
    );
  }

  return (
    <>
      {viewingFile && (
        <div className="fixed inset-0 bg-[#1F1B18]/80 z-50 flex flex-col">
          <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-[#E6DFD5]">
            <p className="text-sm font-semibold text-[#1F1B18] truncate">{viewingFile.fileName}</p>
            <button
              type="button"
              onClick={() => setViewingFile(null)}
              className="btn-ghost"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              Close
            </button>
          </div>
          <iframe
            src={getViewerUrl(viewingFile.fileUrl)}
            sandbox="allow-scripts allow-same-origin allow-popups"
            className="flex-1 w-full bg-white"
            title="Submission preview"
          />
        </div>
      )}

      <SectionCard title="Student submissions" padded={false}>
        <div className="divide-y divide-[#F0EBE2]">
          {assignments.map((assignment) => {
            const isOpen = expanded === assignment.id;
            const list = submissions[assignment.id] || [];
            return (
              <div key={assignment.id}>
                <button
                  type="button"
                  onClick={() => toggleExpand(assignment.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#FAF7F2] transition-colors text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1F1B18]">{assignment.title}</p>
                    {assignment.dueDate && (
                      <p className="text-xs text-[#665E57] tabular-nums">Due {assignment.dueDate}</p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#524B45]">
                    {isOpen ? "Hide" : "View submissions"}
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-4 space-y-2.5 bg-[#FAF7F2] border-t border-[#EFE9E0] pt-3">
                    {list.length === 0 ? (
                      <p className="text-xs text-[#665E57]">No submissions yet.</p>
                    ) : (
                      list.map((sub) => (
                        <div
                          key={sub.id}
                          className="p-3.5 rounded-xl bg-white border border-[#E6DFD5] flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-[#1F1B18] truncate">{sub.fileName}</p>
                              <Badge variant={sub.status || "submitted"}>{sub.status || "submitted"}</Badge>
                            </div>
                            <p className="text-xs text-[#665E57] tabular-nums mt-0.5">
                              {sub.studentId?.slice(0, 8)} · {sub.submittedAt?.slice(0, 10)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReviewSub(sub);
                                setFeedback(sub.feedback || "");
                                setGrade(sub.grade != null ? String(sub.grade) : "");
                              }}
                              className="btn-secondary"
                            >
                              {sub.feedback ? "Edit feedback" : "Review"}
                            </button>
                            <button type="button" onClick={() => setViewingFile(sub)} className="btn-ghost">
                              <Eye className="w-4 h-4" aria-hidden="true" />
                              View
                            </button>
                            <a href={getDownloadUrl(sub.fileUrl)} target="_blank" rel="noreferrer" className="btn-primary">
                              <Download className="w-4 h-4" aria-hidden="true" />
                              Download
                            </a>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>

      <Modal isOpen={Boolean(reviewSub)} onClose={() => setReviewSub(null)} title="Review submission" subtitle={reviewSub?.fileName}>
        <form onSubmit={handleSaveReview} className="space-y-4">
          <div>
            <label htmlFor="sub-grade" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Score (optional)
            </label>
            <input id="sub-grade" type="number" min="0" max="100" value={grade} onChange={(e) => setGrade(e.target.value)} className="input-field" />
          </div>
          <div>
            <label htmlFor="sub-fb" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Feedback
            </label>
            <textarea id="sub-fb" rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="input-field resize-none" required />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewSub(null)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? "Saving..." : "Save review"}</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
