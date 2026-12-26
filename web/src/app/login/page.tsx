"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { BackdropShape, BookDemo, DEEP } from "@/components/login/BookDemo";
import { Field, Notice, Splash, ThemeToggle } from "@/components/ui/controls";
import { MorphLoader, SubjectShape } from "@/components/ui/Subject";
import type { SubjectKey } from "@/lib/subjectTheme";

const DEMO_ACCOUNTS: Array<{ label: string; email: string; subjects: SubjectKey[] }> = [
  { label: "Teacher", email: "teacher@dumroo-demo.test", subjects: [] },
  { label: "Student, Physics and Maths", email: "student1@dumroo-demo.test", subjects: ["physics", "maths"] },
  { label: "Student, Chemistry and Biology", email: "student2@dumroo-demo.test", subjects: ["chemistry", "biology"] },
  { label: "Student, History", email: "student3@dumroo-demo.test", subjects: ["history"] },
  {
    label: "Student, all subjects",
    email: "student4@dumroo-demo.test",
    subjects: ["physics", "chemistry", "biology", "maths", "history"],
  },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subject, setSubject] = useState<SubjectKey>("physics");

  useEffect(() => {
    document.title = "Pagewise · Sign in";
  }, []);

  const handleQuickFill = (accEmail: string) => {
    setEmail(accEmail);
    setPassword("Demo@12345");
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please provide both email and password.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed. Please check credentials.");
      }

      const target =
        redirectPath ||
        data.redirectUrl ||
        (data.user?.role === "teacher" ? "/teacher" : "/student");
      router.push(target);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred during login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-dvh bg-page lg:grid-cols-[minmax(0,1.18fr)_minmax(420px,1fr)] lg:p-3">
      <section
        className="relative flex flex-col overflow-hidden rounded-b-[36px] px-6 pb-9 pt-5 text-white transition-[background-color] duration-500 sm:px-10 lg:rounded-[36px] lg:p-8 xl:px-10"
        style={{ backgroundColor: DEEP[subject] }}
      >
        <BackdropShape subject={subject} />
        <div className="relative flex items-center justify-between">
          <Logo size="md" className="on-color" />
        </div>
        <div className="relative my-auto lg:pt-8">
          <h1 className="mt-7 max-w-[13ch] lg:max-w-none text-[clamp(2.3rem,0.9rem+3.1vw,4rem)] font-semibold leading-[1] tracking-[-0.035em] lg:mt-0">
            Your NCERT textbooks, <span className="block">answered.</span>
          </h1>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-white/90">
            Ask anything across Physics, Chemistry, Biology, Maths and History, with page citations and textbook figures.
          </p>
          <div className="mt-8 hidden lg:block">
            <BookDemo onSubject={setSubject} />
          </div>
        </div>
      </section>

      <section className="relative flex flex-col items-center justify-center px-5 py-10 sm:px-10">
        <div className="absolute right-3 top-3">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-[420px]">
          <h2 className="text-[34px] font-semibold leading-tight tracking-[-0.025em]">Welcome back</h2>
          <p className="mt-1.5 text-[16px] text-ink-2">Sign in to your account to continue your learning.</p>

          <form onSubmit={handleLogin} className="mt-7 space-y-3">
            {error && <Notice tone="bad">{error}</Notice>}
            <Field label="Email address" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Field
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" disabled={loading} className="btn btn-filled !mt-5 !min-h-[56px] w-full !text-[17px] [--r:28px]">
              {loading ? (
                <>
                  <span className="grid size-8 place-items-center rounded-full bg-paper">
                    <MorphLoader size={20} />
                  </span>
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="mt-9">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1">
              <h3 className="text-[16px] font-semibold">Try a demo account</h3>
              <p className="text-[14px] text-ink-3">
                Password <code className="font-sans font-medium text-ink-2">Demo@12345</code>
              </p>
            </div>
            <ul className="mt-3 space-y-1">
              {DEMO_ACCOUNTS.map((acc) => {
                const on = email === acc.email;
                return (
                  <li key={acc.email}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => handleQuickFill(acc.email)}
                      className={`press flex h-[52px] w-full items-center justify-between gap-3 px-4 text-left text-[15.5px] ${
                        on ? "rounded-[14px] bg-primary-wash font-medium text-on-primary-wash" : "rounded-[20px] bg-low hover:bg-mid"
                      }`}
                    >
                      <span className="truncate">{acc.label}</span>
                      <span className="flex -space-x-1.5">
                        {acc.subjects.length === 0 && <GraduationCap size={24} className="text-ink-3" />}
                        {acc.subjects.map((s) => (
                          <SubjectShape key={s} subject={s} size={30} />
                        ))}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Splash />}>
      <LoginForm />
    </Suspense>
  );
}
