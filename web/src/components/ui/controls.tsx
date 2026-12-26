"use client";

import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertCircle, Check, Eye, EyeOff, LogOut, Moon, Sun } from "lucide-react";
import { getSubjectTheme } from "@/lib/subjectTheme";
import { switchTheme } from "@/lib/morph";
import { MorphLoader, SubjectShape } from "./Subject";
import { Logo } from "@/components/brand/Logo";

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  return (
    <span
      aria-hidden="true"
      className="round inline-grid place-items-center shrink-0 rounded-full bg-primary-wash text-on-primary-wash font-semibold"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="segmented" role="group" aria-label={label}>
      <span
        aria-hidden="true"
        className="segmented-thumb"
        style={{ width: `calc((100% - 6px) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** "All" plus one chip per subject. `value` is null for all. */
export function SubjectFilter({
  subjects,
  value,
  onChange,
  className = "",
}: {
  subjects: Array<{ id: string; name: string }>;
  value: string | null;
  onChange: (id: string | null) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Subject" className={`flex gap-1 overflow-x-auto no-bar ${className}`}>
      <button
        type="button"
        className="chip !px-3.5"
        aria-pressed={value === null}
        onClick={() => onChange(null)}
        style={{ "--chip-wash": "var(--primary-wash)", "--chip-ink": "var(--on-primary-wash)" } as React.CSSProperties}
      >
        All subjects
      </button>
      {subjects.map((s) => {
        const t = getSubjectTheme(s.name);
        const on = value === s.id;
        return (
          <button
            key={s.id}
            type="button"
            className="chip capitalize"
            aria-pressed={on}
            onClick={() => onChange(on ? null : s.id)}
            style={{ "--chip-wash": t.wash, "--chip-ink": t.ink } as React.CSSProperties}
          >
            <SubjectShape subject={s.name} size={22} tone={on ? "solid" : "wash"} />
            {s.name}
          </button>
        );
      })}
    </div>
  );
}

export function Field({
  label,
  type = "text",
  ...input
}: { label: string; "data-autofocus"?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  return (
    <div className="relative">
      <label className="field">
        <input {...input} type={secret && shown ? "text" : type} placeholder={input.placeholder || " "} className={secret ? "!pr-14" : ""} />
        <span>{label}</span>
      </label>
      {secret && (
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Hide password" : "Show password"}
          className="btn btn-icon btn-text !absolute right-2 top-2"
        >
          {shown ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      )}
    </div>
  );
}

export function Notice({ tone, children }: { tone: "bad" | "ok"; children: ReactNode }) {
  const Icon = tone === "bad" ? AlertCircle : Check;
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      className={`rise flex gap-3 rounded-2xl px-4 py-3.5 text-[15px] leading-snug ${tone === "bad" ? "bg-bad-wash text-bad" : "bg-ok-wash text-ok"}`}
    >
      <Icon size={20} className="shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const read = () => setDark(document.documentElement.dataset.theme === "dark");
    read();
    const watcher = new MutationObserver(read);
    watcher.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => watcher.disconnect();
  }, []);

  return (
    <button
      type="button"
      className="btn btn-icon btn-text"
      aria-label={dark ? "Use light theme" : "Use dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        switchTheme(dark ? "light" : "dark", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
    >
      {dark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}

export function SignOutButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="btn btn-icon btn-text" title="Sign out" aria-label="Sign out">
      <LogOut size={20} />
    </button>
  );
}

export function Splash({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="min-h-dvh grid place-content-center justify-items-center gap-7">
      <Logo size="lg" />
      <MorphLoader size={44} />
    </div>
  );
}
