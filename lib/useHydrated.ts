"use client";

import { useEffect, useState } from "react";

/**
 * True only after the first client-side mount. Persisted Zustand state
 * hydrates from localStorage on the client, so any component that renders
 * persisted values must wait for this to avoid SSR/client mismatch.
 */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
