const TZ = "Asia/Jerusalem";

function offsetMs(utcMs: number): number {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second")) - Math.floor(utcMs / 1000) * 1000;
}

/** "2026-12-16T09:30" typed as Palestine local time -> ISO instant (or null if invalid). */
export function localToISO(v: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v);
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let t = guess - offsetMs(guess);
  t = guess - offsetMs(t);
  return new Date(t).toISOString();
}

/** ISO instant -> "YYYY-MM-DDTHH:mm" in Palestine time, for <input type="datetime-local">. */
export function isoToLocal(iso: string | null): string {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  return new Date(t + offsetMs(t)).toISOString().slice(0, 16);
}

export function fmtDateTime(iso: string | null): string {
  if (!iso) return "-";
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}
