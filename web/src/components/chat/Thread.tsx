"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { Lightbox, type LightboxFigure } from "@/components/Lightbox";
import { morphFigure } from "@/lib/morph";
import { Answer, type OpenFigures } from "./Answer";
import type { Message } from "./types";

const isFresh = (id: string) => /^(user|usr|asst|ast)-/.test(id);

/**
 * The scrolling conversation. Follows new text only while the reader is at the
 * bottom, so scrolling up to re-read is never fought.
 */
export function Thread({
  messages,
  loading,
  split,
  empty,
  onAsk,
}: {
  messages: Message[];
  loading: boolean;
  split?: boolean;
  empty: ReactNode;
  onAsk: (question: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const [away, setAway] = useState(false);
  const [viewer, setViewer] = useState<{ figures: LightboxFigure[]; index: number } | null>(null);
  const origin = useRef<HTMLElement | null>(null);
  const lastQuestion = messages.findLast((m) => m.role === "user")?.id;

  // A new question, or a newly opened chat, always starts pinned to the end.
  useEffect(() => {
    pinned.current = true;
  }, [lastQuestion]);

  useEffect(() => {
    const el = scroller.current;
    if (el && pinned.current && messages.length) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const onScroll = () => {
    const el = scroller.current!;
    const gap = el.scrollHeight - el.scrollTop - el.clientHeight;
    pinned.current = gap < 80;
    setAway(gap > 400);
  };

  const openFigures = useCallback<OpenFigures>((figures, index, from) => {
    origin.current = from;
    morphFigure(() => setViewer({ figures, index }), { from });
  }, []);

  const closeFigures = useCallback(() => {
    morphFigure(() => setViewer(null), { to: origin.current });
  }, []);

  // Keep the latest handler without re-rendering every finished answer.
  const askRef = useRef(onAsk);
  useEffect(() => {
    askRef.current = onAsk;
  });
  const ask = useCallback((q: string) => askRef.current(q), []);

  return (
    <div className="relative flex-1 min-h-0">
      <div ref={scroller} onScroll={onScroll} className="h-full overflow-y-auto overscroll-contain px-5 sm:px-8">
        <div className="@container mx-auto w-full max-w-[1040px] min-h-full flex flex-col pt-4 pb-10">
          {loading ? (
            <div role="status" aria-label="Loading conversation" className="space-y-4 pt-6">
              <div className="skeleton h-12 w-64 ml-auto !rounded-3xl" />
              {[92, 100, 84, 96, 60].map((w, i) => (
                <div key={i} className="skeleton h-4 max-w-[640px]" style={{ width: `${w * 0.65}%` }} />
              ))}
            </div>
          ) : messages.length === 0 ? (
            empty
          ) : (
            <div className="space-y-9">
              {messages.map((msg, i) =>
                msg.role === "user" ? (
                  <div key={msg.id} className={`flex justify-end ${i ? "pt-5" : ""} ${isFresh(msg.id) ? "rise" : ""}`}>
                    <p className="max-w-[min(85%,560px)] whitespace-pre-wrap rounded-[26px] rounded-br-lg bg-primary-wash text-on-primary-wash px-5 py-3.5 text-[16.5px] leading-relaxed [overflow-wrap:anywhere]">
                      {msg.content}
                    </p>
                  </div>
                ) : (
                  <Answer
                    key={msg.id}
                    msg={msg}
                    question={msg.userQuestion ?? messages[i - 1]?.content}
                    split={split}
                    fresh={isFresh(msg.id)}
                    onAsk={ask}
                    onOpenFigures={openFigures}
                  />
                )
              )}
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        aria-label="Jump to latest"
        data-show={away && messages.length > 0}
        onClick={() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" })}
        className="toast btn btn-icon btn-soft !absolute bottom-3 left-1/2 -ml-[22px] shadow-2"
      >
        <ArrowDown size={20} />
      </button>

      <Lightbox figures={viewer?.figures} initialIndex={viewer?.index} onClose={closeFigures} alt="Textbook figure enlarged" />
    </div>
  );
}
