"use client";
// Subject picker shared by the manual form and the photo flow.
//
// A native <select> rather than an <input list=…>: iOS Safari renders a
// datalist as a plain text box with no visible suggestions, which is what made
// the old field look broken. Native select also gets the system wheel picker.
import { useState } from "react";
import {
  KNOWN_SUBJECTS,
  OTHER_SUBJECT,
  SUBJECT_GROUPS,
  trackForSubject,
} from "@/lib/subjects";
import type { ExamTrack } from "@/lib/scheduler/types";

const FIELD =
  "w-full min-h-12 rounded-[var(--r-md)] border border-line-strong bg-surface px-3.5 py-3 text-[16px] text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none";

export default function SubjectSelect({
  id = "subject",
  value,
  onChange,
  onTrackInferred,
}: {
  id?: string;
  value: string;
  onChange: (subject: string) => void;
  /** called when the chosen subject settles which exam it belongs to */
  onTrackInferred?: (track: ExamTrack) => void;
}) {
  const [forceCustom, setForceCustom] = useState(false);
  // A value that isn't on the list (an OCR guess, an older topic) puts the
  // field into custom mode on its own — no extra wiring at the call site.
  const custom = forceCustom || (value !== "" && !KNOWN_SUBJECTS.has(value));

  function pick(next: string) {
    if (next === OTHER_SUBJECT) {
      setForceCustom(true);
      onChange("");
      return;
    }
    setForceCustom(false);
    onChange(next);
    const track = trackForSubject(next);
    if (track && onTrackInferred) onTrackInferred(track);
  }

  return (
    <>
      <div className="relative">
        <select
          id={id}
          value={custom ? OTHER_SUBJECT : KNOWN_SUBJECTS.has(value) ? value : ""}
          onChange={(e) => pick(e.target.value)}
          className={`${FIELD} appearance-none pr-9 ${
            value || custom ? "text-ink" : "text-ink-3"
          }`}
        >
          <option value="" disabled>
            เลือกวิชา
          </option>
          {SUBJECT_GROUPS.map((g) => (
            <optgroup key={g.track} label={g.label}>
              {g.subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </optgroup>
          ))}
          <option value={OTHER_SUBJECT}>อื่นๆ — พิมพ์เอง</option>
        </select>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>

      {custom && (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="ชื่อวิชา"
          aria-label="ชื่อวิชา"
          className={`${FIELD} rise-in mt-2`}
        />
      )}
    </>
  );
}
