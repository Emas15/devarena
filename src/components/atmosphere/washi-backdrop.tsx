"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import {
  type CSSProperties,
  useEffect,
  useState,
} from "react";

type AtmosphereProfile = "full" | "lite";

function detectProfile(): AtmosphereProfile {
  if (typeof window === "undefined") return "lite";

  const constrainedViewport = window.matchMedia(
    "(max-width: 1366px), (hover: none), (pointer: coarse)",
  ).matches;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const lowMem =
    typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  const lowCpu =
    typeof nav.hardwareConcurrency === "number" &&
    nav.hardwareConcurrency <= 4;
  const saveData = Boolean(nav.connection?.saveData);

  return constrainedViewport || lowMem || lowCpu || saveData
    ? "lite"
    : "full";
}

/**
 * Always-looping cozy anime cafe — steam, lamps, rain, dust.
 * Lite profile for laptops/tablets/phones: fewer layers, no filter
 * thrash, opacity-only pulses so motion stays smooth.
 */
export function WashiBackdrop({ className }: { className?: string }) {
  const [profile, setProfile] = useState<AtmosphereProfile>("lite");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const apply = () => setProfile(detectProfile());
    apply();

    const mq = window.matchMedia(
      "(max-width: 1366px), (hover: none), (pointer: coarse)",
    );
    mq.addEventListener("change", apply);

    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      mq.removeEventListener("change", apply);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const lite = profile === "lite";
  const steamCount = lite ? 3 : 9;
  const dustCount = lite ? 5 : 16;
  const rainCount = lite ? 5 : 12;
  const twinkleCount = lite ? 3 : 8;

  return (
    <div
      aria-hidden
      className={cn(
        /* top/left/width/height (not inset) — more stable on mobile chrome resize */
        "pointer-events-none fixed left-0 top-0 z-0 h-[100dvh] w-full overflow-hidden cafe-atmosphere",
        lite && "cafe-atmosphere--lite",
        paused && "cafe-atmosphere--paused",
        className,
      )}
    >
      <div className="cafe-kenburns absolute inset-0 origin-center will-change-auto">
        <Image
          src="/atmosphere/anime-cafe.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="cafe-warmth object-cover object-center opacity-45 dark:opacity-55"
          quality={lite ? 55 : 75}
        />
      </div>

      {/* Stronger scrim so body text clears WCAG AA over the cafe photo */}
      <div className="absolute inset-0 bg-[color:var(--background)]/86 dark:bg-[color:var(--background)]/72" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(235,226,214,0.72)_0%,rgba(235,226,214,0.5)_45%,rgba(235,226,214,0.92)_100%)] dark:bg-[linear-gradient(180deg,rgba(10,8,6,0.72)_0%,rgba(12,9,7,0.55)_45%,rgba(8,7,6,0.88)_100%)]" />

      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/85 to-transparent" />

      <div className="cafe-fx absolute inset-0 overflow-hidden">
        <div className="cafe-glow cafe-glow--a absolute left-[14%] top-[10%] h-36 w-36 rounded-full sm:h-40 sm:w-40" />
        <div className="cafe-glow cafe-glow--b absolute right-[16%] top-[14%] h-32 w-32 rounded-full sm:h-36 sm:w-36" />
        {!lite ? (
          <>
            <div className="cafe-glow cafe-glow--c absolute left-1/2 top-[6%] h-28 w-48 -translate-x-1/2 rounded-full" />
            <div className="cafe-glow cafe-glow--d absolute bottom-[28%] left-[38%] h-24 w-32 rounded-full" />
          </>
        ) : null}

        {Array.from({ length: steamCount }).map((_, i) => (
          <span
            key={`steam-${i}`}
            className="cafe-steam absolute"
            style={
              {
                left: `${38 + i * 5}%`,
                bottom: `${30 + (i % 2) * 2}%`,
                animationDelay: `${i * 0.9}s`,
                animationDuration: `${lite ? 4.8 : 3.4 + (i % 3) * 0.5}s`,
                "--steam-w": `${12 + i * 4}px`,
                "--steam-h": `${32 + i * 6}px`,
              } as CSSProperties
            }
          />
        ))}

        {Array.from({ length: dustCount }).map((_, i) => (
          <span
            key={`dust-${i}`}
            className="cafe-dust absolute rounded-full"
            style={
              {
                left: `${(i * 17 + 6) % 94}%`,
                top: `${(i * 19 + 10) % 78}%`,
                animationDelay: `${(i % 5) * 0.7}s`,
                animationDuration: `${lite ? 10 : 7.5 + (i % 4) * 1.1}s`,
                "--dust-size": `${lite ? 3 + (i % 2) : 4 + (i % 4)}px`,
              } as CSSProperties
            }
          />
        ))}

        <div className="absolute left-0 top-0 h-[55%] w-[48%] overflow-hidden">
          {Array.from({ length: rainCount }).map((_, i) => (
            <span
              key={`rain-${i}`}
              className="cafe-rain absolute top-[-10%]"
              style={
                {
                  left: `${6 + ((i * 9) % 88)}%`,
                  animationDelay: `${(i % 4) * 0.35}s`,
                  animationDuration: `${lite ? 2.6 : 1.8 + (i % 4) * 0.25}s`,
                  height: `${20 + (i % 4) * 7}%`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        {Array.from({ length: twinkleCount }).map((_, i) => (
          <span
            key={`twinkle-${i}`}
            className="cafe-twinkle absolute rounded-full"
            style={
              {
                left: `${12 + i * 7}%`,
                top: `${12 + (i % 3) * 5}%`,
                animationDelay: `${i * 0.55}s`,
                animationDuration: `${lite ? 3.2 : 2.2 + (i % 3) * 0.4}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
