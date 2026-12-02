import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Plus, Send, Sparkles, UserRoundPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ChallengeCreateDialog } from "@/components/dashboard/challenge-hub-create-dialog";
import { ChallengeAccessCard, ChallengeCard } from "@/components/dashboard/challenge-hub-card";
import {
  EmptyState,
  FilterChip,
  PageHeader,
  Pager,
  StatStrip,
} from "@/components/dashboard/dashboard-states";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/format";
import type {
  ChallengeCommand,
  ChallengeHubFilter,
  ChallengeHubPageData,
  ChallengeItem,
  ChallengeMutationAction,
  OpponentSearchAction,
  OpponentSearchRequest,
} from "@/lib/challenge-hub-contract";

const filters: Array<{ value: ChallengeHubFilter; label: string }> = [
  { value: "all", label: "همه" },
  { value: "incoming", label: "دعوت‌های دریافتی" },
  { value: "outgoing", label: "ارسال‌شده" },
  { value: "active", label: "فعال" },
  { value: "action-required", label: "نیازمند اقدام" },
  { value: "completed", label: "پایان‌یافته" },
];

type CreateDraft = { opponentPlayerId: string; gameId: string; formatId: string; note: string };
type ConfirmIntent = { item: ChallengeItem; command: "decline" | "cancel" } | null;

