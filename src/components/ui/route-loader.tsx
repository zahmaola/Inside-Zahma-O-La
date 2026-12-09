"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SHOW_AFTER_MS = 140;

function headersOf(init?: RequestInit) {
  return new Headers(init?.headers);
}

function isPrefetch(headers: Headers) {
  return (
    headers.get("next-router-prefetch") === "1" ||
    headers.get("purpose") === "prefetch" ||
    headers.get("x-nextjs-data") === "prefetch"
  );
}

function isAppNavigation(input: RequestInfo | URL, init?: RequestInit) {
  const headers = headersOf(init);
  if (isPrefetch(headers)) return false;
  if (headers.get("rsc") === "1") return true;
  if (headers.has("next-router-state-tree") || headers.has("next-url")) return true;

  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  return url.includes("_rsc=");
}

function RouteLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const inflight = useRef(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    inflight.current = 0;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setVisible(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    const originalFetch = window.fetch.bind(window);

    function start() {
      inflight.current += 1;
      if (inflight.current === 1 && !timer.current) {
        timer.current = window.setTimeout(() => {
          if (inflight.current > 0) setVisible(true);
        }, SHOW_AFTER_MS);
      }
    }

    function stop() {
      inflight.current = Math.max(0, inflight.current - 1);
      if (inflight.current === 0) {
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
          timer.current = null;
          setVisible(false);
        }, 80);
      }
    }

    window.fetch = async (input, init) => {
      const track = isAppNavigation(input, init);
      if (track) start();
      try {
        return await originalFetch(input, init);
      } finally {
        if (track) stop();
      }
    };

    return () => {
      window.fetch = originalFetch;
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/35 backdrop-blur-md print:hidden"
      aria-live="polite"
      aria-busy="true"
      role="status"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/50 shadow-2xl">
        <span className="route-spinner h-6 w-6 rounded-full" />
      </div>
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
