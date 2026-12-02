import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, UserRound } from "lucide-react";
import { z } from "zod";
import { avatarSource } from "@/lib/player-avatar";

const responseSchema = z.object({
  items: z.array(z.object({ username: z.string(), gamerTag: z.string(), avatarUrl: z.string().nullish() })),
});

type Result = z.infer<typeof responseSchema>["items"];
type State = { query: string; items: Result } | { query: string; error: true };

export function PlayerSearch() {
  const [input, setInput] = useState("");
  const [state, setState] = useState<State>();
  const [attempt, setAttempt] = useState(0);
  const query = input.trim();

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const base = import.meta.env.VITE_API_BASE_URL?.trim() || window.location.origin;
        const url = new URL("/api/v1/players/search/", base);
        url.searchParams.set("q", query);
        const response = await fetch(url, { signal: controller.signal, credentials: "omit" });
        if (!response.ok) throw new Error("Player search unavailable");
        const { items } = responseSchema.parse(await response.json());
        if (!controller.signal.aborted) setState({ query, items });
      } catch {
        if (!controller.signal.aborted) setState({ query, error: true });
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, attempt]);

  const result = state?.query === query ? state : undefined;

  return (
    <section
      className="container mx-auto px-4 pt-5 text-start"
      aria-labelledby="player-search-title"
    >
      <div className="rounded-2xl border border-border bg-card p-4">
        <label
          id="player-search-title"
          htmlFor="player-search"
          className="flex items-center gap-2 text-sm font-bold"
        >
          <Search className="size-4 text-primary" aria-hidden="true" />
          جست‌وجوی بازیکن
        </label>
        <input
          id="player-search"
          type="search"
          value={input}
          maxLength={64}
          onChange={(event) => {
            setInput(event.target.value);
            if (event.target.value.trim() !== query) setState(undefined);
          }}
          placeholder="گیم‌تگ یا نام کاربری"
          className="mt-3 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
        <p className="mt-2 text-sm text-muted-foreground" role="status">
          {!query
            ? "با یک حرف از گیم‌تگ یا نام کاربری شروع کن."
            : !result
              ? "در حال جست‌وجو…"
              : "error" in result
                ? "جست‌وجو انجام نشد."
                : result.items.length
                  ? "پروفایل‌های عمومی پیدا شده"
                  : "پروفایل عمومی با این عبارت پیدا نشد."}
        </p>
        {result &&
          ("error" in result ? (
            <button
              type="button"
              className="mt-2 min-h-11 text-sm font-bold text-primary"
              onClick={() => {
                setState(undefined);
                setAttempt((n) => n + 1);
              }}
            >
              تلاش دوباره
            </button>
          ) : (
            <ul className="mt-2 divide-y divide-border">
              {result.items.map((player) => (
                <li key={player.username}>
                  <Link
                    to="/players/$username"
                    params={{ username: player.username }}
                    className="flex min-h-12 items-center gap-3 rounded-lg px-2 py-2 hover:bg-elevated focus-visible:outline-primary"
                  >
                    <SearchAvatar path={player.avatarUrl} />
                    <bdi className="break-all text-sm font-bold">{player.gamerTag}</bdi>
                    <bdi dir="ltr" className="break-all text-xs text-muted-foreground">
                      @{player.username}
                    </bdi>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
      </div>
    </section>
  );
}

function SearchAvatar({ path }: { path?: string | null }) {
  const src = avatarSource(path);
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-primary" aria-hidden="true">
      {src && failedSrc !== src ? (
        <img src={src} alt="" loading="lazy" className="size-full object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <UserRound className="size-5" />
      )}
    </span>
  );
}

