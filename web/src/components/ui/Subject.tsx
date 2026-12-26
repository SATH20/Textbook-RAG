"use client";

import { useEffect, useRef } from "react";
import { Atom, FlaskConical, Landmark, Leaf, Sigma, type LucideIcon } from "lucide-react";
import { SHAPES } from "@/lib/shapes";
import { getSubjectTheme, SUBJECT_ORDER, SUBJECT_THEMES, type SubjectKey } from "@/lib/subjectTheme";

const ICONS: Record<SubjectKey, LucideIcon> = {
  physics: Atom,
  chemistry: FlaskConical,
  biology: Leaf,
  maths: Sigma,
  history: Landmark,
};

/** The subject's silhouette with its icon inside. */
export function SubjectShape({
  subject,
  size = 40,
  tone = "wash",
  className = "",
}: {
  subject: string;
  size?: number;
  tone?: "wash" | "solid";
  className?: string;
}) {
  const t = getSubjectTheme(subject);
  const Icon = ICONS[t.key];
  return (
    <span
      aria-hidden="true"
      className={`relative inline-grid place-items-center shrink-0 ${className}`}
      style={{ width: size, height: size, color: tone === "solid" ? "var(--paper)" : t.ink }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        <path d={SHAPES[t.key]} fill={tone === "solid" ? t.color : t.wash} />
      </svg>
      <Icon className="relative" style={{ width: size * 0.48, height: size * 0.48 }} strokeWidth={2} />
    </span>
  );
}

export function SubjectTag({ subject, label }: { subject: string; label?: string }) {
  const t = getSubjectTheme(subject);
  return (
    <span
      className="inline-flex items-center h-6 px-2.5 rounded-lg text-[13px] font-medium whitespace-nowrap capitalize"
      style={{ background: t.wash, color: t.ink }}
    >
      {label || subject}
    </span>
  );
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const PARSED = SUBJECT_ORDER.map((k) => SHAPES[k].slice(1, -1).split("L").map((p) => p.split(" ").map(Number)));

/** Work in progress: one shape travelling through all five subjects. */
export function MorphLoader({ size = 32, className = "" }: { size?: number; className?: string }) {
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const STEP = 720;
    let frame = 0;
    let last = -1;
    const start = performance.now();
    const tick = (now: number) => {
      const el = path.current;
      if (!el) return;
      const t = Math.max(0, now - start) / STEP; // a frame can be stamped before this effect ran
      const i = Math.floor(t);
      const k = ease(Math.min(1, (t - i) / 0.72));
      const a = PARSED[i % PARSED.length];
      const b = PARSED[(i + 1) % PARSED.length];
      el.setAttribute("d", `M${a.map(([x, y], n) => `${(x + (b[n][0] - x) * k).toFixed(1)} ${(y + (b[n][1] - y) * k).toFixed(1)}`).join("L")}Z`);
      el.setAttribute("transform", `rotate(${(i + k) * 72} 50 50)`);
      if (i !== last) {
        el.style.fill = SUBJECT_THEMES[SUBJECT_ORDER[(i + 1) % SUBJECT_ORDER.length]].color;
        last = i;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path ref={path} d={SHAPES.physics} style={{ fill: "var(--physics)", transition: "fill 420ms ease" }} />
    </svg>
  );
}
