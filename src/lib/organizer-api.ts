import { z } from "zod";

export const receiptSchema = z.object({
  id: z.string().uuid(),
  tournamentId: z.string().uuid(),
  kind: z.enum(["commission", "prize"]),
  place: z.number().nullable(),
  recipientId: z.string().nullable(),
  amount: z.number().int(),
  currency: z.literal("TOMAN"),
  bankReference: z.string(),
  paidAt: z.string(),
  state: z.enum(["review", "approved", "rejected"]),
  reviewNote: z.string(),
  playerResponse: z.enum(["", "received", "disputed"]),
  playerNote: z.string(),
  followupNote: z.string().optional(),
  imageUrl: z.string(),
});
export type Receipt = z.infer<typeof receiptSchema>;
export const organizerTournamentSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  slug: z.string(),
  capacity: z.number(),
  entryFee: z.number(),
  commission: z.number(),
  currency: z.literal("TOMAN"),
  commissionState: z.string(),
  published: z.boolean(),
  organizerArchived: z.boolean().optional(),
  lifecycle: z.string(),
  prizes: z.array(z.object({ place: z.number(), amount: z.number() })),
  terms: z.string(),
  startsAt: z.string(),
  registeredCount: z.number(),
  description: z.string(),
  centerKey: z.string().optional(),
  gameId: z.string(),
  gameName: z.string().optional(),
  gamePlatform: z.string().optional(),
  gameImage: z.string().nullable().optional(),
  mode: z.enum(["solo", "team"]),
  formatLabel: z.string(),
  teamSize: z.number().int().positive(),
  formatKey: z.string(),
  registrationClosesAt: z.string().nullable(),
  checkInOpensAt: z.string().nullable(),
  rules: z.array(z.string()),
  receipts: z.array(receiptSchema),
});
export type OrganizerTournament = z.infer<typeof organizerTournamentSchema>;
export async function organizerRequest(
  path: string,
  method = "GET",
  body?: unknown,
  extraHeaders: Record<string, string> = {},
): Promise<unknown> {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!configured) throw new Error("اتصال به سامانه تنظیم نشده است.");
  const base = configured.endsWith("/") ? configured : `${configured}/`;
  const headers: Record<string, string> = { ...extraHeaders, Accept: "application/json" };
  if (method !== "GET") {
    const csrf = await fetch(new URL("api/v1/auth/csrf/", base), { credentials: "include" });
    if (!csrf.ok) throw new Error("اعتبار نشست بررسی نشد.");
    headers["X-CSRFToken"] = z
      .object({ csrf_token: z.string().min(1) })
      .parse(await csrf.json()).csrf_token;
    if (!(body instanceof FormData)) headers["Content-Type"] = "application/json";
  }
  const response = await fetch(new URL(`api/v1/${path}`, base), {
    method,
    headers,
    credentials: "include",
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  });
  if (!response.ok) {
    const detail: unknown = await response.json().catch(() => null);
    throw new Error(
      (response.status === 401 || response.status === 403)
        ? "برای این عملیات دسترسی نداری یا نشست منقضی شده است."
        : response.status === 409
          ? path.startsWith("teams/")
            ? "وضعیت تیم یا دعوت تغییر کرده است؛ کاپیتانی، عضویت و قفل فهرست در مسابقه فعال را بررسی کن."
            : /receipt|prize|finance/.test(path)
               ? "این رسید، شماره پیگیری یا جایزه قبلاً ثبت شده است. فهرست را تازه کن."
               : "وضعیت مسابقه یا اطلاعات درخواست تغییر کرده است. پیش از اقدام دوباره صفحه را تازه کن."
          : response.status >= 500
            ? "ارتباط با سامانه دچار مشکل شده است. وضعیت را تازه کن و در صورت تداوم با پشتیبانی تماس بگیر."
            : financialError(detail),
    );
  }
  if (response.status === 204) return null;
  return response.json();
}
export const receiptListSchema = z.object({ items: z.array(receiptSchema) });
export const tournamentListSchema = z.object({ items: z.array(organizerTournamentSchema) });

