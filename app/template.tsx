"use client";

/**
 * Re-mounts on every route change, so the wrapper's entrance animation plays
 * as a page transition. Keeps the app-shell flex layout intact.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="cq-page flex flex-1 flex-col">{children}</div>;
}
