"use client";

import { Component, createContext, memo, useContext, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { getSubjectTheme, subjectVars } from "@/lib/subjectTheme";
import { CITE_HREF, escapeMoney, linkCitations, parseCitation, samePage, type PageRef } from "./citations";

export interface EvidenceLink {
  active: PageRef | null;
  setActive: (ref: PageRef | null) => void;
  open: (ref: PageRef, from: HTMLElement) => void;
  /** Whether a scan of this page can be opened. */
  hasScan: (ref: PageRef) => boolean;
  /** Show the chapter as well as the page, when an answer draws on several. */
  showChapter: boolean;
}

export const EvidenceContext = createContext<EvidenceLink | null>(null);

const plain = (node: ReactNode): string =>
  Array.isArray(node) ? node.map(plain).join("") : typeof node === "string" || typeof node === "number" ? String(node) : "";

function Citation({ label }: { label: string }) {
  const link = useContext(EvidenceContext);
  const { chapter, pages } = parseCitation(label);
  const ref: PageRef = { chapter, page: pages[0] ?? null };
  const pageText = pages.length > 1 ? `pp. ${pages.join(", ")}` : pages.length ? `p. ${pages[0]}` : "";
  const short = !pageText || link?.showChapter ? [`Ch ${chapter}`, pageText].filter(Boolean).join(", ") : pageText;
  const on = !!link && pages.some((page) => samePage(link.active, { chapter, page }));

  return (
    <button
      type="button"
      className="cite"
      style={subjectVars(getSubjectTheme(label))}
      data-on={on}
      title={label}
      aria-label={link?.hasScan(ref) ? `${label}. Open this page` : `${label}. Show source`}
      onPointerEnter={(e) => e.pointerType === "mouse" && link?.setActive(ref)}
      onPointerLeave={(e) => e.pointerType === "mouse" && link?.setActive(null)}
      onFocus={() => link?.setActive(ref)}
      onBlur={() => link?.setActive(null)}
      onClick={(e) => link?.open(ref, e.currentTarget)}
    >
      {short}
    </button>
  );
}

const components: Components = {
  a: ({ href, children }) =>
    href === CITE_HREF ? (
      <Citation label={plain(children)} />
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  table: ({ children }) => (
    <div className="table-wrap">
      <table>{children}</table>
    </div>
  ),
};

class ProseBoundary extends Component<{ children: ReactNode; fallback: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.warn("Markdown/KaTeX rendering error caught:", error);
  }
  render() {
    return this.state.failed ? <p className="whitespace-pre-wrap">{this.props.fallback}</p> : this.props.children;
  }
}

export const Prose = memo(function Prose({ content, streaming }: { content: string; streaming?: boolean }) {
  return (
    <div className="prose-a">
      <ProseBoundary fallback={content}>
        <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={components}>
          {escapeMoney(linkCitations(content, streaming))}
        </ReactMarkdown>
      </ProseBoundary>
    </div>
  );
});
