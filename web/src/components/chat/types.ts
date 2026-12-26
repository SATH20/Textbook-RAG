export interface Source {
  chapterId?: string;
  subject: string;
  book: string;
  part?: string | null;
  chapterNumber: number;
  chapterTitle: string;
  sectionTitle: string;
  pages: number[];
}

export interface FigureItem {
  id: string;
  url: string;
  thumbUrl?: string;
  pageNumber: number;
  width?: number;
  height?: number;
  caption?: string;
}

export interface PageScan {
  id: string;
  url: string;
  pageNumber: number;
  chapterNumber: number;
  chapterTitle: string;
}

export interface SectionExcerpt {
  chapterTitle: string;
  sectionTitle: string;
  chunks: Array<{ pageNumber: number; chunkIndex: number; content: string }>;
}

export interface WebSource {
  title: string;
  url: string;
  content: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  refusal?: boolean;
  cutoff?: boolean;
  isError?: boolean;
  userQuestion?: string;
  sources?: Source[];
  images?: FigureItem[];
  pageImages?: PageScan[];
  sections?: SectionExcerpt[];
  webSources?: WebSource[];
}

export interface Chat {
  id: string;
  title: string;
  updated_at: string;
}

/** A temporary id for a message that has not been saved yet. */
export const newId = (prefix: string) => `${prefix}-${Date.now()}`;
