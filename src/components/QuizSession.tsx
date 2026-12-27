"use client";
// Serves quiz questions for one topic during review, before grading.
//
// Selection rules:
//   - band: |difficulty − topic.quizLevel| ≤ 1 (fallback: whole pool)
//   - count by content type: memorize 3, concept 2, calculation 1
//   - numeric questions with variants: pick the base or a variant at random,
//     so calculation answers can't be memorized across passes
import { useMemo, useState } from "react";
import MathText from "./MathText";
import type { QuizQuestion, SubjectType, Topic } from "@/lib/scheduler/types";

const SERVE_COUNT: Record<SubjectType, number> = {
  memorize: 3,
  concept: 2,
  calculation: 1,
};

const BLOOM_LABEL: Record<string, string> = {
  recall: "จำ",
  apply: "ประยุกต์",
  analyze: "วิเคราะห์",
};

const CHOICE_LETTER = ["ก", "ข", "ค", "ง"];

interface Served {
  q: QuizQuestion;
  stem: string;
  answer: string;
  choices: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function selectQuestions(topic: Topic, pool: QuizQuestion[]): Served[] {
  const level = topic.quizLevel ?? 3;
  let band = pool.filter((q) => Math.abs(q.difficulty - level) <= 1);
  if (band.length === 0) band = pool;
  const count = SERVE_COUNT[topic.subjectType];
  return shuffle(band)
    .slice(0, count)
    .map((q) => {
      // numeric re-roll: base form or one of the variants, at random
      if (q.type === "numeric" && q.variants.length > 0) {
        const all = [{ stem: q.stem, answer: q.answer }, ...q.variants];
        const pick = all[Math.floor(Math.random() * all.length)];
        return { q, stem: pick.stem, answer: pick.answer, choices: [] };
      }
      return { q, stem: q.stem, answer: q.answer, choices: q.choices };
    });
}

export default function QuizSession({
  topic,
  pool,
  onDone,
}: {
  topic: Topic;
  pool: QuizQuestion[];
  onDone: () => void;
}) {
  // Re-select only when the topic changes (not on every render)
  const served = useMemo(() => selectQuestions(topic, pool), [topic.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  if (served.length === 0) return null;
  const cur = served[idx];
  const isMcq = cur.q.type === "mcq" && cur.choices.length === 4;

  function next() {
    if (idx + 1 >= served.length) {
      onDone();
    } else {
      setIdx(idx + 1);
      setRevealed(false);
      setPicked(null);
    }
  }

  const gotItWrong = revealed && isMcq && picked !== cur.q.correctIndex;

  return (
    <div className="space-y-3">
      {/* progress bar between the skip control and the counter (DESIGN.md §5) */}
      <div className="flex items-center gap-3">
        <div className="progress flex-1">
          <div
            className="progress-fill"
            style={{ transform: `scaleX(${idx / served.length})` }}
          />
        </div>
        <span className="tnum shrink-0 text-[12px] font-semibold text-ink-2">
          {idx + 1}/{served.length}
        </span>
        <button type="button" onClick={onDone} className="btn-text -mr-3 shrink-0">
          ข้ามควิซ
        </button>
      </div>

      <div key={idx} className="card-in space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <span className="tnum chip chip-neutral">ระดับ {cur.q.difficulty}</span>
          <span className="chip chip-neutral">{BLOOM_LABEL[cur.q.bloom]}</span>
        </div>

        <div className="text-[16px] font-medium leading-[1.65]">
          <MathText text={cur.stem} />
        </div>

        {isMcq && (
          <div className="stagger space-y-2">
            {cur.choices.map((c, i) => {
              const state = !revealed
                ? undefined
                : i === cur.q.correctIndex
                  ? "right"
                  : picked === i
                    ? "wrong"
                    : "dim";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={revealed}
                  data-state={state}
                  onClick={() => {
                    setPicked(i);
                    setRevealed(true);
                  }}
                  className="choice"
                >
                  {/* symbol travels with the color so the state never relies on hue */}
                  <span className="choice-mark" aria-hidden>
                    {state === "right" ? "✓" : state === "wrong" ? "✗" : CHOICE_LETTER[i]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <MathText text={c} />
                  </span>
                  {state === "right" && <span className="sr-only">คำตอบที่ถูก</span>}
                  {state === "wrong" && <span className="sr-only">คำตอบที่เลือก ไม่ถูก</span>}
                </button>
              );
            })}
          </div>
        )}

        {!isMcq && !revealed && (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="btn btn-secondary w-full border-dashed"
          >
            คิดคำตอบในใจก่อน แล้วกดดูเฉลย
          </button>
        )}

        {revealed && (
          <div className="rise-in space-y-2.5 rounded-[var(--r-md)] bg-surface-2 p-3.5">
            {gotItWrong && (
              <p className="text-[14px] font-semibold text-danger">ยังไม่ใช่ ลองดูวิธีคิดกัน</p>
            )}
            <p className="text-[16px] leading-[1.65]">
              <span className="font-bold text-success">เฉลย: </span>
              <MathText text={cur.answer} />
            </p>
            {cur.q.explanation && (
              <p className="text-[14px] leading-[1.65] text-ink-2">
                <MathText text={cur.q.explanation} />
              </p>
            )}
            <button type="button" onClick={next} className="btn btn-primary mt-1 w-full">
              {idx + 1 >= served.length ? "ให้คะแนนตัวเอง" : "ข้อถัดไป"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
