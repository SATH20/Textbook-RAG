import type { Source } from "./types";

export interface PageRef {
  chapter: number | null;
  page: number | null;
}

/** Matches brackets the model writes, such as [Physics Part 1, Ch 4, p. 54]. */
const CITATION =
  /\[((?:Physics|Chemistry|Biology|Mathematics|Maths|Themes|History)[^\]]*?(?:Ch|Chapter)\.?\s*\d+[^\]]*?)\](?!\()/gi;

export const CITE_HREF = "#cite";

/** Turns citation brackets into links that the Markdown renderer swaps for live chips. */
export function linkCitations(content: string, streaming = false) {
  // Hold back a half-written bracket or a just-opened ** so neither flashes as raw text mid-stream.
  const text = streaming
    ? content.replace(/\[[^\]\n]{0,80}$/, "").replace(/(^|\s)(?:[-*+]\s+)?[*_]{1,3}$/, "$1")
    : content;
  return text.replace(CITATION, `[$1](${CITE_HREF})`);
}

export function parseCitation(label: string): { chapter: number | null; pages: number[] } {
  const chapter = /(?:Ch|Chapter)\.?\s*(\d+)/i.exec(label);
  const pages = /pp?\.?\s*(\d[\d,\s–-]*)/i.exec(label.slice(chapter ? chapter.index + chapter[0].length : 0));
  return {
    chapter: chapter ? Number(chapter[1]) : null,
    pages: pages ? (pages[1].match(/\d+/g) || []).map(Number) : [],
  };
}

export const samePage = (a: PageRef | null, b: PageRef) =>
  !!a && a.page === b.page && (a.chapter === b.chapter || a.chapter === null || b.chapter === null);

export const sourceHas = (s: Source, ref: PageRef | null) =>
  !!ref && s.chapterNumber === ref.chapter && (ref.page === null || s.pages?.includes(ref.page));

/** Protects money like $1,000 from being read as LaTeX. */
export const escapeMoney = (text: string) => text.replace(/\$(?=\d{1,3}(,\d{3})+(\.\d+)?|\d+\.\d{2}\b)/g, "\\$");
