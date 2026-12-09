"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function RouteLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pending = useRef(false);
  const hideTimer = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    setProgress(100);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      setShown(false);
      setProgress(0);
    }, 180);
  }, [pathname, searchParams]);

  useEffect(() => {
    function start(href: string) {
      let next: URL;
      try {
        next = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (next.origin !== window.location.origin) return;
      if (next.pathname === window.location.pathname && next.search === window.location.search) {
        return;
      }

      pending.current = true;
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      setShown(true);
      setProgress(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setProgress(78));
      });
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) {
        return;
      }
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      start(href);
    }

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, []);

  return (
    <div
      className="route-progress-track print:hidden"
      aria-hidden
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={shown ? progress : 0}
    >
      <div
        className="route-progress-bar"
        style={{
          opacity: shown ? 1 : 0,
          transform: `scaleX(${progress / 100})`,
          transition:
            progress === 100
              ? "transform 140ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms ease"
              : "transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 80ms ease",
        }}
      />
    </div>
  );
}

export function RouteLoader() {
  return (
    <Suspense fallback={null}>
      <RouteLoaderInner />
    </Suspense>
  );
}
