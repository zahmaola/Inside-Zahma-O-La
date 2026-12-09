"use client";

import type { ReactNode } from "react";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function PageTransitionInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <div
      key={`${pathname}?${searchParams.toString()}`}
      className="page-enter min-h-0"
    >
      {children}
    </div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <PageTransitionInner>{children}</PageTransitionInner>
    </Suspense>
  );
}
