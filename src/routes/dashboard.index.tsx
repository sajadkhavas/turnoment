import { SeasonArena } from "@/components/competitive/season-arena";
import { PlayerCompetitiveForm } from "@/components/dashboard/player-competitive-form";
import { CompetitiveRankPanel } from "@/components/competitive/rank-emblem";
import { PlayerProgression } from "@/components/dashboard/player-progression";
import { createFileRoute } from "@tanstack/react-router";
import { playerDashboardRepository } from "@/lib/dashboard-repository";
import {
  ChallengeProgressCard,
  CompetitiveSnapshotCards,
  NextActionCard,
  PlayerDashboardHeader,
  RatingTrend,
} from "@/components/dashboard/dashboard-overview";
import {
  AchievementsPreview,
  ChallengesPreview,
  MyTournamentsPreview,
  NextTournamentCard,
  NotificationsPreview,
  QuickActions,
  RecentMatches,
  RivalryPreviewCard,
  TeamPreview,
  UpcomingMatchCard,
} from "@/components/dashboard/dashboard-activity";
import { DashboardErrorState, DashboardSkeleton } from "@/components/dashboard/dashboard-states";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "نمای کلی داشبورد بازیکن — تورنو مچ" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  loader: () => playerDashboardRepository.getDashboard(),
  pendingComponent: DashboardSkeleton,
  errorComponent: () => <DashboardErrorState />,
  component: DashboardOverview,
});

function DashboardOverview() {
  const data = Route.useLoaderData();

  return (
    <div className="space-y-4">
      <PlayerDashboardHeader identity={data.identity} />
      <PlayerProgression
        key={data.identity.playerId}
        playerId={data.identity.playerId}
      />
      <NextActionCard action={data.nextAction} />
      <div className="grid gap-4 lg:grid-cols-2">
        <NextTournamentCard tournament={data.nextTournament} />
        <UpcomingMatchCard match={data.upcomingMatch} gamerTag={data.identity.gamerTag} />
      </div>
      <SeasonArena />
      <CompetitiveSnapshotCards snapshot={data.snapshot} />
      <PlayerCompetitiveForm
        key={data.identity.playerId}
        playerId={data.identity.playerId}
      />
      <CompetitiveRankPanel
        tournamentRating={data.snapshot.tournamentRating}
        challengeRating={data.snapshot.challengeRating}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <ChallengeProgressCard progress={data.challengeProgress} />
        <div className="lg:col-span-2">
          <RatingTrend history={data.snapshot.ratingHistory} />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <RecentMatches matches={data.recentMatches} />
        </div>
        <div className="xl:col-span-2">
          <NotificationsPreview notifications={data.notifications} />
        </div>
      </div>

      <MyTournamentsPreview tournaments={data.tournaments} />

      <div className="grid gap-4 lg:grid-cols-2">
        <ChallengesPreview
          challenges={data.challenges}
          unlocked={data.challengeProgress.unlocked}
          finalizedMatches={data.challengeProgress.finalizedMatches}
          requiredMatches={data.challengeProgress.requiredMatches}
        />
        <RivalryPreviewCard rivalry={data.rivalry} gamerTag={data.identity.gamerTag} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TeamPreview team={data.team} />
        <AchievementsPreview achievements={data.achievements} />
      </div>

      <QuickActions />
    </div>
  );
}
