export type ReviewEvent = {
  id: string;
  title: string;
  game: string;
  platform: string;
  status: "open" | "live" | "draft" | "completed" | "archived" | "cancelled";
  capacity: number;
  registered: number;
  startsAt: string;
  fee: number;
  prize: number;
};
export const statuses = {
  cancelled: "لغوشده",
  open: "ثبت‌نام باز",
  live: "در حال برگزاری",
  draft: "پیش‌نویس",
  completed: "پایان‌یافته",
  archived: "بایگانی",
};
export const navItems = [
  { key: "overview", label: "نمای کلی", path: "/dashboard/center" },
  { key: "tournaments", label: "مسابقه‌ها", path: "/dashboard/center/tournaments" },
  { key: "operations", label: "میز روز مسابقه", path: "/dashboard/center/operations" },
  { key: "participants", label: "بازیکنان و حضور", path: "/dashboard/center/participants" },
  { key: "finance", label: "مالی و اعتبارها", path: "/dashboard/center/finance" },
  { key: "performance", label: "عملکرد مرکز", path: "/dashboard/center/performance" },
  { key: "profile", label: "پروفایل مرکز", path: "/dashboard/center/profile" },
  { key: "equipment", label: "تجهیزات و ساعت کاری", path: "/dashboard/center/equipment" },
  { key: "staff", label: "همکاران و دسترسی‌ها", path: "/dashboard/center/staff" },
  { key: "settings", label: "تنظیمات و راهنما", path: "/dashboard/center/settings" },
] as const;
export function organizerHead(title: string) {
  const description = `${title} در فضای مدیریت مسابقات تورنو مچ؛ مدیریت مسابقات و اطلاعات مرکز.`;
  return {
    meta: [
      { title: `${title} | تورنو مچ` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | تورنو مچ` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  };
}
