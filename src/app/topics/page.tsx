"use client";
// หน้า "คลัง" — every topic with its scheduling state, search, the 30-day load
// forecast, and the calendar / backup panels.
import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { db } from "@/lib/db";
import { deleteTopic, saveQuestions, setArchived } from "@/lib/repo";
import { todayISO, diffDays, formatThai } from "@/lib/scheduler/dates";
import { EXAM_LABELS } from "@/lib/scheduler/config";
import BridgeQuiz from "@/components/BridgeQuiz";
import BackupPanel from "@/components/BackupPanel";
import CalendarExport from "@/components/CalendarExport";
import LoadForecastChart from "@/components/LoadForecastChart";
import { ListPageSkeleton } from "@/components/Skeleton";
import type { ExamTrack, Topic } from "@/lib/scheduler/types";

const TRACK: Record<ExamTrack, string> = {
  TGAT_TPAT: "bg-tgat-soft text-tgat",
  ALEVEL: "bg-alevel-soft text-alevel-text",
};

function dueLabel(t: Topic, today: string): { text: string; cls: string } {
  const d = diffDays(today, t.dueDate);
  if (d < 0) return { text: `ค้าง ${-d} วัน`, cls: "text-danger font-bold" };
  if (d === 0) return { text: "วันนี้", cls: "text-accent-dark font-bold" };
  return { text: formatThai(t.dueDate), cls: "text-ink-3" };
}

function matchesSearch(t: Topic, q: string): boolean {
  if (!q) return true;
  return (
    t.title.toLowerCase().includes(q) ||
    t.subject.toLowerCase().includes(q) ||
    t.notes.toLowerCase().includes(q)
  );
}

