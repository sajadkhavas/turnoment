import { ZodError } from "zod";

// Only safe, readable Persian messages reach the UI. Do not expose payloads or stacks.
export function organizerErrorMessage(error: unknown, fallback = "عملیات انجام نشد. اطلاعات را تازه کنید و دوباره بررسی کنید."): string {
  if (error instanceof ZodError) {
    console.warn("[organizer] response contract", error.issues.map(({ code, path }) => ({ code, path })));
    return "اطلاعات دریافتی کامل یا معتبر نیست. صفحه را تازه کنید؛ اگر مشکل ادامه داشت با پشتیبانی تماس بگیرید.";
  }
  const message = error instanceof Error ? error.message.trim() : "";
  if (message && message.length <= 350 && /[\u0600-\u06ff]/u.test(message) && !/[\[\]{}<>\r\n]/u.test(message)) return message;
  console.warn("[organizer] operation failed", { type: error instanceof Error ? error.name : typeof error });
  return fallback;
}
