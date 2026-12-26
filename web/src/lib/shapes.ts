import type { SubjectKey } from "./subjectTheme";

/**
 * One silhouette per subject. Every path has the same number of points, so any
 * shape can morph into any other. Lobe counts carry a small meaning: six for
 * chemistry's ring, five for a petal, four for a rounded square.
 */
const LOBES: Record<SubjectKey, { n: number; depth: number; turn: number }> = {
  physics: { n: 3, depth: 0.09, turn: -Math.PI / 2 },
  chemistry: { n: 6, depth: 0.075, turn: 0 },
  biology: { n: 5, depth: 0.13, turn: -Math.PI / 2 },
  maths: { n: 4, depth: 0.11, turn: Math.PI / 4 },
  history: { n: 10, depth: 0.06, turn: 0 },
};

const POINTS = 80;

function build({ n, depth, turn }: { n: number; depth: number; turn: number }) {
  const d: string[] = [];
  for (let i = 0; i < POINTS; i++) {
    const a = (i / POINTS) * Math.PI * 2;
    const r = 50 * (1 - depth + depth * Math.cos(n * (a - turn)));
    d.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${d.join("L")}Z`;
}

export const SHAPES = Object.fromEntries(
  Object.entries(LOBES).map(([key, spec]) => [key, build(spec)])
) as Record<SubjectKey, string>;
