/** Tournomatch emblem and wordmark from the approved brand artwork. */
export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span dir="ltr" className={compact ? "inline-flex min-w-0 max-w-full items-center gap-1" : "inline-flex shrink-0 items-center gap-1.5"}>
      <img
        src="/brand/tournomatch-app-v4-192.png"
        alt=""
        width={48}
        height={48}
        className={compact ? "size-8 shrink-0 rounded object-contain" : "size-12 rounded-lg object-contain"}
      />
      <img
        src="/brand/tournomatch-wordmark.webp"
        alt="تورنو مچ — Tournomatch"
        width={646}
        height={155}
        className={compact ? "h-auto w-[7rem] min-w-0" : "h-8 w-auto"}
      />
    </span>
  );
}