function financialError(payload: unknown): string {
  const raw = JSON.stringify(payload);
  const translations: [string, string][] = [
    [
      "already awaiting review",
      "برای این جایگاه یک عکس در انتظار بررسی داری؛ ابتدا همان درخواست را حذف کن یا منتظر تصمیم مدیریت بمان.",
    ],
    [
      "Daily image submission limit",
      "سقف ارسال عکس در ۲۴ ساعت اخیر پر شده است؛ بعداً دوباره تلاش کن.",
    ],
    ["at most 5 MB", "حجم تصویر نباید بیشتر از ۵ مگابایت باشد."],
    ["dimensions or animation", "عکس باید ثابت، حداقل ۳۲ پیکسل و حداکثر ۲۰ مگاپیکسل باشد."],
    ["Invalid or damaged image", "فایل تصویر معتبر نیست یا آسیب دیده است."],
    ["Only PNG, JPEG and WebP", "فقط تصویر PNG، JPEG یا WebP پذیرفته می‌شود."],
    ["Processed image is too large", "تصویر پس از پردازش بزرگ است؛ یک عکس ساده‌تر انتخاب کن."],
    ["already been reviewed or withdrawn", "وضعیت این تصویر تغییر کرده است؛ فهرست را تازه کن."],
    ["Upload exactly one image", "در هر نوبت فقط یک تصویر تا ۵ مگابایت ارسال کن."],
    ["Seed the checked-in bracket", "ابتدا جدول بازیکنان حاضر را بساز، سپس مسابقه را شروع کن."],
    [
      "Finalize the complete tournament bracket",
      "برای پایان مسابقه، بازی فینال و تعیین نفر سوم باید نتیجه نهایی داشته باشند.",
    ],
    [
      "finalized tournament standing",
      "دریافت‌کننده جایزه باید همان برنده رتبه نهایی ثبت‌شده در جدول باشد.",
    ],
    ["approved team format", "یک فرمت تیمی تأییدشده همین بازی و اندازه تیم مطابق آن را انتخاب کن."],
    [
      "future registration close",
      "ترتیب زمان‌ها باید پایان ثبت‌نام، شروع حضور و سپس شروع مسابقه باشد؛ همه در آینده.",
    ],
    ["unique consecutive prize", "رتبه‌های جایزه باید بدون تکرار و از رتبه اول شروع شوند."],
    ["immutable", "پس از ارسال رسید یا انتشار مسابقه، مبلغ و شرایط قابل تغییر نیست."],
    ["start time has not arrived", "زمان شروع مسابقه هنوز نرسیده است."],
    ["confirmed participant", "دریافت‌کننده جایزه باید از شرکت‌کنندگان ثبت‌نام‌شده باشد."],
    ["published place and amount", "مبلغ جایزه باید با مبلغ اعلام‌شده برای همان رتبه برابر باشد."],
    ["receipt has already been reviewed", "این رسید قبلاً بررسی شده است؛ فهرست را تازه کن."],
    ["already recorded", "این مورد قبلاً ثبت شده است؛ فهرست را تازه کن."],
    ["own payment receipt", "بررسی رسید مالی خودت به مدیر دیگری نیاز دارد."],
    ["Image", "تصویر رسید معتبر نیست؛ یک تصویر PNG، JPEG یا WebP تا ۵ مگابایت انتخاب کن."],
    ["image", "تصویر رسید معتبر نیست؛ یک تصویر PNG، JPEG یا WebP تا ۵ مگابایت انتخاب کن."],
    ["date cannot be in the future", "زمان واریز نمی‌تواند در آینده باشد."],
    ["verified published centers", "مرکز باید ابتدا توسط مدیریت تأیید و منتشر شود."],
    ["Station is busy", "این ایستگاه در بازی دیگری مشغول است؛ ایستگاه دیگری انتخاب کن."],
    ["Station is not active", "ایستگاه انتخاب‌شده فعال نیست یا متعلق به این مرکز نیست."],
    ["Resume the match", "ابتدا بازی متوقف‌شده را ادامه بده، سپس پایان بازی را ثبت کن."],
    ["Assignments are fixed", "پس از شروع بازی، ایستگاه و مسئول آن قابل تغییر نیستند."],
    ["Finish or cancel an active", "فقط پیش‌نویس یا مسابقهٔ پایان‌یافته و لغوشده قابل بایگانی است."],
    [
      "valid publication credit",
      "اعتبار انتشار کافی نداری؛ اعتبارهای فعال یا پرداخت سهم انتشار را بررسی کن.",
    ],
    [
      "Resolve the pending commission receipt",
      "رسید سهم انتشار در انتظار بررسی است؛ ابتدا وضعیت آن را تعیین تکلیف کن.",
    ],
    ["Confirmed commission", "انتشار به اعتبار فعال یا پرداخت تأییدشده نیاز دارد."],
  ];
  return (
    translations.find(([key]) => raw.includes(key))?.[1] ||
    "ثبت انجام نشد. مبلغ، زمان‌ها و فیلدهای فرم را بررسی کن؛ اگر وضعیت تغییر کرده، فهرست را تازه کن."
  );
}
