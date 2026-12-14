import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useLocation,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "@/lib/cart";
import { SiteHeader as Header, SiteFooter as Footer } from "@/components/experience/SiteChrome";
import { HomeMarquee, HomeFooter } from "@/components/experience/HomeChrome";
import { BasketProvider } from "@/reference/context/BasketContext";
import { Toaster } from "sonner";
import referenceUtilities from "../reference-utilities.css?url";
import referenceBase from "../reference-base.css?url";
import referenceFonts from "../reference-fonts.css?url";
import referenceEditorial from "../reference-editorial.css?url";
import experienceCss from "../experience.css?url";
import heroCss from "../hero.css?url";
import storefrontCss from "../storefront.css?url";
import homeLayoutCss from "../home-layout.css?url";
import productPageCss from "../product-page.css?url";
import alcoveExperimentCss from "../alcove-experiment.css?url";
import mobileCss from "../mobile.css?url";
import siteNavigationCss from "../site-navigation.css?url";
import publicPagesCss from "../public-pages.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Timber Acoustics" },
      { name: "description", content: "Wood acoustic treatment for studios and spaces." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "stylesheet", href: referenceFonts },
      { rel: "stylesheet", href: referenceUtilities },
      { rel: "stylesheet", href: referenceBase },
      { rel: "stylesheet", href: referenceEditorial },
      { rel: "stylesheet", href: experienceCss },
      { rel: "stylesheet", href: heroCss },
      { rel: "stylesheet", href: storefrontCss },
      { rel: "stylesheet", href: homeLayoutCss },
      { rel: "stylesheet", href: productPageCss },
      { rel: "stylesheet", href: alcoveExperimentCss },
      { rel: "stylesheet", href: mobileCss },
      { rel: "stylesheet", href: siteNavigationCss },
      { rel: "stylesheet", href: publicPagesCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "icon", href: "/favicon.ico?v=2", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="ta-experience">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isHome = useLocation({ select: (location) => location.pathname === "/" });

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <CartProvider>
          <BasketProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-foreground focus:p-3 focus:text-background"
            >
              Skip to content
            </a>
            {isHome && <HomeMarquee />}
            <Header />
            <main id="main">
              <Outlet />
            </main>
            {isHome ? <HomeFooter /> : <Footer />}
            <Toaster position="bottom-right" richColors closeButton />
          </BasketProvider>
        </CartProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
