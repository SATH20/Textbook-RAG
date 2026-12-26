const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "2 hours ago", "yesterday", then a date. Anything unparsable reads as "Never". */
export function ago(value?: string | null) {
  const time = value ? new Date(value).getTime() : NaN;
  if (Number.isNaN(time)) return "Never";
  const minutes = Math.round((time - Date.now()) / 60000);
  if (minutes > -1) return "Just now";
  if (minutes > -60) return rtf.format(minutes, "minute");
  if (minutes > -1440) return rtf.format(Math.round(minutes / 60), "hour");
  if (minutes > -10080) return rtf.format(Math.round(minutes / 1440), "day");
  return new Date(time).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export const dayLabel = (isoDate: string) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
