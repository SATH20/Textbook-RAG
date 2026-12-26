"use client";

import { useState } from "react";
import { Plus, UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/controls";
import { SubjectShape } from "@/components/ui/Subject";
import { getSubjectTheme } from "@/lib/subjectTheme";
import type { TeacherGroup } from "./types";

const count = (n: number) => `${n} student${n === 1 ? "" : "s"}`;

export function GroupsView({
  groups,
  students,
  loading,
  onAdd,
  onRemove,
  onCreateStudent,
}: {
  groups: TeacherGroup[];
  students: Array<{ id: string; name: string }>;
  loading: boolean;
  onAdd: (groupId: string, studentId: string) => Promise<void>;
  onRemove: (groupId: string, studentId: string) => Promise<void>;
  onCreateStudent: () => void;
}) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const group = groups.find((g) => g.id === chosenId) || groups[0];
  const outside = group ? students.filter((s) => !group.members.some((m) => m.id === s.id)) : [];

  const run = async (studentId: string, action: typeof onAdd) => {
    setPending(studentId);
    try {
      await action(group.id, studentId);
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-12 pt-6 sm:px-8 sm:pt-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.75rem,1.3rem+1.4vw,2.4rem)] font-semibold leading-tight tracking-[-0.025em]">Students and groups</h1>
          <p className="mt-1.5 text-[16px] text-ink-2">A group decides which textbooks its students can ask about.</p>
        </div>
        <button type="button" onClick={onCreateStudent} className="btn btn-filled">
          <UserPlus size={20} />
          Create student account
        </button>
      </div>

      {!group ? (
        loading ? (
          <div role="status" aria-label="Loading groups" className="grid gap-3 lg:grid-cols-[340px_1fr]">
            <div className="skeleton h-[380px] !rounded-[30px]" />
            <div className="skeleton h-[380px] !rounded-[30px]" />
          </div>
        ) : (
          <p className="text-[16px] text-ink-3">No groups have been set up yet.</p>
        )
      ) : (
        <div className="grid items-start gap-3 lg:grid-cols-[340px_minmax(0,1fr)]">
          <ul className="no-bar -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0" aria-label="Groups">
            {groups.map((g) => {
              const on = g.id === group.id;
              const t = getSubjectTheme(g.subjectName);
              return (
                <li key={g.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setChosenId(g.id)}
                    className={`press flex w-full items-center gap-4 p-3 pr-6 text-left ${on ? "rounded-[18px]" : "rounded-[28px] hover:bg-low"}`}
                    style={on ? { background: t.wash, color: t.ink } : undefined}
                  >
                    <SubjectShape subject={g.subjectName} size={52} tone={on ? "solid" : "wash"} />
                    <span className="min-w-0">
                      <span className="block truncate text-[17px] font-semibold">{g.name}</span>
                      <span className={`block text-[14px] ${on ? "" : "text-ink-3"}`}>{count(g.memberCount)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <section key={group.id} className="fade rounded-[30px] bg-low p-5 sm:p-7" aria-label={group.name}>
            <h2 className="text-[24px] font-semibold tracking-[-0.018em]">{group.name}</h2>
            <p className="mt-1 text-[15.5px] text-ink-2">Can ask about the {group.subjectName} textbooks.</p>

            <h3 className="mb-1 mt-7 text-[17px] font-semibold">In this group</h3>
            {group.members.length === 0 ? (
              <p className="py-3 text-[15.5px] text-ink-3">Nobody yet. Add a student from the list below.</p>
            ) : (
              <ul>
                {group.members.map((m) => (
                  <li key={m.id} className="rise flex items-center gap-3.5 border-b border-line py-2.5 last:border-b-0">
                    <Avatar name={m.name} size={38} />
                    <span className="min-w-0 flex-1 truncate text-[16px] font-medium">{m.name}</span>
                    <button
                      type="button"
                      disabled={pending === m.id}
                      onClick={() => run(m.id, onRemove)}
                      className="btn btn-sm btn-text"
                      aria-label={`Remove ${m.name} from ${group.name}`}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {outside.length > 0 && (
              <>
                <h3 className="mb-3 mt-8 text-[17px] font-semibold">Add to this group</h3>
                <ul className="flex flex-wrap gap-2">
                  {outside.map((s) => (
                    <li key={s.id} className="rise">
                      <button
                        type="button"
                        disabled={pending === s.id}
                        onClick={() => run(s.id, onAdd)}
                        className="btn btn-soft !pl-3"
                        aria-label={`Add ${s.name} to ${group.name}`}
                      >
                        <Plus size={18} />
                        {s.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
