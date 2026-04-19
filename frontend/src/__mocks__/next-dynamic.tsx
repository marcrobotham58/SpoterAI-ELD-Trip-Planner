import type { ComponentType } from "react";
import RouteMapClient from "@/components/RouteMap/RouteMapClient";

/**
 * Jest only (`moduleNameMapper`: `^next/dynamic$` → this file).
 *
 * Production `RouteMap` is the only caller of `next/dynamic` here. Resolving that
 * import synchronously avoids Next Loadable, React.lazy/Suspense, and follow-up
 * state updates that trigger act() / "suspended resource" warnings in tests.
 */
export default function dynamic(
  _importFn: () => Promise<{ default: ComponentType<unknown> }>,
  _options?: { ssr?: boolean; loading?: () => React.ReactNode }
): ComponentType<unknown> {
  return RouteMapClient;
}
