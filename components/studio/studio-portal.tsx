"use client";

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  clearStudioThresholdStart,
  startStudioThreshold,
  STUDIO_HANDOFF_LIMIT_MS,
  subscribeStudioPortal,
  type StudioPortalRequest,
} from "@/lib/studio/portal";
import styles from "./studio-portal.module.css";

const Threshold = lazy(() =>
  import("./immersive/studio-threshold").then((module) => ({
    default: module.StudioThreshold,
  })),
);

export function StudioPortalHost() {
  const router = useRouter();
  const pathname = usePathname();
  const [active, setActive] = useState<
    (StudioPortalRequest & { origin: string }) | null
  >(null);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback((interrupted: boolean) => {
    if (pending.current !== null) clearTimeout(pending.current);
    pending.current = null;
    if (interrupted) clearStudioThresholdStart();
    setActive(null);
  }, []);

  useEffect(
    () =>
      subscribeStudioPortal((request) => {
        if (pending.current !== null) return true;
        startStudioThreshold(request.locale);
        setActive({ ...request, origin: pathname });
        pending.current = setTimeout(
          () => reset(true),
          STUDIO_HANDOFF_LIMIT_MS,
        );
        router.push(request.href);
        return true;
      }),
    [pathname, reset, router],
  );

  useEffect(() => {
    if (!active || active.origin === pathname) return;
    const frame = requestAnimationFrame(() => reset(pathname !== active.href));
    return () => cancelAnimationFrame(frame);
  }, [active, pathname, reset]);

  useEffect(() => {
    const interrupt = () => reset(true);
    addEventListener("popstate", interrupt);
    return () => {
      removeEventListener("popstate", interrupt);
      if (pending.current !== null) clearTimeout(pending.current);
    };
  }, [reset]);

  if (!active || active.origin !== pathname) return null;
  return (
    <div className={styles.portal} data-studio-portal aria-hidden="true">
      <Suspense fallback={null}>
        <Threshold locale={active.locale} crossing />
      </Suspense>
    </div>
  );
}
