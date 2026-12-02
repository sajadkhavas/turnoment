import { ArenaHero, ArenaCrest } from "@/components/competitive/elite-arena-r103";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Crown,
  RotateCcw,
  ShieldCheck,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type {
  PlayerTeamMembership,
  PlayerTeamRole,
  PlayerTeamRosterMember,
  PlayerTeamsPageData,
} from "@/lib/player-teams-contract";
import { EmptyState, PageHeader, Pager, StatStrip } from "./dashboard-states";

const roleMeta: Record<PlayerTeamRole, { label: string; icon: LucideIcon; className: string }> = {
  captain: {
    label: "کاپیتان",
    icon: Crown,
    className: "border-primary/30 bg-primary/10 text-primary",
  },
  member: {
    label: "عضو",
    icon: ShieldCheck,
    className: "border-border bg-elevated text-muted-foreground",
  },
};

function MembershipCard({
  membership,
  active,
  onSelect,
}: {
  membership: PlayerTeamMembership;
  active: boolean;
  onSelect: () => void;
}) {
  const role = roleMeta[membership.role];
  const RoleIcon = role.icon;

  return (
    <button data-tm103-card="squad"
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className={`min-h-[72px] w-full rounded-xl border p-3 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        active ? "border-primary bg-primary/10" : "border-border bg-card hover:bg-elevated"
      }`}
    >

    <span className="tm103-squad-mark" aria-hidden="true">
      <ArenaCrest kind="squad" compact />
      SQUAD
    </span>
  

      <span className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block truncate text-sm font-black text-foreground">
            {membership.name}
          </span>
          <span className="mt-0.5 block text-[11px] font-bold text-muted-foreground">
            {membership.memberCount.toLocaleString("fa-IR")} عضو
          </span>
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${role.className}`}
        >
          <RoleIcon className="size-3" aria-hidden="true" />
          {role.label}
        </span>
      </span>
    </button>
  );
}

function RosterMemberRow({
  member,
  currentPlayerId,
}: {
  member: PlayerTeamRosterMember;
  currentPlayerId: string;
}) {
  const role = roleMeta[member.role];
  const RoleIcon = role.icon;
  const isCurrentPlayer = member.playerId === currentPlayerId;

  return (
    <li data-tm103-card="squad" className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-border bg-elevated/50 px-3 py-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground"
          aria-hidden="true"
        >
          <UserRound className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-black text-foreground" dir="ltr">
            {member.gamerTag}
          </p>
          <p className="text-[10px] font-bold text-muted-foreground">
            {isCurrentPlayer ? "حساب شما" : "عضو تیم"}
          </p>
        </div>
      </div>
      <span
        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${role.className}`}
      >
        <RoleIcon className="size-3" aria-hidden="true" />
        {role.label}
      </span>
    </li>
  );
}