export function ChallengeHubPage({
  data,
  filter,
  pendingKey,
  mutationMessage,
  onFilterChange,
  onPageChange,
  onSearchOpponents,
  onCreate,
  onCommand,
}: {
  data: ChallengeHubPageData;
  filter: ChallengeHubFilter;
  pendingKey: string | null;
  mutationMessage: { tone: "success" | "error"; text: string } | null;
  onFilterChange: (value: ChallengeHubFilter) => void;
  onPageChange: (page: number) => void;
  onSearchOpponents: (request: OpponentSearchRequest) => Promise<OpponentSearchAction>;
  onCreate: (draft: CreateDraft) => Promise<ChallengeMutationAction | null>;
  onCommand: (item: ChallengeItem, command: ChallengeCommand) => void;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmIntent, setConfirmIntent] = useState<ConfirmIntent>(null);
  const hasAnyChallenges =
    data.summary.incoming + data.summary.outgoing + data.summary.active + data.summary.completed >
    0;

  return (
    <div data-challenge-arena="elite" className="min-w-0 space-y-3 sm:space-y-4">
      <div className="relative isolate overflow-hidden rounded-2xl border border-violet-400/20 bg-[#140e20] p-3 text-white sm:rounded-3xl sm:p-5">
        <div aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background: "radial-gradient(ellipse at 85% 0%, #7c3aed30, transparent 60%), radial-gradient(ellipse at 0% 100%, #0891b21a, transparent 55%)",
          }}
        />
        <p dir="ltr" className="mb-3 text-right text-[9px] font-black tracking-[.2em] text-violet-300">
          TOURNOMATCH / CHALLENGE ARENA
        </p>

      <PageHeader
        title="چالش‌های من"
        action={
          <Button
            size="sm"
            className="min-h-10 bg-violet-600 text-white hover:bg-violet-500"
            disabled={!data.access.canCreate || pendingKey !== null}
            onClick={() => setCreateOpen(true)}
          >
            <Plus aria-hidden="true" /> ایجاد چالش
          </Button>
        }
      />

        <p className="mt-3 text-[11px] leading-6 text-slate-300 sm:text-xs">
          حریف انتخاب کن، وارد رقابت مستقیم شو و با نتایج رسمی جایگاه رقابتی خودت را ارتقا بده.
        </p>
      </div>

      {mutationMessage ? (
        <div
          className={cn(
            "rounded-lg border px-3 py-2 text-[11px] font-bold leading-5",
            mutationMessage.tone === "success"
              ? "border-success/30 bg-success/8 text-success"
              : "border-destructive/30 bg-destructive/8 text-destructive",
          )}
          role="status"
          aria-live="polite"
        >
          {mutationMessage.text}
        </div>
      ) : null}

      <ChallengeAccessCard data={data} />

      <StatStrip
        columns={4}
        items={[
          { label: "دریافتی", value: toPersianDigits(data.summary.incoming), icon: UserRoundPlus },
          { label: "ارسال‌شده", value: toPersianDigits(data.summary.outgoing), icon: Send },
          {
            label: "فعال",
            value: toPersianDigits(data.summary.active),
            icon: Sparkles,
            tone: "bg-primary/10 text-primary",
          },
          {
            label: "پایان‌یافته",
            value: toPersianDigits(data.summary.completed),
            icon: CheckCircle2,
            tone: "bg-success/10 text-success",
          },
        ]}
      />

      <section className="rounded-2xl border border-border bg-card p-3" aria-labelledby="challenge-filters-title">
        <div className="flex items-center justify-between gap-3 px-1">
          <h2
            id="challenge-filters-title"
            className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            وضعیت چالش‌ها
          </h2>
          <span className="text-[11px] text-muted-foreground" aria-live="polite">
            {toPersianDigits(data.pagination.totalItems)} مورد
          </span>
        </div>
        <div
          className="mt-2.5 flex min-w-0 items-center gap-1.5 overflow-x-auto pb-1 [&>*]:shrink-0"
          aria-label="فیلتر وضعیت چالش‌ها"
        >
          {filters.map((item) => (
            <FilterChip
              key={item.value}
              active={filter === item.value}
              onClick={() => onFilterChange(item.value)}
            >
              {item.label}
            </FilterChip>
          ))}
        </div>
      </section>

      {data.items.length ? (
        <ul className="grid min-w-0 gap-2.5 xl:grid-cols-2">
          {data.items.map((item) => (
            <ChallengeCard
              key={item.challengeId}
              item={item}
              pendingKey={pendingKey}
              onCommand={onCommand}
              onConfirm={(target, command) => setConfirmIntent({ item: target, command })}
            />
          ))}
        </ul>
      ) : hasAnyChallenges ? (
        <EmptyState text="چالشی با این وضعیت پیدا نشد" />
      ) : data.access.canCreate ? (
        <EmptyState
          text="برای شروع، حریف را جست‌وجو کن و یک دعوت چالش بفرست"
          ctaLabel="ایجاد اولین چالش"
          onClickCta={() => setCreateOpen(true)}
        />
      ) : (
        <EmptyState text="پس از فعال‌سازی، دعوت‌ها و رقابت‌های مستقیم تو در این بخش نمایش داده می‌شوند." />
      )}

      {data.pagination.totalPages > 1 ? (
        <Pager
          onPrev={() => onPageChange(data.pagination.currentPage - 1)}
          onNext={() => onPageChange(data.pagination.currentPage + 1)}
          canPrev={data.pagination.currentPage > 1}
          canNext={data.pagination.currentPage < data.pagination.totalPages}
          status={
            <>
              صفحه {toPersianDigits(data.pagination.currentPage)} از{" "}
              {toPersianDigits(data.pagination.totalPages)}
            </>
          }
        />
      ) : null}

      <ChallengeCreateDialog
        data={data}
        open={createOpen}
        pending={pendingKey === "create"}
        onOpenChange={setCreateOpen}
        onSearchOpponents={onSearchOpponents}
        onCreate={onCreate}
      />

      <AlertDialog
        open={confirmIntent !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmIntent(null);
        }}
      >
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader className="text-right sm:text-right">
            <AlertDialogTitle>
              {confirmIntent?.command === "cancel" ? "لغو دعوت چالش؟" : "رد کردن دعوت چالش؟"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmIntent?.command === "cancel"
                ? "اگر دعوت را لغو کنی، حریف دیگر نمی‌تواند همین دعوت را بپذیرد."
                : "با رد کردن دعوت، این درخواست برای تو بسته می‌شود."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:space-x-0">
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmIntent) onCommand(confirmIntent.item, confirmIntent.command);
                setConfirmIntent(null);
              }}
            >
              {confirmIntent?.command === "cancel" ? "لغو دعوت" : "رد کردن دعوت"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SkeletonBar({ className }: { className: string }) {
  return <div className={cn("skeleton-shimmer rounded-xl", className)} />;
}

export function ChallengeHubSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-live="polite">
      <SkeletonBar className="h-24" />
      <SkeletonBar className="h-32" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonBar key={index} className="h-24" />
        ))}
      </div>
      <SkeletonBar className="h-24" />
      <div className="grid gap-4 xl:grid-cols-2">
        <SkeletonBar className="h-80" />
        <SkeletonBar className="h-80" />
      </div>
    </div>
  );
}

export function ChallengeHubErrorState() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <div className="grid place-items-center rounded-2xl border border-border bg-card p-10 text-center">
      <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
      <h2 className="mt-4 text-base font-black">اطلاعات چالش‌ها بارگذاری نشد</h2>
      <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
        اطلاعات فعلی در دسترس نیست. دوباره تلاش کن.
      </p>
      <Button
        className="mt-5 min-h-11"
        disabled={pending}
        onClick={() => {
          setPending(true);
          void router.invalidate({ sync: true }).finally(() => setPending(false));
        }}
      >
        {pending ? "در حال تلاش..." : "تلاش دوباره"}
      </Button>
    </div>
  );
}

