"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState, type CSSProperties } from "react";

/**
 * Calm Japanese village / washi atmosphere:
 * soft mist hills + falling sakura petals (CSS only).
 */
export function WashiBackdrop({ className }: { className?: string }) {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden",
        className,
      )}
    >
      {/* Soft washi sky wash */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(255,214,224,0.45),transparent_55%),radial-gradient(ellipse_60%_40%_at_90%_20%,rgba(186,230,200,0.35),transparent_50%),radial-gradient(ellipse_50%_45%_at_10%_80%,rgba(167,210,220,0.3),transparent_55%)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(120,60,80,0.25),transparent_55%),radial-gradient(ellipse_60%_40%_at_90%_20%,rgba(40,80,60,0.3),transparent_50%),radial-gradient(ellipse_50%_45%_at_10%_80%,rgba(30,60,80,0.25),transparent_55%)]" />

      {/* Distant village hills silhouette */}
      <svg
        className="absolute bottom-0 left-0 w-[140%] min-w-[60rem] -translate-x-[12%] text-[color:var(--accent-2)] opacity-[0.14] dark:opacity-[0.22]"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        height="38%"
      >
        <path
          fill="currentColor"
          d="M0,224 L120,200 L220,230 L340,160 L420,190 L520,120 L640,170 L760,100 L880,150 L980,90 L1100,140 L1220,80 L1340,130 L1440,100 L1440,320 L0,320 Z"
        />
        {/* Tiny rooftop suggestion */}
        <path
          fill="currentColor"
          opacity="0.7"
          d="M980,180 L1010,150 L1040,180 Z M1010,180 V210 H990 V180"
        />
        <path
          fill="currentColor"
          opacity="0.55"
          d="M1180,160 L1215,125 L1250,160 Z M1215,160 V195 H1190 V160"
        />
      </svg>

      {/* Soft ground mist */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/70 to-transparent" />

      {/* Falling sakura / leaves */}
      {!reduceMotion
        ? Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="sakura-petal absolute top-[-10%] block"
              style={
                {
                  left: `${(i * 5.7 + 3) % 100}%`,
                  animationDelay: `${(i % 9) * 0.7}s`,
                  animationDuration: `${9 + (i % 6) * 1.4}s`,
                  "--petal-size": `${8 + (i % 5) * 2}px`,
                  "--petal-hue": i % 3 === 0 ? "340" : i % 3 === 1 ? "12" : "85",
                  opacity: 0.55 + (i % 4) * 0.08,
                } as CSSProperties
              }
            />
          ))
        : null}

      {/* Gentle lantern glow (cafe warmth) */}
      {!reduceMotion ? (
        <>
          <div className="absolute bottom-[18%] left-[12%] h-16 w-16 rounded-full bg-[radial-gradient(circle,rgba(255,196,140,0.35),transparent_70%)] blur-md animate-signal-pulse" />
          <div className="absolute bottom-[22%] right-[18%] h-20 w-20 rounded-full bg-[radial-gradient(circle,rgba(255,180,160,0.28),transparent_70%)] blur-md animate-signal-pulse [animation-delay:1.2s]" />
        </>
      ) : null}
    </div>
  );
}
