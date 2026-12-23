"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookText,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Gift,
  Video,
} from "lucide-react";
import { safeHttpUrl } from "@/lib/format";

function toEmbedUrl(rawUrl) {
  const safe = safeHttpUrl(rawUrl);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1).split("/")[0];
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : safe;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname.startsWith("/embed/")) return safe;
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.split("/shorts/")[1]?.split("/")[0];
        return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : safe;
      }
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
    }
    if (host === "vimeo.com") {
      const id = parsed.pathname.slice(1).split("/")[0];
      return /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : safe;
    }
  } catch {
    return safe;
  }
  return safe;
}

const isDirectVideo = (url) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url || "");

// Renders inline **bold** and `code` safely as React elements (no raw HTML injection).
function renderInline(text, keyPrefix) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-[#1F1B18]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-[#F3EFEA] border border-[#E6DFD5] text-[#9A3412] font-mono text-[0.87em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function TextLessonBody({ content }) {
  const blocks = useMemo(() => {
    const lines = String(content || "").replace(/\r\n/g, "\n").split("\n");
    const result = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      if (line.trim().startsWith("```")) {
        const codeLines = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1;
        result.push({ type: "code", text: codeLines.join("\n") });
        continue;
      }

      // Skip blank lines
      if (!line.trim()) {
        i += 1;
        continue;
      }

      // Headings
      const hMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (hMatch) {
        result.push({ type: `h${hMatch[1].length}`, text: hMatch[2].trim() });
        i += 1;
        continue;
      }

      // Bullet list
      if (/^[-*]\s+/.test(line.trim())) {
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
          i += 1;
        }
        result.push({ type: "ul", items });
        continue;
      }

      // Numbered list
      if (/^\d+\.\s+/.test(line.trim())) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
          i += 1;
        }
        result.push({ type: "ol", items });
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith("```") &&
        !/^#{1,3}\s+/.test(lines[i]) &&
        !/^[-*]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      result.push({ type: "p", text: paraLines.join(" ") });
    }
    return result;
  }, [content]);

  if (blocks.length === 0) {
    return (
      <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6DFD5] p-6 text-sm text-[#665E57]">
        Reading notes for this lesson have not been added yet.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-[#E6DFD5] px-5 sm:px-8 py-6 sm:py-8 shadow-sm">
      <div className="max-w-[66ch] space-y-4 text-[15.5px] leading-[1.72] text-[#3B3530]">
        {blocks.map((block, idx) => {
          if (block.type === "h1") {
            return (
              <h3 key={idx} className="text-xl sm:text-2xl font-semibold text-[#1F1B18] pt-2 tracking-[-0.02em]">
                {renderInline(block.text, `h1-${idx}`)}
              </h3>
            );
          }
          if (block.type === "h2") {
            return (
              <h4 key={idx} className="text-lg font-semibold text-[#1F1B18] pt-2 tracking-[-0.015em]">
                {renderInline(block.text, `h2-${idx}`)}
              </h4>
            );
          }
          if (block.type === "h3") {
            return (
              <h5 key={idx} className="text-base font-semibold text-[#1F1B18] pt-1">
                {renderInline(block.text, `h3-${idx}`)}
              </h5>
            );
          }
          if (block.type === "code") {
            return (
              <pre
                key={idx}
                className="rounded-xl bg-[#1F1B18] text-[#FAF7F2] p-4 overflow-x-auto text-[13px] leading-relaxed font-mono"
              >
                <code>{block.text}</code>
              </pre>
            );
          }
          if (block.type === "ul") {
            return (
              <ul key={idx} className="space-y-2 pl-5 list-disc marker:text-[#C2410C]">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `ul-${idx}-${j}`)}</li>
                ))}
              </ul>
            );
          }
          if (block.type === "ol") {
            return (
              <ol key={idx} className="space-y-2 pl-5 list-decimal marker:font-semibold marker:text-[#9A3412]">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `ol-${idx}-${j}`)}</li>
                ))}
              </ol>
            );
          }
          return <p key={idx}>{renderInline(block.text, `p-${idx}`)}</p>;
        })}
      </div>
    </div>
  );
}

