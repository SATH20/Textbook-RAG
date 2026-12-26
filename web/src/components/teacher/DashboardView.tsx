"use client";

import { useState, type ReactNode } from "react";
import { BookX, Check, ChevronRight } from "lucide-react";
import { Avatar, Segmented, SubjectFilter } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/Dialog";
import { SubjectShape, SubjectTag } from "@/components/ui/Subject";
import { getSubjectTheme } from "@/lib/subjectTheme";
import { ago } from "@/lib/time";
import { ANSWERED, DailyChart, OUTSIDE } from "./DailyChart";
import type { DashboardData, MostAskedChapter, StudentStat } from "./types";

const plural = (n: number, word: string) => `${n.toLocaleString("en-IN")} ${word}${n === 1 ? "" : "s"}`;

/** A bar that is revealed rather than resized, so its rounded end never distorts. */
function Meter({ share, color }: { share: number; color: string }) {
  return (
    <span className="block h-2.5 w-full rounded-full bg-mid" aria-hidden="true">
      <span
        className="block h-full rounded-full transition-[clip-path] duration-500 [transition-timing-function:var(--ease-out)]"
        style={{ background: color, clipPath: `inset(0 ${100 - Math.max(0, Math.min(100, share))}% 0 0 round 99px)` }}
      />
    </span>
  );
}

