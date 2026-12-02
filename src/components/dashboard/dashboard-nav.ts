import type { LinkProps } from "@tanstack/react-router";
import {
  LayoutDashboard,
  UserRound,
  Trophy,
  Swords,
  Flame,
  Users,
  Medal,
  Bell,
  Settings,
  Gamepad2,
  type LucideIcon,
} from "lucide-react";

export interface DashboardNavItem {
  to: LinkProps["to"];
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const dashboardNav: DashboardNavItem[] = [
  { to: "/dashboard", label: "نمای کلی", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/tournaments", label: "مسابقات من", icon: Trophy },
  { to: "/dashboard/matches", label: "بازی‌های من", icon: Gamepad2 },
  { to: "/dashboard/challenges", label: "چالش‌ها", icon: Swords },
  { to: "/dashboard/profile", label: "پروفایل من", icon: UserRound },
  { to: "/dashboard/rivalries", label: "رقابت‌ها", icon: Flame },
  { to: "/dashboard/teams", label: "تیم‌ها", icon: Users },
  { to: "/dashboard/achievements", label: "دستاوردها", icon: Medal },
  { to: "/dashboard/notifications", label: "اعلان‌ها", icon: Bell },
  { to: "/dashboard/center", label: "پنل گیم‌نت", icon: Gamepad2 },
  { to: "/dashboard/prizes", label: "جوایز و رسیدها", icon: Medal },
  { to: "/dashboard/hosting", label: "درخواست میزبانی", icon: Gamepad2 },
  { to: "/dashboard/settings", label: "تنظیمات", icon: Settings },
];

