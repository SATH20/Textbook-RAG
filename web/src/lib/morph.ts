import { flushSync } from "react-dom";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Applies `update` inside a view transition that carries `from` into whatever
 * element is named "figure" afterwards (and back again when `to` is given).
 * Falls back to a plain state change where the API is missing.
 */
export function morphFigure(update: () => void, { from, to }: { from?: Element | null; to?: Element | null }) {
  if (!document.startViewTransition || reduced()) return update();
  const source = from as HTMLElement | null | undefined;
  const target = to as HTMLElement | null | undefined;
  if (source) source.style.viewTransitionName = "figure";
  const vt = document.startViewTransition(() => {
    if (source) source.style.viewTransitionName = "";
    flushSync(update);
    if (target?.isConnected) target.style.viewTransitionName = "figure";
  });
  vt.finished.finally(() => {
    if (target) target.style.viewTransitionName = "";
  });
}

/** Switches theme with a circle that opens from the pressed button. */
export function switchTheme(next: "light" | "dark", origin: { x: number; y: number }) {
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = next;
    localStorage.setItem("dumroo_theme", next);
  };
  if (!document.startViewTransition || reduced()) return apply();
  root.style.setProperty("--tx", `${origin.x}px`);
  root.style.setProperty("--ty", `${origin.y}px`);
  root.dataset.switching = "";
  document.startViewTransition(apply).finished.finally(() => delete root.dataset.switching);
}
