import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import {
  PlayerProfileErrorState,
  PlayerProfilePage,
  PlayerProfileSkeleton,
} from "@/components/dashboard/player-profile-page";
import { PlayerProfileSummary } from "@/components/dashboard/player-profile-summary";
import { playerProfileRepository } from "@/lib/player-profile-repository";

import { sanitizeRegisterRedirect } from "@/lib/register-auth-contract";

export const Route = createFileRoute("/dashboard/profile")({
  validateSearch: (search: Record<string, unknown>): { setup?: boolean; edit?: true; next?: string } => ({
    edit: search.edit === true || search.edit === "true" ? true : undefined,
    setup: search.setup === "1" || search.setup === 1 ? true : undefined,
    next: typeof search.next === "string" ? sanitizeRegisterRedirect(search.next) : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async () => {
    const result = await playerProfileRepository.getProfile();
    if (result.state !== "authenticated") {
      throw redirect({
        to: "/login",
        search: { redirect: "/dashboard/profile" },
      });
    }
    return result.player;
  },
  head: () => ({
    meta: [
      { title: "پروفایل بازیکن — تورنو مچ" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  pendingComponent: PlayerProfileSkeleton,
  errorComponent: PlayerProfileErrorState,
  component: PlayerProfileRoute,
});

function PlayerProfileRoute() {
  const { setup, next, edit } = Route.useSearch();
  const player = Route.useLoaderData();
  const navigate = useNavigate({ from: Route.fullPath });

  const needsSetup = player.profile.public_username === null
    || (typeof player.profile.public_username === "string" && !player.profile.display_name.trim());
  if (!edit && !setup && !needsSetup) return <PlayerProfileSummary player={player} />;

  return (
    <>
    <Link to="/dashboard/profile" search={{}} className="mb-4 inline-flex min-h-11 items-center text-sm text-primary">بازگشت به خلاصهٔ پروفایل</Link>
    <PlayerProfilePage
      initialPlayer={player}
      setupDestination={setup ? (next ?? "/dashboard") : undefined}
      repository={playerProfileRepository}
      onSessionExpired={() => {
        void navigate({
          to: "/login",
          search: { redirect: "/dashboard/profile" },
          replace: true,
        });
      }}
    />
    </>
  );
}
