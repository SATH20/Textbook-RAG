"use client";

import { useState, type ReactNode } from "react";
import { SHAPES } from "@/lib/shapes";
import { SUBJECT_ORDER, SUBJECT_THEMES, subjectVars, type SubjectKey } from "@/lib/subjectTheme";
import { SubjectShape } from "@/components/ui/Subject";

/** Deep enough for white text in every subject, and the same in both themes. */
export const DEEP: Record<SubjectKey, string> = {
  physics: "#2442dc",
  chemistry: "#6a2bc4",
  biology: "#0b6339",
  maths: "#7d4a02",
  history: "#a81a3e",
};

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1 } as const;
const accent = { ...line, stroke: "var(--s)", strokeWidth: 3 } as const;
const label = { fill: "currentColor", fontSize: 15, fontStyle: "italic", fontFamily: "KaTeX_Math, serif" } as const;

const FIGURES: Record<SubjectKey, ReactNode> = {
  physics: (
    <>
      <path className="draw" {...line} d="M14 116H226" />
      <path className="draw" {...line} d="M22 116l-8 10M52 116l-8 10M82 116l-8 10M112 116l-8 10M142 116l-8 10M172 116l-8 10M202 116l-8 10" strokeWidth={1.4} />
      <rect className="draw" {...line} x="72" y="58" width="68" height="58" rx="4" />
      <path className="draw" {...accent} d="M140 87H206M195 77l11 10-11 10" />
      <path className="draw" {...line} d="M84 38H128M120 31l8 7-8 7" />
      <text {...label} x="100" y="93">m</text>
      <text {...label} x="170" y="74">F</text>
      <text {...label} x="101" y="26">a</text>
    </>
  ),
  chemistry: (
    <>
      <path className="draw" {...line} d="M120 60V24M113 74L66 104M128 76L150 112" />
      <path className="draw" {...accent} d="M130 70L182 84" />
      <path className="draw" {...accent} d="M128 36A34 34 0 0 1 154 68" strokeWidth={2} />
      <circle className="draw" {...line} cx="120" cy="68" r="11" />
      <text {...label} x="115" y="73.5" fontStyle="normal">C</text>
      <text {...label} x="115" y="18" fontStyle="normal">H</text>
      <text {...label} x="50" y="118" fontStyle="normal">H</text>
      <text {...label} x="150" y="130" fontStyle="normal">H</text>
      <text {...label} x="187" y="92" fontStyle="normal">H</text>
      <text {...label} x="154" y="42" fontStyle="normal">109.5°</text>
    </>
  ),
  biology: (
    <>
      <ellipse className="draw" {...line} cx="120" cy="70" rx="102" ry="54" />
      <ellipse className="draw" {...line} cx="120" cy="70" rx="94" ry="46" strokeWidth={1.4} />
      {[
        [58, 58],
        [106, 42],
        [152, 60],
      ].map(([x, y]) => (
        <g key={x}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} className="draw" {...accent} strokeWidth={2.4} x={x} y={y + i * 11} width="34" height="8" rx="4" />
          ))}
        </g>
      ))}
      <path className="draw" {...line} d="M92 76H106M140 72H152" />
    </>
  ),
  maths: (
    <>
      <rect className="draw" {...line} x="22" y="10" width="196" height="120" rx="6" />
      <path d="M120 38.3a42 42 0 0 1 0 63.4a42 42 0 0 1 0-63.4Z" fill="var(--s)" opacity="0.28" />
      <circle className="draw" {...line} cx="92" cy="70" r="42" />
      <circle className="draw" {...line} cx="148" cy="70" r="42" />
      <path className="draw" {...accent} d="M120 38.3a42 42 0 0 1 0 63.4a42 42 0 0 1 0-63.4Z" />
      <text {...label} x="64" y="75">A</text>
      <text {...label} x="166" y="75">B</text>
      <text {...label} x="32" y="30">U</text>
    </>
  ),
  history: (
    <>
      <path className="draw" {...line} d="M16 122H224" />
      <path className="draw" {...line} d="M30 122L40 92H200L210 122M58 92L66 64H174L182 92M88 64L94 38H146L152 64" />
      <path className="draw" {...line} d="M44 108H102M138 108H196M70 78H104M136 78H170" strokeWidth={1.3} />
      <path className="draw" {...accent} d="M106 122L114 64M134 122L126 64M108 110H132M110 98H130M111 86H129M113 74H127" />
      <path className="draw" {...line} d="M112 38V24H128V38" />
    </>
  ),
};

