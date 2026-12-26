"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/Dialog";
import type { Chat } from "./types";

const DAY = 864e5;

function groupByDay(chats: Chat[]) {
  const today = new Date().setHours(0, 0, 0, 0);
  const groups: Array<{ label: string; chats: Chat[] }> = [
    { label: "Today", chats: [] },
    { label: "Yesterday", chats: [] },
    { label: "Earlier", chats: [] },
  ];
  for (const c of chats) {
    const time = c.updated_at ? new Date(c.updated_at).getTime() : today;
    groups[time >= today ? 0 : time >= today - DAY ? 1 : 2].chats.push(c);
  }
  return groups.filter((g) => g.chats.length);
}

export function ChatList({
  chats,
  activeId,
  noun,
  onSelect,
  onRename,
  onDelete,
}: {
  chats: Chat[];
  activeId: string | null;
  noun: "chat" | "discussion";
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);
  const [doomed, setDoomed] = useState<Chat | null>(null);
  const [confirming, setConfirming] = useState(false);

  const save = () => {
    if (!editing) return;
    const title = editing.title.trim();
    if (title && title !== chats.find((c) => c.id === editing.id)?.title) onRename(editing.id, title);
    setEditing(null);
  };

  return (
    <nav aria-label={noun === "chat" ? "Chats" : "Discussions"} className="flex-1 min-h-0 overflow-y-auto px-3 pb-4">
      {chats.length === 0 && (
        <p className="px-3 py-4 text-[14.5px] leading-relaxed text-ink-3">
          Your {noun}s will be kept here, so you can come back to any answer.
        </p>
      )}

      {groupByDay(chats).map((group) => (
        <section key={group.label} className="mb-5">
          <h2 className="px-3 pb-1.5 text-[13.5px] font-medium text-ink-3">{group.label}</h2>
          <ul>
            {group.chats.map((c) => {
              const active = c.id === activeId;
              if (editing?.id === c.id) {
                return (
                  <li key={c.id}>
                    <input
                      autoFocus
                      aria-label={`${noun} title`}
                      value={editing.title}
                      onChange={(e) => setEditing({ id: c.id, title: e.target.value })}
                      onFocus={(e) => e.target.select()}
                      onBlur={save}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") save();
                        if (e.key === "Escape") setEditing(null);
                      }}
                      className="w-full h-11 rounded-2xl bg-paper px-3 text-[15px] outline-2 outline-primary"
                    />
                  </li>
                );
              }
              return (
                <li key={c.id} className="group relative">
                  <button
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => onSelect(c.id)}
                    className={`press w-full h-11 px-3 text-left text-[15px] truncate ${
                      active
                        ? "rounded-2xl bg-primary-wash text-on-primary-wash font-medium pr-20"
                        : "rounded-xl text-ink-2 hover:bg-mid hover:text-ink group-hover:pr-20 group-focus-within:pr-20"
                    }`}
                  >
                    {c.title || `New ${noun}`}
                  </button>
                  <span
                    className={`absolute right-1 top-1 flex transition-opacity duration-150 ${
                      active ? "text-on-primary-wash" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:hidden"
                    }`}
                  >
                    <button
                      type="button"
                      className="btn btn-sm btn-icon btn-text !text-inherit"
                      title="Rename"
                      aria-label={`Rename ${noun}`}
                      onClick={() => setEditing({ id: c.id, title: c.title || "" })}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-icon btn-text !text-inherit"
                      title="Delete"
                      aria-label={`Delete ${noun}`}
                      onClick={() => {
                        setDoomed(c);
                        setConfirming(true);
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <ConfirmDialog
        open={confirming}
        title={`Delete this ${noun}?`}
        description={`“${doomed?.title || `New ${noun}`}” and its answers will be removed for good.`}
        action="Delete"
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          if (doomed) onDelete(doomed.id);
        }}
      />
    </nav>
  );
}
