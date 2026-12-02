
import { toPersianDigits } from "@/lib/format";

const dateFormatter = new Intl.DateTimeFormat(
  "fa-IR-u-ca-persian-nu-arabext",
  {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
  },
);

const timeFormatter = new Intl.DateTimeFormat(
  "fa-IR-u-ca-persian-nu-arabext",
  {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  },
);

export function publicTournamentDate(value: string): string {
  const raw = value.trim();

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
  const timestamp = /^\d{4}-\d{2}-\d{2}T/.test(raw);

  if (!dateOnly && !timestamp) {
    return toPersianDigits(raw);
  }

  const date = new Date(
    dateOnly ? `${raw}T12:00:00+03:30` : raw,
  );

  return Number.isNaN(date.getTime())
    ? toPersianDigits(raw)
    : dateFormatter.format(date);
}

export function publicTournamentTime(value: string): string {
  const raw = value.trim();

  if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
    const date = new Date(raw);
    if (!Number.isNaN(date.getTime())) {
      return timeFormatter.format(date);
    }
  }

  return toPersianDigits(raw);
}

export function publicTournamentBracket(value: string): string {
  const key = value.trim().toLowerCase().replace(/[-_]/g, " ");

  const labels: Record<string, string> = {
    "single elimination": "تک‌حذفی",
    "single elim": "تک‌حذفی",
    "double elimination": "دوحذفی",
    "double elim": "دوحذفی",
    "round robin": "دوره‌ای",
  };

  return labels[key] ?? toPersianDigits(value);
}

export function publicTournamentLabel(value: string): string {
  return toPersianDigits(value);
}
