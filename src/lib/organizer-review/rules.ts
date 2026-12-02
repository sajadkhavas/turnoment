import { toGregorian, toJalaali, isValidJalaaliDate } from "jalaali-js";

export const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
export function parseMoney(value: string): number {
  const normalized = normalizeDigits(value).replace(/[,٬\s]/g, "");
  if (!/^\d+$/.test(normalized)) throw new Error("مبلغ را به‌صورت عدد وارد کنید.");
  const amount = Number(normalized);
  if (!Number.isSafeInteger(amount) || amount > 1e12) throw new Error("مبلغ معتبر نیست.");
  return amount;
}
export const faNumber = (n: number) => n.toLocaleString("fa-IR");
export const money = (n: number) => `${faNumber(n)} تومان`;
export function tehranDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
    ...options,
  }).format(new Date(value));
}
export const tehranTime = (value: string | Date) =>
  new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));
export function jalaliToISO(value: string) {
  const parts = normalizeDigits(value).match(
    /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})[ T](\d{1,2}):(\d{2})$/,
  );
  if (!parts) throw new Error("تاریخ را به شکل ۱۴۰۵/۰۹/۰۱ ۱۸:۳۰ وارد کنید.");
  const [y, m, d, h, min] = parts.slice(1).map(Number);
  if (
    y === undefined ||
    m === undefined ||
    d === undefined ||
    h === undefined ||
    min === undefined ||
    !isValidJalaaliDate(y, m, d) ||
    h > 23 ||
    min > 59
  )
    throw new Error("تاریخ یا ساعت معتبر نیست.");
  const g = toGregorian(y, m, d);
  return new Date(Date.UTC(g.gy, g.gm - 1, g.gd, h, min) - 210 * 60000).toISOString();
}
export function isoToJalaliInput(value: string | null) {
  if (!value) return "";
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const get = (key: string) => Number(p.find((x) => x.type === key)?.value);
  const j = toJalaali(get("year"), get("month"), get("day"));
  return `${j.jy}/${String(j.jm).padStart(2, "0")}/${String(j.jd).padStart(2, "0")} ${String(get("hour")).padStart(2, "0")}:${String(get("minute")).padStart(2, "0")}`;
}
export function quickSchedule(now: number, minutes: 10 | 30) {
  return {
    registrationClosesAt: new Date(now + (minutes === 10 ? 5 : 20) * 60000).toISOString(),
    checkInOpensAt: new Date(now + (minutes === 10 ? 6 : 25) * 60000).toISOString(),
    startsAt: new Date(now + minutes * 60000).toISOString(),
  };
}
export function validateSchedule(s: ReturnType<typeof quickSchedule>, now: number) {
  return (
    now < Date.parse(s.registrationClosesAt) &&
    Date.parse(s.registrationClosesAt) < Date.parse(s.checkInOpensAt) &&
    Date.parse(s.checkInOpensAt) < Date.parse(s.startsAt)
  );
}
export const creditPolicy = {
  allocation: 5,
  calendarMonths: 1,
  automaticRenewal: false,
  draftConsumption: 0,
  maxPublicationConsumption: 1,
} as const;
export function creditExpiry(allocated: string) {
  const input = isoToJalaliInput(allocated),
    match = input.match(/^(\d+)\/(\d+)\/(\d+) (.*)$/);
  if (!match) throw new Error("تاریخ تخصیص معتبر نیست.");
  let year = Number(match[1]),
    month = Number(match[2]) + 1,
    day = Number(match[3]);
  if (month === 13) {
    year++;
    month = 1;
  }
  while (!isValidJalaaliDate(year, month, day)) day--;
  return jalaliToISO(`${year}/${month}/${day} ${match[4]}`);
}
export function bracketCounts(players: number, thirdPlace = false) {
  const size = 2 ** Math.ceil(Math.log2(players));
  return {
    byes: size - players,
    openingMatches: players - size / 2,
    playedMatches: players - 1 + (thirdPlace ? 1 : 0),
  };
}
