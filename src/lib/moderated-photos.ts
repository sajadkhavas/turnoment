import { z } from "zod";

export const moderatedPhotoSchema = z.object({
  id: z.string().uuid(),
  purpose: z.enum(["cover", "gallery", "avatar"]),
  position: z.number().int().min(0).max(7),
  state: z.enum(["pending", "approved", "rejected", "withdrawn", "superseded"]),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  byteSize: z.number().int().nonnegative(),
  createdAt: z.string().datetime({ offset: true }),
  reviewNote: z.string(),
  subject: z.string(),
  previewUrl: z
    .string()
    .regex(/^\/api\/v1\/media\/photos\/[a-f0-9-]+\/image\/$/)
    .nullable(),
  canReview: z.boolean(),
});
export const moderatedPhotoListSchema = z.object({ items: z.array(moderatedPhotoSchema).max(100) });
export type ModeratedPhoto = z.infer<typeof moderatedPhotoSchema>;

export const photoStateLabels: Record<ModeratedPhoto["state"], string> = {
  pending: "در انتظار تأیید مدیریت",
  approved: "تأیید و منتشرشده",
  rejected: "ردشده",
  withdrawn: "حذف‌شده",
  superseded: "جایگزین‌شده",
};
export const photoPurposeLabels = {
  cover: "تصویر اصلی گیم‌نت",
  gallery: "گالری گیم‌نت",
  avatar: "عکس پروفایل",
};
export function validatePhotoFile(file: File | null): string | null {
  if (!file) return "یک تصویر انتخاب کن.";
  if (!file.size || file.size > 5 * 1024 * 1024)
    return "حجم هر تصویر باید بین یک بایت و ۵ مگابایت باشد.";
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
    return "فقط تصویر PNG، JPEG یا WebP انتخاب کن.";
  return null;
}