/** Disclosure whose body animates open via grid-template-rows (no layout thrash). */
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-line pt-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="press flex min-h-12 w-full items-center justify-between text-[16px] font-bold text-ink"
      >
        {title}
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
          className="rotate-indicator text-muted"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div className="disclosure" data-open={open}>
        <div>
          <div className="pb-2 pt-1">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function TopicsPage() {
  const today = todayISO();
  const [expanded, setExpanded] = useState<number | null>(null);
  const [quizFor, setQuizFor] = useState<Topic | null>(null);
  const [search, setSearch] = useState("");
  const topics = useLiveQuery(() => db.topics.toArray(), []);
  // question count per topic, so the library shows which topics have a quiz
  const quizCounts = useLiveQuery(async () => {
    const all = await db.questions.toArray();
    const m = new Map<number, number>();
    for (const q of all) m.set(q.topicId, (m.get(q.topicId) ?? 0) + 1);
    return m;
  }, []);

  if (!topics)
    return <ListPageSkeleton rows={4} />;

  // Full-screen bridge flow for one topic
  if (quizFor) {
    const existing = quizCounts?.get(quizFor.id!) ?? 0;
    return (
      <div className="page-in space-y-6">
        <h1 className="t-h2">เพิ่มควิซให้หัวข้อนี้</h1>
        <div className="card p-4">
          <p className="t-h3">{quizFor.title}</p>
          <p className="mt-1 text-[12px] text-ink-3">
            {quizFor.subject}
            {existing > 0 && ` · มีควิซอยู่แล้ว ${existing} ข้อ (ชุดใหม่จะแทนที่ของเดิม)`}
          </p>
        </div>
        {quizFor.notes.trim().length < 40 ? (
          <div className="rounded-[var(--r-md)] border border-warn-line bg-warn-soft px-3 py-2.5 text-[14px] leading-relaxed text-warn">
            หัวข้อนี้ยังไม่มีโน้ต (หรือสั้นเกินไป) — ต้องมีเนื้อหาก่อนถึงจะออกข้อสอบได้
            กลับไปเพิ่มโน้ตในหัวข้อนี้ก่อน
          </div>
        ) : (
          <BridgeQuiz
            meta={{
              subject: quizFor.subject,
              examTrack: quizFor.examTrack,
              subjectType: quizFor.subjectType,
              title: quizFor.title,
            }}
            notes={quizFor.notes}
            confirmLabel="บันทึกควิซ"
            onCancel={() => setQuizFor(null)}
            onConfirm={async (qs) => {
              await saveQuestions(quizFor.id!, qs, "replace");
              setQuizFor(null);
            }}
          />
        )}
        <button
          type="button"
          onClick={() => setQuizFor(null)}
          className="btn-text w-full"
        >
          ← กลับไปคลัง
        </button>
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const active = topics
    .filter((t) => !t.archived)
    .filter((t) => matchesSearch(t, q))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const archived = topics.filter((t) => t.archived).filter((t) => matchesSearch(t, q));

  return (
    <div className="page-in space-y-6">
      <header className="flex items-baseline justify-between">
        <h1 className="t-h2">คลังหัวข้อ</h1>
        <span className="tnum text-[14px] text-ink-3">{active.length} หัวข้อ</span>
      </header>

      {topics.length > 0 && (
        <div className="relative">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อหัวข้อ วิชา หรือเนื้อหาโน้ต"
            className="min-h-12 w-full rounded-[var(--r-md)] border border-line-strong bg-surface py-3 pl-10 pr-3.5 text-[16px] text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none"
          />
        </div>
      )}

      {topics.length === 0 && (
        <p className="card px-6 py-12 text-center text-[14px] text-ink-2">
          ยังไม่มีหัวข้อ — เริ่มที่แท็บ &quot;เพิ่มหัวข้อ&quot;
        </p>
      )}

      {topics.length > 0 && q && active.length === 0 && archived.length === 0 && (
        <p className="py-12 text-center text-[14px] text-ink-3">
          ไม่พบหัวข้อที่ตรงกับ &quot;{search.trim()}&quot;
        </p>
      )}

      <ul className="space-y-3">
        {active.map((t) => {
          const due = dueLabel(t, today);
          const open = expanded === t.id;
          const quizCount = quizCounts?.get(t.id!) ?? 0;
          return (
            <li
              key={t.id}
              className="card overflow-hidden px-4 py-3.5"
            >
              <button
                type="button"
                className="press min-h-11 w-full text-left"
                onClick={() => setExpanded(open ? null : t.id!)}
                aria-expanded={open}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex-1 text-[16px] font-bold leading-[1.35]">
                    {t.title}
                  </span>
                  <span className={`shrink-0 text-[12px] ${due.cls}`}>{due.text}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px]">
                  <span className={`chip ${TRACK[t.examTrack]}`}>
                    {EXAM_LABELS[t.examTrack]}
                  </span>
                  <span className="chip chip-neutral">
                    {t.subject}
                  </span>
                  {quizCount > 0 && (
                    <span className="chip chip-neutral">
                      ควิซ {quizCount} ข้อ
                    </span>
                  )}
                  <span className="tnum text-ink-3">
                    ทุก {t.intervalDays} วัน · ease {t.ease.toFixed(2)}
                    {t.lapseCount > 0 && ` · ลืม ${t.lapseCount}`}
                  </span>
                </div>
              </button>

              <div className="disclosure" data-open={open}>
                <div>
                  <div className="mt-3 space-y-3 border-t border-line pt-3">
                    {t.notes && (
                      <p className="whitespace-pre-wrap text-[14px] leading-[1.65] text-ink-2">
                        {t.notes}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuizFor(t)}
                        className="press inline-flex min-h-11 items-center rounded-[var(--r-md)] bg-accent-soft px-4 text-[14px] font-bold text-accent-dark"
                      >
                        {quizCount > 0 ? "สร้างควิซใหม่" : "เพิ่มควิซ"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setArchived(t.id!, true)}
                        className="press inline-flex min-h-11 items-center rounded-[var(--r-md)] bg-surface-2 px-4 text-[14px] font-bold text-ink-2"
                      >
                        เก็บเข้ากรุ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`ลบ "${t.title}" ถาวร?`)) void deleteTopic(t.id!);
                        }}
                        className="press inline-flex min-h-11 items-center rounded-[var(--r-md)] bg-danger-soft px-4 text-[14px] font-bold text-danger"
                      >
                        ลบ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {archived.length > 0 && (
        <Section title={`ในกรุ (${archived.length})`}>
          <ul className="space-y-1.5">
            {archived.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-2 rounded-[var(--r-md)] bg-surface-2 px-3.5 py-2.5"
              >
                <span className="text-[14px] text-ink-2">{t.title}</span>
                <button
                  type="button"
                  onClick={() => setArchived(t.id!, false)}
                  className="btn btn-secondary btn-sm shrink-0"
                >
                  เอากลับมา
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="พยากรณ์โหลด 30 วัน">
        <div className="rounded-[var(--r-md)] border border-line bg-surface p-3">
          <LoadForecastChart />
        </div>
      </Section>

      <Section title="เพิ่มลงปฏิทิน">
        <CalendarExport />
      </Section>

      <Section title="สำรอง / ย้ายข้อมูล">
        <BackupPanel />
      </Section>
    </div>
  );
}
