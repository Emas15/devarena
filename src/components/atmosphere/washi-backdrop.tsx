"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import {
  type CSSProperties,
  useEffect,
  useState,
} from "react";

type AtmosphereProfile = "full" | "lite" | "phone";

function detectProfile(): AtmosphereProfile {
  if (typeof window === "undefined") return "lite";

  const phone = window.matchMedia(
    "(max-width: 640px), ((hover: none) and (max-width: 900px))",
  ).matches;
  if (phone) return "phone";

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
 * Phone profile: fewer total particles, but steam is bigger/clearer
 * so the cozy vibe reads at a glance without jank.
 */
export function WashiBackdrop({ className }: { className?: string }) {
  const [profile, setProfile] = useState<AtmosphereProfile>("lite");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const apply = () => setProfile(detectProfile());
    apply();

    const mqPhone = window.matchMedia(
      "(max-width: 640px), ((hover: none) and (max-width: 900px))",
    );
    const mqLite = window.matchMedia(
      "(max-width: 1366px), (hover: none), (pointer: coarse)",
    );
    mqPhone.addEventListener("change", apply);
    mqLite.addEventListener("change", apply);

    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      mqPhone.removeEventListener("change", apply);
      mqLite.removeEventListener("change", apply);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const phone = profile === "phone";
  const lite = profile === "lite" || phone;

  // Phones: fewer effects overall, but steam is the hero beat
  const steamCount = phone ? 5 : lite ? 3 : 9;
  const dustCount = phone ? 4 : lite ? 5 : 16;
  const rainCount = phone ? 4 : lite ? 5 : 12;
  const twinkleCount = phone ? 3 : lite ? 3 : 8;

  const steamOffsets = phone
    ? [
        { left: 41, bottom: 31 },
        { left: 45, bottom: 29 },
        { left: 48, bottom: 33 },
        { left: 52, bottom: 30 },
        { left: 55, bottom: 32 },
      ]
    : null;

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden cafe-atmosphere",
        lite && "cafe-atmosphere--lite",
        phone && "cafe-atmosphere--phone",
        paused && "cafe-atmosphere--paused",
        className,
      )}
    >
      <div className="cafe-kenburns absolute -inset-[4%] origin-center">
        <Image
          src="/atmosphere/anime-cafe.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="cafe-warmth object-cover object-center opacity-45 dark:opacity-55"
          quality={phone ? 50 : lite ? 55 : 75}
        />
      </div>

      <div className="absolute inset-0 bg-[color:var(--background)]/78 dark:bg-[color:var(--background)]/55" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(235,226,214,0.55)_0%,rgba(235,226,214,0.35)_45%,rgba(235,226,214,0.88)_100%)] dark:bg-[linear-gradient(180deg,rgba(10,8,6,0.55)_0%,rgba(12,9,7,0.4)_45%,rgba(8,7,6,0.72)_100%)]" />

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

        {/* Soft ambient steam cloud — cheap, readable on phones */}
        {phone ? (
          <span className="cafe-steam-haze absolute left-[42%] bottom-[28%] h-28 w-24 -translate-x-1/2 rounded-full" />
        ) : null}

        {Array.from({ length: steamCount }).map((_, i) => {
          const pos = steamOffsets?.[i];
          return (
            <span
              key={`steam-${i}`}
              className="cafe-steam absolute"
              style={
                {
                  left: pos ? `${pos.left}%` : `${38 + i * 5}%`,
                  bottom: pos ? `${pos.bottom}%` : `${30 + (i % 2) * 2}%`,
                  animationDelay: `${i * (phone ? 0.65 : 0.9)}s`,
                  animationDuration: `${
                    phone ? 3.6 + (i % 3) * 0.45 : lite ? 4.8 : 3.4 + (i % 3) * 0.5
                  }s`,
                  "--steam-w": phone
                    ? `${18 + (i % 3) * 6}px`
                    : `${12 + i * 4}px`,
                  "--steam-h": phone
                    ? `${48 + (i % 3) * 14}px`
                    : `${32 + i * 6}px`,
                } as CSSProperties
              }
            />
          );
        })}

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
