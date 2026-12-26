import type { CSSProperties } from "react";

export type SubjectKey = "physics" | "chemistry" | "biology" | "maths" | "history";

export interface SubjectTheme {
  key: SubjectKey;
  name: string;
  /** Solid fill, for marks and shapes. Resolves per light/dark theme. */
  color: string;
  /** Readable text on `wash` or on paper. */
  ink: string;
  /** Tinted container. */
  wash: string;
}

const theme = (key: SubjectKey, name: string): SubjectTheme => ({
  key,
  name,
  color: `var(--${key})`,
  ink: `var(--${key}-ink)`,
  wash: `var(--${key}-wash)`,
});

export const SUBJECT_THEMES: Record<SubjectKey, SubjectTheme> = {
  physics: theme("physics", "Physics"),
  chemistry: theme("chemistry", "Chemistry"),
  biology: theme("biology", "Biology"),
  maths: theme("maths", "Maths"),
  history: theme("history", "History"),
};

export const SUBJECT_ORDER: SubjectKey[] = ["physics", "chemistry", "biology", "maths", "history"];

export function getSubjectTheme(subjectNameOrBook?: string | null): SubjectTheme {
  const lower = (subjectNameOrBook || "").toLowerCase();
  if (lower.includes("chem")) return SUBJECT_THEMES.chemistry;
  if (lower.includes("bio")) return SUBJECT_THEMES.biology;
  if (lower.includes("math")) return SUBJECT_THEMES.maths;
  if (lower.includes("hist") || lower.includes("world")) return SUBJECT_THEMES.history;
  return SUBJECT_THEMES.physics;
}

/** Exposes a subject's colours to CSS as --s, --s-ink and --s-wash. */
export function subjectVars(t: SubjectTheme): CSSProperties {
  return { "--s": t.color, "--s-ink": t.ink, "--s-wash": t.wash } as CSSProperties;
}