const LessonViewer = ({
  lesson,
  onComplete,
  isCompleted = false,
  completing = false,
  prevLesson = null,
  nextLesson = null,
  onSelectLesson = null,
}) => {
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  const lessonType = String(lesson.type || "").toUpperCase() || (lesson.content ? "TEXT" : lesson.notesPdfUrl && !lesson.videoUrl ? "PDF" : "VIDEO");
  const isPdf = lessonType === "PDF";
  const isText = lessonType === "TEXT";

  // Backward-compatible: older PDF lessons may still live in videoUrl.
  const pdfUrl = safeHttpUrl(lesson.notesPdfUrl || (isPdf ? lesson.videoUrl : null));
  const videoUrl = !isPdf ? safeHttpUrl(lesson.videoUrl || lesson.videoFileUrl) : null;
  const embedUrl = videoUrl ? toEmbedUrl(videoUrl) : null;

  const readMinutes = useMemo(() => {
    if (lesson.duration > 0) return lesson.duration;
    if (!lesson.content) return 0;
    const words = String(lesson.content).trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }, [lesson.duration, lesson.content]);

  const typeMeta = isText
    ? { label: "Reading", icon: BookText, tone: "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]" }
    : isPdf
      ? { label: "PDF notes", icon: FileText, tone: "bg-[#FFF0E5] text-[#9A3412] border-[#F9CEA8]" }
      : { label: "Video lesson", icon: Video, tone: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]" };
  const TypeIcon = typeMeta.icon;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${typeMeta.tone}`}>
            <TypeIcon className="w-3.5 h-3.5" aria-hidden="true" />
            {typeMeta.label}
          </span>
          {readMinutes > 0 && (
            <span className="inline-flex items-center gap-1 text-xs text-[#665E57] tabular-nums">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {readMinutes} min {isText ? "read" : ""}
            </span>
          )}
          {lesson.isPreviewFree && (
            <span className="inline-flex items-center gap-1 text-xs text-[#166534] font-semibold">
              <Gift className="w-3.5 h-3.5" aria-hidden="true" />
              Free preview
            </span>
          )}
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs text-[#166534] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Completed
            </span>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B18] tracking-[-0.02em] leading-snug">
          {lesson.title}
        </h2>
        {lesson.description && (
          <p className="text-sm sm:text-[15px] text-[#524B45] mt-1.5 leading-relaxed">
            {lesson.description}
          </p>
        )}
      </div>

      {/* Main Content */}
      {isText ? (
        <TextLessonBody content={lesson.content || lesson.description} />
      ) : videoUrl ? (
        <div className="rounded-2xl overflow-hidden border border-[#E6DFD5] bg-[#1F1B18]">
          <div className="aspect-video">
            {isDirectVideo(videoUrl) ? (
              <video className="w-full h-full" src={videoUrl} controls playsInline />
            ) : (
              <iframe
                width="100%"
                height="100%"
                src={embedUrl}
                title={lesson.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            )}
          </div>
        </div>
      ) : null}

      {/* Attached PDF Card (for PDF lessons or videos with companion notes) */}
      {pdfUrl && (
        <div className="rounded-2xl bg-[#FFF0E5] border border-[#F5D6BE] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#1F1B18]">
                {isPdf ? "Study document (PDF)" : "Companion PDF notes"}
              </h3>
              <p className="text-xs text-[#6B4A35] mt-0.5">
                Open on your device for easy reading and zooming, or preview right here.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                Open PDF
              </a>
              <button
                type="button"
                onClick={() => setShowPdfPreview((v) => !v)}
                className="btn-secondary"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                {showPdfPreview ? "Hide preview" : "Preview"}
              </button>
              <a
                href={pdfUrl.replace("/raw/upload/", "/raw/upload/fl_attachment/")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Save
              </a>
            </div>
          </div>
          {showPdfPreview && (
            <div className="rounded-xl overflow-hidden border border-[#E6DFD5] bg-white h-[60vh] min-h-[360px]">
              <iframe
                src={`https://docs.google.com/viewer?url=${encodeURIComponent(pdfUrl)}&embedded=true`}
                title={`${lesson.title} PDF preview`}
                sandbox="allow-scripts allow-same-origin allow-popups"
                className="w-full h-full border-0"
              />
            </div>
          )}
        </div>
      )}

      {/* Additional notes inside a video/pdf lesson */}
      {!isText && lesson.content && <TextLessonBody content={lesson.content} />}

      {/* Bottom Action Bar — thumb friendly on phones */}
      <div className="pt-4 border-t border-[#EFE9E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 order-2 sm:order-1">
          {prevLesson && onSelectLesson && (
            <button
              type="button"
              onClick={() => onSelectLesson(prevLesson)}
              className="btn-secondary flex-1 sm:flex-initial justify-center"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Previous
            </button>
          )}
          {nextLesson && onSelectLesson && (
            <button
              type="button"
              onClick={() => onSelectLesson(nextLesson)}
              className="btn-secondary flex-1 sm:flex-initial justify-center"
            >
              Next lesson
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (!isCompleted && !completing) onComplete();
          }}
          disabled={isCompleted || completing}
          className={`order-1 sm:order-2 py-2.5 px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors min-h-[44px] ${
            isCompleted
              ? "bg-[#EAF4EC] text-[#166534] border border-[#BBF7D0] cursor-default"
              : "btn-primary"
          }`}
        >
          {isCompleted ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              Lesson completed
            </>
          ) : completing ? (
            "Saving..."
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Mark complete
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default LessonViewer;
