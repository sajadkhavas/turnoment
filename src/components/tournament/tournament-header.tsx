import { BrandLogo } from "@/components/brand-logo";
import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  Gamepad2,
  House,
  LogIn,
  MapPin,
  Medal,
  Menu,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { avatarSource } from "@/lib/player-avatar";
import { useAccountNavigation } from "@/lib/use-account-navigation";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const nav = [
  { to: "/", label: "خانه", icon: House },
  { to: "/tournaments", label: "مسابقات", icon: Trophy },
  { to: "/games", label: "بازی‌ها", icon: Gamepad2 },
  { to: "/centers", label: "گیم‌نت‌ها", icon: MapPin },
  { to: "/teams", label: "تیم‌ها", icon: Users },
  { to: "/ranking", label: "رتبه‌بندی", icon: Medal },
  { to: "/host", label: "میزبان شو", icon: Users },
] as const;

export function TournamentHeader() {
  const [open, setOpen] = useState(false);
  const { label: accountLabel, avatarUrl, ...accountLink } = useAccountNavigation();
  const photo = avatarSource(avatarUrl);
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const accountPhoto = photo && photo !== failedPhoto ? (
    <img src={photo} alt="" width={32} height={32}
      className="size-8 shrink-0 rounded-full object-cover"
      onError={() => setFailedPhoto(photo)} />
  ) : null;

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="h-[2px] w-full rgb-strip" />

      {/* Mobile header */}
      <div className="grid h-16 grid-cols-[minmax(0,1fr)_minmax(0,9.5rem)_minmax(0,1fr)] items-center gap-1.5 border-b border-white/5 px-3 lg:hidden" dir="ltr">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label="باز کردن منو"
              className="grid h-11 w-11 justify-self-start place-items-center rounded-2xl border border-white/10 bg-surface/80 shadow-lg backdrop-blur-xl transition-all hover:border-primary/40 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Menu className="h-5 w-5" />
            </button>
          </DialogTrigger>

          <DialogContent
            dir="rtl"
            className="left-0 top-0 h-dvh w-[86vw] max-w-[360px] translate-x-0 translate-y-0 overflow-hidden rounded-none border-y-0 border-l-0 border-r border-primary/20 bg-background/95 p-0 shadow-[0_0_80px_rgba(124,58,237,0.18)] backdrop-blur-2xl sm:max-w-[360px] sm:rounded-none [&>button]:hidden"
          >
            <DialogTitle className="sr-only">منوی اصلی تورنو مچ</DialogTitle>

            <DialogDescription className="sr-only">
              دسترسی به بخش‌های اصلی پلتفرم تورنو مچ
            </DialogDescription>

            <div className="relative border-b border-white/10 px-5 pb-5 pt-6">
              <div className="absolute inset-0 bg-gradient-to-bl from-primary/15 via-transparent to-secondary/10" />

              <div className="relative flex items-center justify-between">
                <BrandLogo />

                <DialogClose asChild>
                  <button
                    type="button"
                    aria-label="بستن منو"
                    className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-background/60 transition-colors hover:bg-white/10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </DialogClose>
              </div>

              <p className="relative mt-4 text-xs leading-6 text-muted-foreground">
                مسابقات حضوری، گیم‌نت‌ها و مسیر رقابت بازیکنان
              </p>
            </div>

            <nav className="flex flex-col gap-1.5 p-4">
              {nav.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="group flex min-h-14 items-center gap-3 rounded-2xl border border-transparent px-3 text-sm font-medium text-muted-foreground transition-all hover:border-white/10 hover:bg-white/[0.04] hover:text-foreground"
                    activeProps={{
                      className: "border-primary/20 bg-primary/10 text-primary",
                    }}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-surface/80 transition-colors group-hover:border-primary/30 group-hover:bg-primary/10">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>

                    <span className="flex-1">{item.label}</span>

                    <ChevronLeft className="h-4 w-4 opacity-40" />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-white/10 p-4">
              <Link
                {...accountLink}
                preload={false}
                onClick={() => setOpen(false)}
                className={accountPhoto ? "flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 font-black !min-h-11 !min-w-11 !px-1 justify-center text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary" : "flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-primary to-secondary px-4 text-sm font-black text-white shadow-[0_10px_30px_rgba(124,58,237,0.25)]"}
              >
                {!accountPhoto && <LogIn className="h-4 w-4" />}
                <span className="inline-flex items-center gap-1.5">{accountPhoto ? <span className="flex flex-col items-center gap-0.5">{accountPhoto}<span className="whitespace-nowrap text-[10px] font-medium leading-3">{accountLabel}</span></span> : accountLabel}</span>
              </Link>
            </div>
          </DialogContent>
        </Dialog>

        {/* centered logo */}
        <Link
          to="/"
          aria-label="تورنو مچ — خانه"
          className="flex min-w-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <BrandLogo compact />
        </Link>

        {/* right CTA */}
        <Link
          {...accountLink}
          preload={false}
          dir="rtl"
          className={accountPhoto ? "inline-flex min-h-11 max-w-full items-center justify-self-end rounded-xl px-2 font-black transition-transform active:scale-95 max-[360px]:px-2 !min-h-11 !min-w-11 !px-1 justify-center text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary" : "inline-flex min-h-11 max-w-full items-center justify-self-end rounded-xl bg-primary px-2 text-[11px] font-black text-primary-foreground shadow-[0_8px_25px_rgba(124,58,237,0.25)] transition-transform active:scale-95 max-[360px]:px-2"}
        >
          <span className="inline-flex items-center gap-1.5">{accountPhoto ? <span className="flex flex-col items-center gap-0.5">{accountPhoto}<span className="whitespace-nowrap text-[10px] font-medium leading-3">{accountLabel}</span></span> : accountLabel}</span>
        </Link>
      </div>

      {/* Desktop header */}
      <div className="container mx-auto hidden h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 lg:grid">
        <Link
          to="/"
          aria-label="تورنو مچ — خانه"
          className="flex min-w-0 shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BrandLogo />
        </Link>

        <nav className="flex items-center justify-center gap-1" aria-label="ناوبری اصلی">
          {nav.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            {...accountLink}
            preload={false}
            className={accountPhoto ? "inline-flex min-h-10 items-center rounded-lg px-4 font-bold transition-all !min-h-11 !min-w-11 !px-1 justify-center text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary" : "inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition-all hover:glow-violet-strong"}
          >
            <span className="inline-flex items-center gap-1.5">{accountPhoto ? <span className="flex flex-col items-center gap-0.5">{accountPhoto}<span className="whitespace-nowrap text-[10px] font-medium leading-3">{accountLabel}</span></span> : accountLabel}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

