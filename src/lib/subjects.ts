// The TCAS subject list, grouped by the exam that owns each subject.
// Kept out of the scheduler because nothing here affects scheduling — it only
// decides what the subject picker offers and which track a subject implies.
import type { ExamTrack } from "./scheduler/types";

export interface SubjectGroup {
  track: ExamTrack;
  label: string;
  subjects: string[];
}

export const SUBJECT_GROUPS: SubjectGroup[] = [
  {
    track: "TGAT_TPAT",
    label: "TGAT / TPAT",
    subjects: [
      "TGAT1 การสื่อสารภาษาอังกฤษ",
      "TGAT2 การคิดอย่างมีเหตุผล",
      "TGAT3 สมรรถนะการทำงาน",
      "TPAT1 วิชาเฉพาะ กสพท",
      "TPAT2 ศิลปกรรมศาสตร์",
      "TPAT3 วิทยาศาสตร์ เทคโนโลยี วิศวกรรมศาสตร์",
      "TPAT4 สถาปัตยกรรมศาสตร์",
      "TPAT5 ครุศาสตร์ ศึกษาศาสตร์",
    ],
  },
  {
    track: "ALEVEL",
    label: "A-Level",
    subjects: [
      "คณิตศาสตร์ประยุกต์ 1",
      "คณิตศาสตร์ประยุกต์ 2",
      "วิทยาศาสตร์ประยุกต์",
      "ฟิสิกส์",
      "เคมี",
      "ชีววิทยา",
      "สังคมศึกษา",
      "ภาษาไทย",
      "ภาษาอังกฤษ",
      "ภาษาจีน",
      "ภาษาญี่ปุ่น",
      "ภาษาเกาหลี",
      "ภาษาฝรั่งเศส",
      "ภาษาเยอรมัน",
      "ภาษาสเปน",
      "ภาษาบาลี",
    ],
  },
];

/** Sentinel value for the "type it yourself" escape hatch. */
export const OTHER_SUBJECT = "__other__";

export const KNOWN_SUBJECTS = new Set(
  SUBJECT_GROUPS.flatMap((g) => g.subjects),
);

/** Which exam a listed subject belongs to; null for a custom one. */
export function trackForSubject(subject: string): ExamTrack | null {
  return SUBJECT_GROUPS.find((g) => g.subjects.includes(subject))?.track ?? null;
}