function QuestionLog({
  items,
}: {
  items: Array<{ key: string; query: string; answered: boolean; detail: ReactNode; when: string }>;
}) {
  return (
    <ul>
      {items.map((q) => (
        <li key={q.key} className="flex gap-3 border-t border-line py-3.5 first:border-t-0">
          <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${q.answered ? "bg-ok-wash text-ok" : "bg-warn-wash text-warn"}`}>
            {q.answered ? <Check size={14} strokeWidth={2.6} /> : <BookX size={14} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15.5px] leading-snug [overflow-wrap:anywhere]">{q.query}</p>
            <p className="mt-1 text-[13.5px] text-ink-3">
              {q.answered ? "Answered" : "Outside the textbooks"}, {q.detail}, {ago(q.when)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="max-w-[44ch] py-6 text-[15.5px] leading-relaxed text-ink-3">{children}</p>;
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading class activity" className="grid gap-3 lg:grid-cols-12">
      <div className="skeleton h-[440px] !rounded-[30px] lg:col-span-8" />
      <div className="skeleton h-[440px] !rounded-[30px] lg:col-span-4" />
      <div className="skeleton h-[320px] !rounded-[30px] lg:col-span-6" />
      <div className="skeleton h-[320px] !rounded-[30px] lg:col-span-6" />
    </div>
  );
}

export function DashboardView({
  data,
  loading,
  failed,
  onRetry,
  subjectId,
  days,
  onSubject,
  onDays,
}: {
  data: DashboardData | null;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  subjectId: string | null;
  days: number;
  onSubject: (id: string | null) => void;
  onDays: (days: number) => void;
}) {
  const [chapter, setChapter] = useState<MostAskedChapter | null>(null);
  const [student, setStudent] = useState<StudentStat | null>(null);
  const [open, setOpen] = useState<"chapter" | "student" | null>(null);

  const stats = data?.statCards;
  const selected = data?.allSubjects.find((s) => s.id === subjectId);
  const subjects = (data?.questionsPerSubject || [])
    .filter((s) => !selected || s.subject.toLowerCase() === selected.name.toLowerCase())
    .sort((a, b) => b.count - a.count);
  const topSubject = Math.max(1, ...subjects.map((s) => s.count));
  const topStudent = Math.max(1, ...(data?.students || []).map((s) => s.questionCount));

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-12 pt-6 sm:px-8 sm:pt-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <h1 className="text-[clamp(1.75rem,1.3rem+1.4vw,2.4rem)] font-semibold leading-tight tracking-[-0.025em]">
          What your students asked
        </h1>
        <Segmented
          label="Time range"
          value={days}
          onChange={onDays}
          options={[
            { value: 7, label: "7 days" },
            { value: 14, label: "14 days" },
            { value: 30, label: "30 days" },
          ]}
        />
        {data && <SubjectFilter subjects={data.allSubjects} value={subjectId} onChange={onSubject} className="w-full" />}
      </div>

      {failed && (
        <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-bad-wash p-5 text-bad">
          <p className="text-[15.5px]">Class activity could not be loaded.</p>
          <button type="button" className="btn btn-sm btn-danger" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {!data || !stats ? (
        !failed && <DashboardSkeleton />
      ) : (
        <div aria-busy={loading} className="transition-opacity duration-200" style={{ opacity: loading ? 0.55 : 1 }}>
          <div className="grid gap-3 lg:grid-cols-12">
            <section className="rounded-[30px] bg-low p-5 sm:p-7 lg:col-span-8">
              <p className="text-[clamp(1.5rem,1.1rem+1.5vw,2.1rem)] font-semibold leading-[1.18] tracking-[-0.022em] tabular-nums [font-variation-settings:'ROND'_100]">
                {plural(stats.totalQuestions, "question")} in {days} days.{" "}
                <span className="text-ink-3">{stats.answeredPercent}% answered from the textbooks.</span>
              </p>

              {stats.totalQuestions > 0 && (
                <>
                  <div className="mt-5 flex h-3.5 gap-[3px]" aria-hidden="true">
                    <span className="rounded-full transition-[flex-grow] duration-500" style={{ background: ANSWERED, flexGrow: stats.answeredCount, flexBasis: 0 }} />
                    <span className="rounded-full transition-[flex-grow] duration-500" style={{ background: OUTSIDE, flexGrow: stats.notCoveredCount, flexBasis: 0 }} />
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[15px] tabular-nums">
                    {[
                      [ANSWERED, stats.answeredCount, "answered"],
                      [OUTSIDE, stats.notCoveredCount, "outside the textbooks"],
                    ].map(([color, n, text]) => (
                      <li key={text} className="flex items-center gap-2">
                        <span className="size-3 rounded-[4px]" style={{ background: color as string }} />
                        <span>
                          <strong className="font-semibold">{n}</strong> {text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-7">
                <DailyChart data={data.questionsPerDay} />
              </div>
            </section>

            <section className="flex flex-col rounded-[30px] bg-low p-5 sm:p-7 lg:col-span-4">
              <h2 className="text-[19px] font-semibold tracking-[-0.01em]">By subject</h2>
              <ul className="-mx-2 mt-3 flex flex-1 flex-col justify-around gap-1">
                {subjects.map((s) => {
                  const t = getSubjectTheme(s.subject);
                  const id = data.allSubjects.find((x) => x.name.toLowerCase() === s.subject.toLowerCase())?.id;
                  return (
                    <li key={s.subject}>
                      <button
                        type="button"
                        onClick={() => id && onSubject(subjectId === id ? null : id)}
                        className="press flex w-full items-center gap-3.5 rounded-2xl p-2 text-left hover:bg-mid"
                      >
                        <SubjectShape subject={s.subject} size={42} />
                        <span className="min-w-0 flex-1">
                          <span className="mb-1.5 flex justify-between text-[15.5px]">
                            <span className="font-medium">{s.subject}</span>
                            <span className="font-semibold tabular-nums">{s.count}</span>
                          </span>
                          <Meter share={(s.count / topSubject) * 100} color={t.color} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {selected && (
                <button type="button" className="btn btn-soft mt-4 self-start" onClick={() => onSubject(null)}>
                  Show all subjects
                </button>
              )}
            </section>
          </div>

          <div className="mt-11 grid gap-x-12 gap-y-11 lg:grid-cols-2">
            <section>
              <h2 className="text-[21px] font-semibold tracking-[-0.015em]">Most asked chapters</h2>
              {data.mostAskedChapters.length === 0 ? (
                <Empty>No chapter came up in this period. Try a longer time range.</Empty>
              ) : (
                <ol className="-mx-3 mt-3">
                  {data.mostAskedChapters.map((ch, i) => (
                    <li key={ch.chapterId || i}>
                      <button
                        type="button"
                        onClick={() => {
                          setChapter(ch);
                          setOpen("chapter");
                        }}
                        className="press flex w-full items-center gap-3.5 rounded-2xl px-3 py-2.5 text-left hover:bg-low"
                      >
                        <SubjectShape subject={ch.subjectName} size={38} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[16px] font-medium">{ch.chapterTitle}</span>
                          <span className="block truncate text-[13.5px] text-ink-3">
                            {ch.bookTitle}, Ch {ch.chapterNumber}
                          </span>
                        </span>
                        <span className="hidden w-24 sm:block">
                          <Meter share={ch.percentage} color={getSubjectTheme(ch.subjectName).color} />
                        </span>
                        <span className="w-8 text-right text-[16px] font-semibold tabular-nums">{ch.count}</span>
                        <ChevronRight size={18} className="shrink-0 text-ink-3" />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section>
              <h2 className="text-[21px] font-semibold tracking-[-0.015em]">Asked, but not in the textbooks</h2>
              {data.notCoveredQuestions.length === 0 ? (
                <Empty>Every question in this period was covered by the textbooks.</Empty>
              ) : (
                <ul className="mt-3 max-h-[420px] overflow-y-auto">
                  {data.notCoveredQuestions.map((q) => (
                    <li key={q.query} className="flex items-baseline justify-between gap-5 border-b border-line py-3.5 last:border-b-0">
                      <span className="min-w-0 text-[16px] leading-snug [overflow-wrap:anywhere]">{q.query}</span>
                      <span className="shrink-0 text-[14px] text-ink-3 tabular-nums">
                        {q.count > 1 ? `${q.count} times` : "Once"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="mt-12">
            <h2 className="text-[21px] font-semibold tracking-[-0.015em]">Students</h2>
            {data.students.length === 0 ? (
              <Empty>No students yet. Add their accounts under Students, and their questions will show up here.</Empty>
            ) : (
              <table className="mt-3 w-full text-left">
                <thead className="text-[14px] text-ink-3">
                  <tr>
                    <th className="pb-2 font-medium">Name</th>
                    <th className="hidden pb-2 font-medium md:table-cell">Groups</th>
                    <th className="pb-2 pl-3 font-medium">Questions</th>
                    <th className="hidden pb-2 pl-6 text-right font-medium sm:table-cell">Last active</th>
                  </tr>
                </thead>
                <tbody>
                  {data.students.map((st) => (
                    <tr key={st.id} className="group relative border-t border-line transition-colors duration-150 hover:bg-low">
                      <td className="py-3 pr-3">
                        <button
                          type="button"
                          onClick={() => {
                            setStudent(st);
                            setOpen("student");
                          }}
                          className="flex items-center gap-3 text-left text-[16px] font-medium after:absolute after:inset-0"
                        >
                          <Avatar name={st.name} />
                          <span className="[overflow-wrap:anywhere]">{st.name}</span>
                        </button>
                      </td>
                      <td className="hidden py-3 md:table-cell">
                        <span className="flex flex-wrap gap-1.5">
                          {st.groups.length ? st.groups.map((g) => <SubjectTag key={g} subject={g} />) : <span className="text-[14px] text-ink-3">No groups</span>}
                        </span>
                      </td>
                      <td className="py-3 pl-3">
                        <span className="flex items-center gap-3">
                          <span className="w-8 text-right text-[16px] font-semibold tabular-nums">{st.questionCount}</span>
                          <span className="hidden w-28 lg:block">
                            <Meter share={(st.questionCount / topStudent) * 100} color="var(--primary)" />
                          </span>
                        </span>
                      </td>
                      <td className="hidden whitespace-nowrap py-3 pl-6 text-right text-[15px] text-ink-2 sm:table-cell">{ago(st.lastActive)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      )}

      <Dialog
        side
        open={open === "chapter"}
        onClose={() => setOpen(null)}
        title={chapter?.chapterTitle ?? ""}
        description={chapter ? `${chapter.bookTitle}${chapter.bookPart ? ` ${chapter.bookPart}` : ""}, Ch ${chapter.chapterNumber}. ${plural(chapter.count, "question")} in ${days} days.` : ""}
      >
        {chapter && (
          <QuestionLog
            items={chapter.questions.map((q, i) => ({
              key: `${i}`,
              query: q.query,
              answered: q.answered,
              detail: q.studentName || "Student",
              when: q.createdAt,
            }))}
          />
        )}
      </Dialog>

      <Dialog
        side
        open={open === "student"}
        onClose={() => setOpen(null)}
        title={student?.name ?? ""}
        description={student ? `${plural(student.questionCount, "question")} in ${days} days. Last active: ${ago(student.lastActive)}.` : ""}
      >
        {student && (
          <div className="space-y-7">
            {student.groups.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {student.groups.map((g) => (
                  <SubjectTag key={g} subject={g} />
                ))}
              </div>
            )}
            {student.topChapters.length > 0 && (
              <div>
                <h3 className="text-[17px] font-semibold">Asks most about</h3>
                <p className="mt-1.5 text-[15.5px] leading-relaxed text-ink-2">{student.topChapters.join(", ")}</p>
              </div>
            )}
            <div>
              <h3 className="mb-1 text-[17px] font-semibold">Recent questions</h3>
              {student.recentQuestions.length === 0 ? (
                <Empty>Nothing asked in this period.</Empty>
              ) : (
                <QuestionLog
                  items={student.recentQuestions.map((q) => ({
                    key: q.id,
                    query: q.query,
                    answered: q.answered,
                    detail: q.chapterTitle || "General curriculum",
                    when: q.createdAt,
                  }))}
                />
              )}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
