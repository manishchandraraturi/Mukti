import { useEffect, useState, type JSX, type ReactNode } from "react";

import { Banner } from "../components/Banner";
import { fetchHealth, type HealthResponse } from "../lib/api/health";
import { HealthFooter } from "./HealthFooter";
import { TopBar } from "./TopBar";

const BANNER_STORAGE_KEY = "mukti.banner.dismissed";

export interface AppShellProps {
  children: ReactNode;
}

function readBannerDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(BANNER_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function AppShell({ children }: AppShellProps): JSX.Element {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() => readBannerDismissed());

  useEffect(() => {
    const controller = new AbortController();
    void fetchHealth(controller.signal).then((result) => {
      if (!controller.signal.aborted) {
        setHealth(result);
      }
    });
    return () => controller.abort();
  }, []);

  function handleDismissBanner(): void {
    setBannerDismissed(true);
    try {
      window.sessionStorage.setItem(BANNER_STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures in restricted browser contexts.
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-paper text-ink-900">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="mukti-orb-halo absolute -left-24 -top-24 h-80 w-80 rounded-pill" />
        <div className="mukti-orb-saffron absolute -bottom-28 -right-24 h-96 w-96 rounded-pill" />
      </div>
      <div className="relative z-10 flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-saffron-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-on-accent focus:outline focus:outline-2 focus:outline-feedback-focus focus:outline-offset-2"
        >
          Skip to main content
        </a>
        <TopBar demoMode={health?.demo_mode ?? false} />
        {!bannerDismissed ? <Banner onDismiss={handleDismissBanner} /> : null}
        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-content flex-1 px-4 py-6 focus:outline-none md:px-6">
          {children}
        </main>
        <HealthFooter health={health} />
      </div>
    </div>
  );
}
