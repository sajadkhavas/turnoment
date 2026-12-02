import { ArenaCrest } from "@/components/competitive/elite-arena-r103";
import { Link } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { useState } from "react";
import { safeTeamImage, type TeamCard } from "@/lib/public-teams";

export function TeamImage({ team }: { team: TeamCard }) {
  const src = safeTeamImage(team.image);
  const [failed, setFailed] = useState<string>();
  return src && failed !== src ? (
    <img src={src} alt="" width={64} height={64} loading="lazy" referrerPolicy="no-referrer"
      onError={() => setFailed(src)} className="size-16 shrink-0 rounded-2xl object-cover" />
  ) : (
    <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary">
      <Users aria-hidden="true" />
    </span>
  );
}

export function PublicTeamCard({ team }: { team: TeamCard }) {
  return (
    <Link
      to="/teams/$id"
      params={{ id: team.id }}
      search={{ page: 1 }}
      data-tm103-card="directory"
      className="tm103-public-team group block min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
    >
      <div className="flex min-w-0 items-center gap-3">
        <TeamImage team={team}/>

        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-black sm:text-lg">
            {team.name}
          </p>
          <p className="mt-1 break-words text-[11px] text-muted-foreground">
            {team.center.name}
          </p>
        </div>

        <ArenaCrest kind="directory" compact/>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="tm103-team-metric">
          <span>سطح تیم</span>
          <strong>{team.level.toLocaleString("fa-IR")}</strong>
        </div>

        <div className="tm103-team-metric">
          <span>برد ثبت‌شده</span>
          <strong>{team.wins.toLocaleString("fa-IR")}</strong>
        </div>
      </div>

      <div className="tm103-team-footer">
        <span>TEAM PROFILE</span>
        <span>مشاهده تیم ←</span>
      </div>
    </Link>
  );
}
