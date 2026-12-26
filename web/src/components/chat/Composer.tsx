"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { MorphLoader } from "@/components/ui/Subject";

/** Owns its own draft, so typing never re-renders the conversation above it. */
export function Composer({
  onSend,
  busy,
  placeholder,
  sendLabel,
  options,
  note,
}: {
  onSend: (text: string) => void;
  busy: boolean;
  placeholder: string;
  sendLabel: string;
  options?: ReactNode;
  note?: string;
}) {
  const [draft, setDraft] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const ready = !!draft.trim() && !busy;

  const fit = () => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  const send = () => {
    if (!ready) return;
    onSend(draft.trim());
    setDraft("");
    requestAnimationFrame(fit);
  };

  return (
    <div className="shrink-0 px-3 sm:px-8 pb-[max(12px,env(safe-area-inset-bottom))]">
      <form
        className="mx-auto max-w-[800px] rounded-[30px] bg-low p-2 transition-[background-color,box-shadow] duration-200 focus-within:bg-paper focus-within:shadow-2 focus-within:ring-[1.5px] focus-within:ring-primary"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={area}
            rows={1}
            value={draft}
            aria-label={placeholder}
            placeholder={placeholder}
            onChange={(e) => {
              setDraft(e.target.value);
              fit();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            className="flex-1 min-w-0 resize-none bg-transparent px-4 py-2.5 text-[16.5px] leading-6 placeholder:text-ink-3 placeholder-shown:overflow-hidden placeholder-shown:text-ellipsis placeholder-shown:whitespace-nowrap focus:outline-none"
          />
          <button type="submit" disabled={!ready} aria-label={busy ? "Answering" : sendLabel} className={`btn btn-icon ${ready ? "btn-filled" : "btn-soft"} ${busy ? "!opacity-100" : ""}`}>
            {busy ? <MorphLoader size={22} /> : <ArrowUp size={22} strokeWidth={2.4} />}
          </button>
        </div>
        {options && <div className="mt-1 px-1">{options}</div>}
      </form>
      {note && <p className="mt-2 text-center text-[13px] text-ink-3">{note}</p>}
    </div>
  );
}