export function PlayerTeamsPage({
  data,
  teamId,
  onTeamChange,
  onPageChange,
  onResetSelection,
}: {
  data: PlayerTeamsPageData;
  teamId?: string;
  onTeamChange: (teamId: string) => void;
  onPageChange: (page: number) => void;
  onResetSelection: () => void;
}) {
  const isEmpty = data.selectionState === "none";
  const isUnavailable = data.selectionState === "unavailable";
  const selectedTeam = data.selectedTeam;

  return (
    <div className="space-y-4">
      <ArenaHero kind="squad">
<PageHeader title="تیم‌های من" />
</ArenaHero>

      <div data-tm103-statstrip="true">
<StatStrip
        columns={3}
        items={[
          {
            label: "تیم‌های فعال",
            value: data.summary.totalTeams.toLocaleString("fa-IR"),
            icon: UsersRound,
          },
          {
            label: "کاپیتان",
            value: data.summary.captainOf.toLocaleString("fa-IR"),
            icon: Crown,
            tone: "bg-warning/10 text-warning",
          },
          {
            label: "عضو",
            value: data.summary.memberOf.toLocaleString("fa-IR"),
            icon: ShieldCheck,
            tone: "bg-elevated text-muted-foreground",
          },
        ]}
      />
</div>

      {isEmpty ? (
        <EmptyState text="وقتی عضویت تیمی برای حساب تو ثبت شود، نام تیم، نقش تو و فهرست اعضا اینجا می‌آید" />
      ) : (
        <>
          <section className="tile p-3" aria-labelledby="team-switcher-title">
            <h2
              id="team-switcher-title"
              className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              عضویت‌های تو
            </h2>
            <div className="mt-2.5 grid gap-2 md:grid-cols-2">
              {data.memberships.map((membership) => (
                <MembershipCard
                  key={membership.teamId}
                  membership={membership}
                  active={selectedTeam?.teamId === membership.teamId}
                  onSelect={() => onTeamChange(membership.teamId)}
                />
              ))}
            </div>
          </section>

          {isUnavailable ? (
            <section
              className="tile flex flex-wrap items-center justify-between gap-3 border-warning/30 bg-warning/8 p-3"
              role="status"
              aria-live="polite"
            >
              <div className="flex min-w-0 items-center gap-2">
                <AlertTriangle className="size-4 shrink-0 text-warning" aria-hidden="true" />
                <p className="min-w-0 text-xs font-bold">این انتخاب در عضویت‌های فعلی تو نیست.</p>
              </div>
              <button
                type="button"
                onClick={onResetSelection}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[11px] font-black hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                بازگشت به تیم‌های من
              </button>
            </section>
          ) : selectedTeam ? (
            <section className="tile overflow-hidden" aria-labelledby="selected-team-title">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h2 id="selected-team-title" className="truncate text-sm font-black sm:text-base">
                    {selectedTeam.name}
                  </h2>
                  {(() => {
                    const role = roleMeta[selectedTeam.currentPlayerRole];
                    const RoleIcon = role.icon;
                    return (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${role.className}`}
                      >
                        <RoleIcon className="size-3" aria-hidden="true" />
                        {role.label}
                      </span>
                    );
                  })()}
                </div>
                <span className="shrink-0 rounded-lg border border-border bg-elevated px-2.5 py-1 text-[11px] font-black">
                  {selectedTeam.memberCount.toLocaleString("fa-IR")} عضو
                </span>
              </div>

              <div className="p-3">
                <ul className="grid gap-1.5" aria-label={`اعضای تیم ${selectedTeam.name}`}>
                  {selectedTeam.roster.map((member) => (
                    <RosterMemberRow
                      key={member.playerId}
                      member={member}
                      currentPlayerId={data.player.playerId}
                    />
                  ))}
                </ul>

                {selectedTeam.rosterPagination.totalPages > 1 ? (
                  <div className="mt-3">
                    <Pager
                      onPrev={() => onPageChange(selectedTeam.rosterPagination.currentPage - 1)}
                      onNext={() => onPageChange(selectedTeam.rosterPagination.currentPage + 1)}
                      canPrev={selectedTeam.rosterPagination.currentPage > 1}
                      canNext={
                        selectedTeam.rosterPagination.currentPage <
                        selectedTeam.rosterPagination.totalPages
                      }
                      status={
                        <>
                          <ChevronRight className="me-1 inline-block size-3" aria-hidden="true" />
                          صفحه {selectedTeam.rosterPagination.currentPage.toLocaleString(
                            "fa-IR",
                          )}{" "}
                          از {selectedTeam.rosterPagination.totalPages.toLocaleString("fa-IR")}
                          <ChevronLeft className="ms-1 inline-block size-3" aria-hidden="true" />
                        </>
                      }
                    />
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}
        </>
      )}

      {teamId && data.selectionState === "selected" ? (
        <p className="sr-only" aria-live="polite">
          تیم انتخاب‌شده با موفقیت نمایش داده شد.
        </p>
      ) : null}
    </div>
  );
}

export function PlayerTeamsSkeleton() {
  return (
    <div
      className="space-y-5 sm:space-y-6"
      aria-busy="true"
      aria-label="در حال آماده‌سازی تیم‌های شما"
    >
      <div className="h-36 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-32 animate-pulse rounded-2xl border border-border bg-card" />
        ))}
      </div>
      <div className="h-40 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="h-[420px] animate-pulse rounded-2xl border border-border bg-card" />
    </div>
  );
}

export function PlayerTeamsErrorState() {
  return (
    <section
      className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center"
      role="alert"
    >
      <AlertTriangle className="mx-auto h-9 w-9 text-destructive" aria-hidden="true" />
      <h1 className="mt-4 text-lg font-black">نمایش تیم‌ها انجام نشد</h1>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-muted-foreground">
        برای دریافت دوباره اطلاعات، صفحه را تازه‌سازی کنید.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-black text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        تلاش دوباره
      </button>
    </section>
  );
}

