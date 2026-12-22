import React, { useState } from "react";
import { BadgeQuestionMark, CheckCircle, Gift, NotebookPen } from "lucide-react";

function toEmbedUrl(rawUrl) {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1).split("/")[0];
      return id ? `https://www.youtube.com/embed/${id}` : rawUrl;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname.startsWith("/embed/")) {
        return rawUrl;
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.split("/shorts/")[1]?.split("/")[0];
        return id ? `https://www.youtube.com/embed/${id}` : rawUrl;
      }
      const v = parsed.searchParams.get("v");
      if (v) {
        return `https://www.youtube.com/embed/${v}`;
      }
    }

    if (host === "vimeo.com") {
      const id = parsed.pathname.slice(1).split("/")[0];
      return /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : rawUrl;
    }
  } catch {
    return rawUrl;
  }
  return rawUrl;
}

const isDirectVideo = (url) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url || "");

const LessonViewer = ({ lesson, onComplete, isCompleted = false, completing = false }) => {
  const handleMarkComplete = () => {
    if (isCompleted || completing) return;
    onComplete();
  };

  const embedUrl = toEmbedUrl(lesson.videoUrl);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Lesson Title */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-light-text mb-2">{lesson.title}</h1>
        <p className="text-light-text-secondary">{lesson.description}</p>
        <div className="flex items-center gap-4 mt-4 text-sm">
          <span className="text-light-text-secondary">Duration: {lesson.duration} minutes</span>
          {lesson.isPreviewFree && (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
              <Gift className="w-4 h-4" aria-hidden="true" />
              Free Preview
            </span>
          )}
        </div>
      </div>

      {/* Video Section */}
      {lesson.videoUrl && (
        <div className="mb-8 bg-light-card rounded-lg overflow-hidden shadow-lg">
          <div className="aspect-video bg-black flex items-center justify-center">
            {isDirectVideo(lesson.videoUrl) ? (
              <video
                className="w-full h-full"
                src={lesson.videoUrl}
                controls
              />
            ) : (
              <iframe
                width="100%"
                height="100%"
                src={embedUrl}
                title={lesson.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            )}
          </div>
        </div>
      )}

      {/* Lesson Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* About Section */}
          <div className="bg-light-card rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-light-text mb-4">About this lesson</h2>
            <p className="text-light-text-secondary leading-relaxed">{lesson.description}</p>
          </div>

          {/* Notes Section */}
          {lesson.notesPdfUrl && (
            <div className="bg-brand-50 rounded-lg shadow p-6 border-l-4 border-brand-600">
              <h3 className="text-xl font-bold text-light-text mb-3">Lesson Notes</h3>
              <p className="text-light-text-secondary mb-4">Download the PDF notes for this lesson</p>
              <a
                href={lesson.notesPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-lg font-semibold transition"
              >
                Download PDF
              </a>
            </div>
          )}

          {/* Learning Objectives */}
          <div className="bg-emerald-50 rounded-lg shadow p-6 border-l-4 border-emerald-600">
            <h3 className="text-xl font-bold text-light-text mb-4">What You'll Learn</h3>
            <ul className="space-y-2">
              <li className="text-light-text-secondary flex items-start gap-2">
                <span className="text-emerald-700 mt-0.5">✓</span>
                <span>Understand the key concepts of this lesson</span>
              </li>
              <li className="text-light-text-secondary flex items-start gap-2">
                <span className="text-emerald-700 mt-0.5">✓</span>
                <span>Apply the knowledge to real-world scenarios</span>
              </li>
              <li className="text-light-text-secondary flex items-start gap-2">
                <span className="text-emerald-700 mt-0.5">✓</span>
                <span>Complete the associated assessments</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Sidebar */}
        <div className="md:col-span-1 space-y-4">
          {/* Complete Button */}
          <button
            type="button"
            onClick={handleMarkComplete}
            disabled={isCompleted || completing}
            className={`w-full py-3 rounded-lg font-semibold transition inline-flex items-center justify-center gap-2 ${
              isCompleted
                ? "bg-emerald-600 text-white cursor-default"
                : completing
                  ? "bg-brand-400 text-white cursor-wait"
                  : "bg-brand-600 hover:bg-brand-700 text-white"
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle className="w-5 h-5" aria-hidden="true" />
                <span>Completed</span>
              </>
            ) : completing ? (
              "Saving..."
            ) : (
              "Mark as Complete"
            )}
          </button>

          {/* Lesson Info Card */}
          <div className="bg-light-card rounded-lg shadow p-4 space-y-3">
            <div>
              <p className="text-sm text-light-text-secondary">Duration</p>
              <p className="text-lg font-bold text-light-text">{lesson.duration} minutes</p>
            </div>
            <div>
              <p className="text-sm text-light-text-secondary">Type</p>
              <p className="text-lg font-bold text-light-text">
                {lesson.type === "PDF" ? "PDF Notes" : "Video Lesson"}
              </p>
            </div>
            {lesson.isPreviewFree && (
              <div>
                <p className="text-sm text-light-text-secondary">Access</p>
                <p className="text-lg font-bold text-emerald-700">Free Preview</p>
              </div>
            )}
          </div>

          {/* Resources */}
          <div className="bg-light-card rounded-lg shadow p-4">
            <h4 className="font-bold text-light-text mb-3">Resources</h4>
            <div className="space-y-2">
              {lesson.notesPdfUrl && (
                <a
                  href={lesson.notesPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 hover:underline text-sm"
                >
                  <NotebookPen className="inline mr-2" />
                  Lesson Notes (PDF)
                </a>
              )}
              <button className="block text-blue-600 hover:underline text-sm w-full text-left">
                <BadgeQuestionMark className="inline mr-2" />
                Quiz Available
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonViewer;
