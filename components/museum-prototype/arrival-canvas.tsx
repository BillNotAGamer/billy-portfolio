"use client";

import { useEffect, useRef, useState } from "react";

export function ArrivalCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    if (new URLSearchParams(window.location.search).has("semantic")) return;
    import("./folio-scene")
      .then(({ mountFolio }) => {
        if (disposed || !host.current) return;
        try {
          cleanup = mountFolio(
            host.current,
            () => setStatus("ready"),
            () => setStatus("fallback"),
          );
        } catch {
          setStatus("fallback");
        }
      })
      .catch(() => {
        if (!disposed) setStatus("fallback");
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);
  return (
    <div style={{ width: "100%", height: "100%" }} data-arrival-render={status}>
      <div
        ref={host}
        aria-hidden="true"
        style={{ width: "100%", height: "100%" }}
      />
      {status !== "ready" ? (
        <div
          aria-label="Conceptual Folio Core: layered mineral leaves, glass and a red structural spine"
          role="img"
          style={{
            position: "absolute",
            inset: "15% 15% 12% 26%",
            perspective: 700,
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                inset: `${i * 5}% ${i * 7}% ${i * 3}% ${i * 10}%`,
                border: "1px solid #a99c85",
                background: i === 2 ? "#a93c25" : "#dfd2ba",
                transform: `rotateY(-25deg) translateZ(${i * 25}px)`,
                boxShadow: "20px 30px 35px #53432b35",
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
