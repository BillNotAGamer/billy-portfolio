"use client";
import { useEffect, useRef, useState } from "react";
import type { CameraProfile } from "@/lib/museum/camera-path";
import type { PreviewHandle } from "./camera-preview";
import styles from "./camera-check.module.css";
export function CameraCheck({
  profile,
  locale,
}: {
  profile: CameraProfile;
  locale: "en" | "vi";
}) {
  const host = useRef<HTMLDivElement>(null);
  const steps = useRef<HTMLDivElement>(null);
  const handle = useRef<PreviewHandle | null>(null);
  const [status, setStatus] = useState("idle");
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const progress = () => {
      const r = steps.current?.getBoundingClientRect();
      if (r)
        handle.current?.progress(-r.top / Math.max(1, r.height - innerHeight));
    };
    const fallback = () => {
      if (active) setStatus("fallback");
    };
    import("./camera-preview")
      .then(({ mountCameraPreview }) => {
        if (!active || !host.current) return;
        return mountCameraPreview(
          host.current,
          profile,
          controller.signal,
          fallback,
        ).then((mounted) => {
          if (!active) {
            mounted.dispose();
            return;
          }
          handle.current = mounted;
          setStatus("ready");
          progress();
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) fallback();
      });
    addEventListener("scroll", progress, { passive: true });
    addEventListener("resize", progress);
    return () => {
      active = false;
      controller.abort();
      handle.current?.dispose();
      handle.current = null;
      removeEventListener("scroll", progress);
      removeEventListener("resize", progress);
    };
  }, [profile]);
  const vi = locale === "vi";
  const labels = vi
    ? ["B?t ??u", "Ti?p c?n", "Ng??ng tham chi?u", "K?t th?c"]
    : ["Start", "Approach", "Threshold sample", "End"];
  return (
    <main className={styles.main}>
      <header>
        <a href={`/${locale}/work`}>
          {vi ? "H? s? chuy?n m?n" : "Professional Archive"}
        </a>
        <h1>{vi ? "Ki?m tra h? th?ng camera" : "Camera engineering check"}</h1>
        <p>
          {profile.toUpperCase()} -{" "}
          {vi
            ? "D? li?u k? thu?t tham chi?u. ??y kh?ng ph?i thi?t k? b?o t?ng ?? duy?t."
            : "Technical reference fixture. This is not an approved museum design."}
        </p>
        <nav aria-label={vi ? "C?c m?c camera" : "Camera checkpoints"}>
          {labels.map((label, i) => (
            <a key={label} href={`#step-${i}`}>
              {label}
            </a>
          ))}
        </nav>
      </header>
      <div className={styles.stage}>
        <aside
          className={styles.preview}
          aria-label={vi ? "Ki?m tra WebGL" : "WebGL diagnostic"}
        >
          <div
            ref={host}
            className={styles.canvas}
            data-camera-preview
            data-state={status}
          />
          <p role="status">
            {status === "ready"
              ? vi
                ? "Camera s?n s?ng."
                : "Camera ready."
              : vi
                ? "N?i dung HTML v?n s? d?ng ???c khi WebGL kh?ng kh? d?ng."
                : "HTML checkpoints remain available when WebGL is unavailable."}
          </p>
          <button
            type="button"
            disabled={status !== "ready"}
            onClick={() => {
              handle.current?.dispose();
              setStatus("stopped");
            }}
          >
            {vi ? "D?ng tr?nh k?t xu?t" : "Stop renderer"}
          </button>
        </aside>
        <div ref={steps} className={styles.steps}>
          {labels.map((label, i) => (
            <section key={label} id={`step-${i}`} tabIndex={-1}>
              <h2>{label}</h2>
              <p>
                {vi
                  ? "Cu?n trang ho?c d?ng li?n k?t b?n ph?m ?? ki?m tra camera. H?nh h?c ch? l? l??i ch?n ?o?n."
                  : "Scroll normally or use the keyboard checkpoint links to test the camera. Geometry is a diagnostic grid only."}
              </p>
            </section>
          ))}
        </div>
      </div>
      <noscript>
        {vi
          ? "JavaScript ?? t?t. S? d?ng c?c m?c HTML v? li?n k?t H? s?."
          : "JavaScript is disabled. Use the HTML checkpoints and Archive link."}
      </noscript>
    </main>
  );
}
