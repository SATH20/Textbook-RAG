"use client";

import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertCircle, BookOpen, Check, ChevronDown, Copy, Globe, RotateCcw } from "lucide-react";
import type { LightboxFigure } from "@/components/Lightbox";
import { MorphLoader, SubjectShape } from "@/components/ui/Subject";
import { getSubjectTheme, subjectVars } from "@/lib/subjectTheme";
import { samePage, sourceHas, type PageRef } from "./citations";
import { EvidenceContext, Prose, type EvidenceLink } from "./Prose";
import type { Message, Source } from "./types";

export type OpenFigures = (figures: LightboxFigure[], index: number, from: HTMLElement) => void;

const STEPS = ["Searching your NCERT textbooks…", "Reading the relevant pages and diagrams…", "Writing your answer…"];

function Thinking() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = [setTimeout(() => setStep(1), 1200), setTimeout(() => setStep(2), 2600)];
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div role="status" className="flex items-center gap-4 py-2">
      <MorphLoader size={36} />
      <span key={step} className="swap text-[16.5px] text-ink-2">
        {STEPS[step]}
      </span>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      className="btn btn-sm btn-text -ml-3"
      aria-label={copied ? "Answer copied" : "Copy answer"}
      onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}
    >
      <span key={String(copied)} className="swap inline-flex items-center gap-2">
        {copied ? <Check size={16} className="text-ok" /> : <Copy size={16} />}
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}

