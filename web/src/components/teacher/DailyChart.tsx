"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dayLabel } from "@/lib/time";
import type { DayCount } from "./types";

export const ANSWERED = "var(--primary)";
export const OUTSIDE = "color-mix(in oklab, var(--ink-3) 62%, var(--low))";

function Tip({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload?: DayCount }> }) {
  const day = payload?.[0]?.payload;
  if (!active || !day) return null;
  return (
    <div className="rounded-2xl bg-inverse px-4 py-3 text-[14px] text-on-inverse shadow-2">
      <p className="font-semibold">{dayLabel(day.fullDate)}</p>
      <p className="mt-0.5 tabular-nums">
        {day.answered} answered, {day.refused} outside
      </p>
    </div>
  );
}

export function DailyChart({ data }: { data: DayCount[] }) {
  const [asTable, setAsTable] = useState(false);
  const tick = { fontSize: 13, fill: "var(--ink-3)" };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-ink-2">Questions each day</h3>
        <button type="button" className="btn btn-sm btn-text -mr-3" onClick={() => setAsTable(!asTable)}>
          {asTable ? "Show chart" : "Show table"}
        </button>
      </div>

      <div className="h-[230px]">
        {asTable ? (
          <div className="h-full overflow-y-auto" tabIndex={0} role="region" aria-label="Questions each day, table">
            <table className="w-full text-left text-[14.5px] tabular-nums">
              <thead className="text-ink-3">
                <tr>
                  <th className="pb-2 font-medium">Day</th>
                  <th className="pb-2 text-right font-medium">Answered</th>
                  <th className="pb-2 text-right font-medium">Outside</th>
                  <th className="pb-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.fullDate} className="border-t border-line">
                    <td className="py-2">{dayLabel(d.fullDate)}</td>
                    <td className="py-2 text-right">{d.answered}</td>
                    <td className="py-2 text-right">{d.refused}</td>
                    <td className="py-2 text-right font-semibold">{d.questions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 0, left: -28, bottom: 0 }} barCategoryGap="22%" maxBarSize={30} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="fullDate"
                tickFormatter={dayLabel}
                tick={tick}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                minTickGap={28}
                dy={6}
              />
              <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} tickCount={4} />
              <Tooltip content={<Tip />} cursor={{ fill: "color-mix(in oklab, var(--ink) 6%, transparent)", radius: 10 }} isAnimationActive={false} />
              <Bar dataKey="answered" stackId="q" fill={ANSWERED} stroke="var(--low)" strokeWidth={2} radius={[4, 4, 4, 4]} animationDuration={420} animationEasing="ease-out" />
              <Bar dataKey="refused" stackId="q" fill={OUTSIDE} stroke="var(--low)" strokeWidth={2} radius={[4, 4, 4, 4]} animationDuration={420} animationEasing="ease-out" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