const PAGES: Record<SubjectKey, { chapter: string; ref: string; question: string; before: string; marked: string; after: string; answer: string }> = {
  physics: {
    chapter: "Laws of Motion",
    ref: "Physics, Ch 4, p. 54",
    question: "What does the second law really say?",
    before: "Pushing harder changes the motion faster.",
    marked: "Net force equals the rate at which momentum changes.",
    after: "Both point in the same direction.",
    answer: "Force is how fast momentum changes. With fixed mass, that is F = ma.",
  },
  chemistry: {
    chapter: "Chemical Bonding",
    ref: "Chemistry, Ch 4, p. 118",
    question: "Why is methane a tetrahedron?",
    before: "One s and three p orbitals mix in carbon.",
    marked: "The four sp³ orbitals point to the corners of a tetrahedron.",
    after: "Each one overlaps with a hydrogen.",
    answer: "Four equal sp³ orbitals spread as far apart as they can: 109.5° each.",
  },
  biology: {
    chapter: "Photosynthesis",
    ref: "Biology, Ch 11, p. 134",
    question: "Where does the light reaction happen?",
    before: "Inside a chloroplast, membranes form stacks.",
    marked: "The membrane system traps light and makes ATP and NADPH.",
    after: "Sugars are built in the stroma around it.",
    answer: "In the thylakoid membranes, the stacks you can see in the figure.",
  },
  maths: {
    chapter: "Sets",
    ref: "Maths, Ch 1, p. 14",
    question: "What is A ∩ B in plain words?",
    before: "Draw both sets inside the universal set U.",
    marked: "The intersection holds every element that is in both A and B.",
    after: "It is the region where the circles overlap.",
    answer: "Everything the two sets share. It is the shaded overlap.",
  },
  history: {
    chapter: "Writing and City Life",
    ref: "History, Ch 2, p. 34",
    question: "Why did Mesopotamian cities need writing?",
    before: "Temples stood at the centre of early cities.",
    marked: "Writing began as a way to keep records of goods.",
    after: "Scribes pressed signs into wet clay.",
    answer: "To keep track of goods. Trade and temples outgrew memory.",
  },
};

/** One question, the marked page it was found on, and the answer that cites it. */
export function BookDemo({ onSubject }: { onSubject: (s: SubjectKey) => void }) {
  const [subject, setSubject] = useState<SubjectKey>("physics");
  const page = PAGES[subject];

  return (
    <div style={subjectVars(SUBJECT_THEMES[subject])}>
      <div key={subject} className="demo relative mx-auto max-w-[560px]" aria-live="polite">
        <p className="demo-ask relative z-10 w-fit max-w-[88%] rounded-[24px] rounded-bl-lg bg-white/95 px-5 py-3 text-[16.5px] font-medium text-[#161a2e] shadow-2">
          {page.question}
        </p>

        <div className="demo-page -mt-3 ml-10 rounded-[26px] bg-white p-6 pb-24 text-[#161a2e] shadow-3">
          <div className="flex items-baseline justify-between gap-4 text-[13.5px] text-[#5c637f]">
            <span>{page.chapter}</span>
            <span className="tabular-nums">{page.ref.split("p. ")[1]}</span>
          </div>
          <div className="mt-4 grid items-center gap-5 xl:grid-cols-[1fr_210px]">
            <p className="text-[16px] leading-[1.75]">
              {page.before} <mark className="demo-mark">{page.marked}</mark> {page.after}
            </p>
            <svg viewBox="0 0 240 140" className="hidden w-full xl:block" aria-hidden="true">
              {FIGURES[subject]}
            </svg>
          </div>
        </div>

        <div className="demo-answer relative z-10 -mt-20 mr-8 rounded-[24px] bg-[#161a2e] p-5 text-[#f2f3fd] shadow-3">
          <p className="text-[17px] font-medium leading-snug">{page.answer}</p>
          <p className="mt-3 w-fit rounded-lg bg-[#ffd76b] px-2.5 py-0.5 text-[13.5px] font-semibold text-[#161a2e] tabular-nums">{page.ref}</p>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-2" role="group" aria-label="See an example from another subject">
        {SUBJECT_ORDER.map((key) => {
          const on = key === subject;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setSubject(key);
                onSubject(key);
              }}
              className="demo-pick press flex w-[76px] flex-col items-center gap-1.5 rounded-2xl py-2 text-[13.5px] font-medium text-white focus-visible:!outline-white"
            >
              <SubjectShape subject={key} size={42} className="demo-pick-shape" />
              {SUBJECT_THEMES[key].name}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-center text-[13px] text-white/80">Example pages, redrawn for this screen</p>
    </div>
  );
}

export function BackdropShape({ subject }: { subject: SubjectKey }) {
  return (
    <svg key={subject} viewBox="0 0 100 100" aria-hidden="true" className="fade pointer-events-none absolute -right-[22%] top-[18%] w-[92%]">
      <path d={SHAPES[subject]} fill="#fff" opacity="0.08" />
    </svg>
  );
}