/** Teacher answers may carry two headed parts. Splits them so each can be shown as what it is. */
export function splitTeacherSections(content: string) {
  const heading = (title: string) =>
    new RegExp(`(?:^|\\n)\\s*(?:#{1,6}\\s*|\\*{1,2}\\s*)?${title}(?:\\*{1,2})?\\s*:?\\s*(?=\\n|$)`, "i");
  const ncert = content.match(heading("NCERT Curriculum Explanation"));
  const web = content.match(heading("Supplementary Context from the Web"));

  if (ncert && web && (web.index ?? 0) > (ncert.index ?? 0)) {
    return {
      book: content.slice(ncert.index! + ncert[0].length, web.index!).trim(),
      web: content.slice(web.index! + web[0].length).trim(),
    };
  }

  const lower = content.toLowerCase();
  const webOnly =
    lower.includes("outside the class 11 ncert curriculum") || lower.includes("outside the ncert curriculum") || !!web;
  const body = content
    .replace(
      /(?:^|\n)\s*(?:#{1,6}\s*|\*{1,2}\s*)?(?:NCERT Curriculum Explanation|Supplementary Context from the Web)(?:\*{1,2})?\s*:?\s*(?=\n|$)/gi,
      ""
    )
    .trim();
  return webOnly ? { book: "", web: body } : { book: body, web: "" };
}

function PartHeading({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-2.5 mb-4 text-[15px] font-semibold text-ink-2">
      {icon}
      {children}
    </h3>
  );
}

function SourceRow({ source, link }: { source: Source; link: EvidenceLink }) {
  const t = getSubjectTheme(source.subject || source.book);
  return (
    <li className="flex gap-3" style={subjectVars(t)}>
      <SubjectShape subject={t.key} size={36} />
      <div className="min-w-0 pt-0.5">
        <p className="text-[15px] leading-snug font-semibold">
          <span className="marker" data-on={sourceHas(source, link.active)}>
            {source.chapterTitle || `Chapter ${source.chapterNumber}`}
          </span>
        </p>
        <p className="mt-0.5 text-[13.5px] text-ink-3">
          {source.book}
          {source.part ? ` ${source.part}` : ""}, Ch {source.chapterNumber}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {source.pages?.map((page) => {
            const ref: PageRef = { chapter: source.chapterNumber, page };
            const props = {
              className: "cite !text-[13px] !leading-[24px] !m-0",
              "data-on": samePage(link.active, ref),
              onPointerEnter: () => link.setActive(ref),
              onPointerLeave: () => link.setActive(null),
            };
            return link.hasScan(ref) ? (
              <button
                key={page}
                type="button"
                {...props}
                onFocus={() => link.setActive(ref)}
                onBlur={() => link.setActive(null)}
                onClick={(e) => link.open(ref, e.currentTarget)}
                aria-label={`Open page ${page}`}
              >
                p. {page}
              </button>
            ) : (
              <span key={page} {...props}>
                p. {page}
              </span>
            );
          })}
        </div>
      </div>
    </li>
  );
}

function Evidence({ msg, link, onOpenFigures }: { msg: Message; link: EvidenceLink; onOpenFigures: OpenFigures }) {
  const [excerpt, setExcerpt] = useState(false);
  const { sources = [], images = [], sections = [] } = msg;

  const openFigure = (index: number, from: HTMLElement) =>
    onOpenFigures(
      images.map((im) => {
        const s = sources.find((x) => x.pages?.includes(im.pageNumber)) || sources[0];
        return {
          id: im.id,
          url: im.url,
          thumbUrl: im.thumbUrl,
          bookTitle: s?.book,
          chapterNumber: s?.chapterNumber,
          chapterTitle: s?.chapterTitle,
          pageNumber: im.pageNumber,
          caption: im.caption,
        };
      }),
      index,
      from
    );

  return (
    <aside aria-label="Where this answer comes from" className="fade space-y-7 @4xl:sticky @4xl:top-2">
      {sources.length > 0 && (
        <section>
          <h3 className="mb-3.5 text-[15px] font-semibold text-ink-2">Sources</h3>
          <ul className="grid gap-5 @lg:grid-cols-2 @4xl:grid-cols-1">
            {sources.map((s, i) => (
              <SourceRow key={i} source={s} link={link} />
            ))}
          </ul>
        </section>
      )}

      {images.length > 0 && (
        <section>
          <h3 className="mb-3.5 text-[15px] font-semibold text-ink-2">Figures from your textbook</h3>
          <div className="grid grid-cols-2 @lg:grid-cols-4 @4xl:grid-cols-2 gap-x-3 gap-y-4">
            {images.map((img, i) => (
              <button
                key={img.id}
                type="button"
                className="figure-btn press text-left rounded-2xl"
                aria-label={`Enlarge figure on page ${img.pageNumber}`}
                onClick={(e) => openFigure(i, e.currentTarget.querySelector(".figure-frame") as HTMLElement)}
              >
                <span className="figure-frame grid place-items-center h-28 rounded-2xl bg-white border border-line overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.thumbUrl || img.url}
                    alt={img.caption || `Figure on page ${img.pageNumber}`}
                    loading="lazy"
                    className="figure-thumb max-h-24 max-w-[88%] object-contain"
                  />
                </span>
                <span className="mt-1.5 block pl-1 text-[13.5px] text-ink-3 tabular-nums">
                  <span className="marker" data-on={link.active?.page === img.pageNumber}>
                    Page {img.pageNumber}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {sections.length > 0 && (
        <section>
          <button
            type="button"
            className="btn btn-sm btn-text -ml-3"
            aria-expanded={excerpt}
            onClick={() => setExcerpt(!excerpt)}
          >
            {excerpt ? "Hide textbook excerpt" : "Show textbook excerpt"}
            <ChevronDown size={16} className="transition-transform duration-200" style={{ transform: excerpt ? "rotate(180deg)" : undefined }} />
          </button>
          <div className="fold" data-open={excerpt}>
            <div>
              <div className="mt-2 max-h-80 overflow-y-auto rounded-2xl bg-low p-4 space-y-5">
                {sections.map((sec, i) => (
                  <div key={i}>
                    <p className="text-[14px] font-semibold">{sec.sectionTitle || sec.chapterTitle}</p>
                    <p className="mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed text-ink-2">
                      {sec.chunks.map((c) => c.content).join("\n\n")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </aside>
  );
}

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export const Answer = memo(function Answer({
  msg,
  question,
  split = false,
  fresh,
  onAsk,
  onOpenFigures,
}: {
  msg: Message;
  question?: string;
  /** Separate the textbook and web parts of a teacher answer. */
  split?: boolean;
  fresh: boolean;
  onAsk: (question: string) => void;
  onOpenFigures: OpenFigures;
}) {
  const [active, setActive] = useState<PageRef | null>(null);
  const evidence = useRef<HTMLDivElement>(null);

  const link = useMemo<EvidenceLink>(() => {
    const scans = msg.pageImages || [];
    const find = (ref: PageRef) =>
      scans.findIndex((p) => p.pageNumber === ref.page && (ref.chapter === null || !p.chapterNumber || p.chapterNumber === ref.chapter));
    return {
      active,
      setActive,
      hasScan: (ref) => find(ref) >= 0,
      showChapter: new Set((msg.sources || []).map((s) => `${s.book}${s.chapterNumber}`)).size > 1,
      open: (ref, from) => {
        const index = find(ref);
        if (index < 0) {
          setActive(ref);
          evidence.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
          return;
        }
        const book = msg.sources?.[0]?.book;
        onOpenFigures(
          scans.map((p) => ({
            id: p.id,
            url: p.url,
            bookTitle: msg.sources?.find((s) => s.chapterNumber === p.chapterNumber)?.book || book,
            chapterNumber: p.chapterNumber,
            chapterTitle: p.chapterTitle,
            pageNumber: p.pageNumber,
          })),
          index,
          from
        );
      },
    };
  }, [active, msg.pageImages, msg.sources, onOpenFigures]);

  if (msg.refusal) {
    return (
      <div className={`${fresh ? "rise" : ""} flex gap-4 max-w-[68ch] rounded-3xl bg-warn-wash text-warn p-5 sm:p-6`}>
        <BookOpen size={22} className="shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-[16.5px]">Not covered in your syllabus</p>
          <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[15.5px]">{msg.content}</p>
        </div>
      </div>
    );
  }

  if (msg.isError) {
    return (
      <div role="alert" className={`${fresh ? "rise" : ""} flex flex-wrap items-center gap-x-4 gap-y-3 max-w-[68ch] rounded-3xl bg-bad-wash text-bad p-5`}>
        <AlertCircle size={22} className="shrink-0" />
        <p className="flex-1 min-w-48 text-[15.5px] leading-relaxed">{msg.content}</p>
        {question && (
          <button type="button" className="btn btn-sm btn-danger" onClick={() => onAsk(question)}>
            <RotateCcw size={16} />
            Try again
          </button>
        )}
      </div>
    );
  }

  if (!msg.content) return msg.isStreaming ? <Thinking /> : null;

  const parts = split ? splitTeacherSections(msg.content) : { book: msg.content, web: "" };
  const hasEvidence = !!(msg.sources?.length || msg.images?.length || msg.sections?.length);

  return (
    <EvidenceContext.Provider value={link}>
      <article
        aria-busy={msg.isStreaming}
        className={`grid items-start gap-x-14 gap-y-8 ${hasEvidence ? "@4xl:grid-cols-[minmax(0,1fr)_264px]" : ""}`}
      >
        <div className="min-w-0">
          {parts.book && (
            <section>
              {split && <PartHeading icon={<BookOpen size={18} />}>NCERT Curriculum Explanation</PartHeading>}
              <Prose content={parts.book} streaming={msg.isStreaming} />
            </section>
          )}

          {parts.web && (
            <section className={`max-w-[72ch] rounded-3xl bg-low p-5 sm:p-7 ${parts.book ? "mt-9" : ""}`}>
              <PartHeading icon={<Globe size={18} />}>
                {parts.book ? "Supplementary Context from the Web" : "Web Research Answer"}
              </PartHeading>
              <Prose content={parts.web} streaming={msg.isStreaming} />
              {!!msg.webSources?.length && (
                <ul className="mt-6 grid gap-2">
                  {msg.webSources.map((w, i) => (
                    <li key={i}>
                      <a
                        href={w.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="press flex items-baseline justify-between gap-4 rounded-2xl bg-paper px-4 py-3 hover:bg-mid"
                      >
                        <span className="min-w-0 truncate text-[15px] font-medium">{w.title}</span>
                        <span className="shrink-0 text-[13.5px] text-ink-3">{host(w.url)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {msg.cutoff && (
            <button
              type="button"
              className="btn btn-tonal mt-6"
              onClick={() => onAsk(`Please continue from where you left off for: ${question ?? ""}`)}
            >
              <RotateCcw size={18} />
              Answer was cut off. Continue it
            </button>
          )}

          {!msg.isStreaming && (
            <div className="mt-4">
              <CopyButton text={msg.content} />
            </div>
          )}
        </div>

        {hasEvidence && (
          <div ref={evidence} className="min-w-0 @4xl:h-full">
            <Evidence msg={msg} link={link} onOpenFigures={onOpenFigures} />
          </div>
        )}
      </article>
    </EvidenceContext.Provider>
  );
});
