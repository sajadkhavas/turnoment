import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";

import { PwaInstallPrompt } from "../components/pwa-install-prompt";
import { TournamentLayout } from "../components/tournament/tournament-layout";
import { useLenis } from "../lib/use-lenis";

function NotFoundComponent() {
  return (
    <TournamentLayout>
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="font-mono-num text-7xl font-black text-gradient">
          ۴۰۴
        </div>

        <h1 className="mt-4 text-xl font-bold">صفحه‌ای پیدا نشد</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          این آدرس در تورنو مچ وجود ندارد یا دیگر بخشی از پلتفرم مسابقات نیست.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:glow-violet-strong"
        >
          بازگشت به خانه
        </Link>
      </div>
    </TournamentLayout>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const normalizedError =
    error instanceof Error ? error : new Error(String(error));

  console.error(normalizedError);

  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          صفحه بارگذاری نشد
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          مشکلی پیش آمده. لطفاً دوباره تلاش کنید.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            تلاش دوباره
          </button>

          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-bold text-foreground transition-colors hover:bg-accent"
          >
            بازگشت به خانه
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        name: "theme-color",
        content: "#12003f",
      },
      {
        title: "تورنو مچ | Tournomatch — مسابقات حضوری گیمینگ",
      },
      {
        name: "description",
        content:
          "تورنو مچ برای پیدا کردن مسابقات حضوری گیمینگ، بررسی مراکز میزبان و دنبال کردن رقابت و رتبه‌بندی بازیکنان است.",
      },
      {
        property: "og:title",
        content: "تورنو مچ",
      },
      {
        property: "og:description",
        content:
          "مسابقات حضوری گیمینگ، مراکز میزبان و مسیر رقابت بازیکنان.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        property: "og:site_name",
        content: "تورنو مچ",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
      {
        name: "apple-mobile-web-app-capable",
        content: "yes",
      },
      {
        name: "apple-mobile-web-app-status-bar-style",
        content: "black-translucent",
      },
      {
        name: "apple-mobile-web-app-title",
        content: "تورنو مچ",
      },
      {
        name: "mobile-web-app-capable",
        content: "yes",
      },
    ],

    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "icon",
        href: "/favicon.ico?v=trophy",
        sizes: "any",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: "/favicon-32x32.png?v=trophy",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "16x16",
        href: "/favicon-16x16.png?v=trophy",
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "/apple-touch-icon.png",
      },
      {
        rel: "manifest",
        href: "/site.webmanifest",
      },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800;900&family=Rajdhani:wght@500;600;700&display=swap",
      },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className="dark">
      <head>
        <HeadContent />
      </head>

      <body>
        {children}

        <PwaInstallPrompt />

        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Native scrolling keeps the organizer workspace and dialogs responsive.

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}