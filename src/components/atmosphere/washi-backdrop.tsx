"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";

/**
 * Real photographic Japanese spring atmosphere (Kyoto sakura — Unsplash).
 * Slow cinematic drift + soft mist scrim so the Lumen UI stays readable.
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
      <div
        className={cn(
          "absolute inset-0 origin-center will-change-transform",
          !reduceMotion && "atmosphere-drift",
        )}
      >
        <Image
          src="/atmosphere/japan-sakura.jpg"
          alt=""
          fill
          priority={false}
          sizes="100vw"
          className="object-cover object-[center_35%] scale-110"
          quality={75}
        />
      </div>

      {/* Light mist — keeps photo real but quiet behind content */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,250,248,0.55)_0%,rgba(248,250,248,0.35)_40%,rgba(248,250,248,0.72)_100%)] dark:bg-[linear-gradient(180deg,rgba(8,10,12,0.72)_0%,rgba(8,10,12,0.55)_45%,rgba(8,10,12,0.82)_100%)]" />

      {/* Soft depth vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(8,10,12,0.18)_100%)] dark:bg-[radial-gradient(ellipse_at_center,transparent_10%,rgba(0,0,0,0.45)_100%)]" />

      {/* Ground fade into app canvas */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/80 to-transparent" />

      {/* Soft real-feeling pollen / petal dust — not cartoon shapes */}
      {!reduceMotion
        ? Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="atmosphere-mote absolute top-[-8%] block rounded-full"
              style={
                {
                  left: `${(i * 7.1 + 4) % 100}%`,
                  animationDelay: `${(i % 8) * 1.1}s`,
                  animationDuration: `${14 + (i % 5) * 2.2}s`,
                  "--mote-size": `${3 + (i % 4)}px`,
                  opacity: 0.25 + (i % 5) * 0.06,
                } as CSSProperties
              }
            />
          ))
        : null}
    </div>
  );
}
