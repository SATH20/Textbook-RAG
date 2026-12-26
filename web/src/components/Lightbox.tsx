"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LightboxFigure {
  id?: string;
  url: string;
  thumbUrl?: string;
  bookTitle?: string;
  chapterNumber?: number | string;
  chapterTitle?: string;
  pageNumber?: number | string;
  caption?: string;
}

export interface LightboxProps {
  figures?: LightboxFigure[] | null;
  initialIndex?: number;
  onClose: () => void;
  alt?: string;
}

export function Lightbox({ figures, initialIndex = 0, onClose, alt = "Textbook figure enlarged" }: LightboxProps) {
  if (!figures?.length) return null;
  return <Viewer figures={figures} initialIndex={initialIndex} onClose={onClose} alt={alt} />;
}

function Viewer({ figures, initialIndex, onClose, alt }: { figures: LightboxFigure[]; initialIndex: number; onClose: () => void; alt: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const many = figures.length > 1;
  const current = figures[index] || figures[0];
  const loaded = loadedUrl === current.url;
  const thumb = current.thumbUrl || current.url.replace(/\.png$/, "_thumb.webp");

  const step = useCallback((by: number) => setIndex((i) => (i + by + figures.length) % figures.length), [figures.length]);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) {
      opener.current = document.activeElement as HTMLElement | null;
      el.showModal();
      el.focus();
    }
    // The dialog leaves the page when it closes, so hand focus back by hand.
    return () => opener.current?.focus({ preventScroll: true });
  }, []);

  const caption =
    [
      current.bookTitle,
      current.chapterNumber !== undefined && current.chapterNumber !== null && current.chapterNumber !== "" ? `Ch ${current.chapterNumber}` : null,
      current.pageNumber ? `p. ${current.pageNumber}` : null,
    ]
      .filter(Boolean)
      .join(" · ") ||
    current.caption ||
    "Textbook figure";

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={caption}
      className="viewer"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.close !== undefined) onClose();
      }}
    >
      <div data-close className="h-full grid place-content-center justify-items-center gap-4 p-3 sm:p-6">
        <div
          className="relative grid place-items-center overflow-hidden rounded-[28px] bg-white shadow-3"
          style={{ width: "min(94vw, 1100px)", height: "min(80dvh, 800px)", viewTransitionName: "figure" }}
        >
          {!loaded && thumb !== current.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-contain p-5 opacity-60 blur-sm" onError={(e) => (e.currentTarget.hidden = true)} />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={current.url}
            src={current.url}
            alt={current.caption || alt}
            onLoad={() => setLoadedUrl(current.url)}
            className="absolute inset-0 h-full w-full object-contain p-5 transition-opacity duration-200"
            style={{ opacity: loaded ? 1 : 0 }}
          />
        </div>

        <div className="flex max-w-[94vw] items-center gap-1 rounded-[28px] bg-paper p-1.5 pl-5 shadow-2">
          <p className="min-w-0 truncate pr-2 text-[15px] font-medium">{caption}</p>
          {many && (
            <>
              <button type="button" className="btn btn-icon btn-text" onClick={() => step(-1)} aria-label="Previous figure">
                <ChevronLeft size={22} />
              </button>
              <span className="shrink-0 text-[14px] text-ink-3 tabular-nums" aria-live="polite">
                {index + 1} of {figures.length}
              </span>
              <button type="button" className="btn btn-icon btn-text" onClick={() => step(1)} aria-label="Next figure">
                <ChevronRight size={22} />
              </button>
            </>
          )}
          <button type="button" className="btn btn-icon btn-soft" onClick={onClose} aria-label="Close" autoFocus>
            <X size={20} />
          </button>
        </div>
      </div>
    </dialog>
  );
}
