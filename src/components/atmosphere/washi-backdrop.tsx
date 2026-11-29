"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import type { CSSProperties } from "react";

/**
 * Always-looping cozy anime cafe — steam, lamps, rain, dust.
 * Ambient art intentionally keeps moving (user-requested vibe).
 */
export function WashiBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden",
        className,
      )}
    >
      <div className="cafe-kenburns absolute -inset-[6%] origin-center will-change-transform">
        <Image
          src="/atmosphere/anime-cafe.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="cafe-warmth object-cover object-center opacity-45 dark:opacity-55"
          quality={80}
        />
      </div>

      {/* Stronger light wash so type stays crisp */}
      <div className="absolute inset-0 bg-[color:var(--background)]/78 dark:bg-[color:var(--background)]/55" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(235,226,214,0.55)_0%,rgba(235,226,214,0.35)_45%,rgba(235,226,214,0.88)_100%)] dark:bg-[linear-gradient(180deg,rgba(10,8,6,0.55)_0%,rgba(12,9,7,0.4)_45%,rgba(8,7,6,0.72)_100%)]" />

      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/85 to-transparent" />

      <div className="absolute inset-0 overflow-hidden">
        <div className="cafe-glow cafe-glow--a absolute left-[14%] top-[10%] h-40 w-40 rounded-full" />
        <div className="cafe-glow cafe-glow--b absolute right-[16%] top-[14%] h-36 w-36 rounded-full" />
        <div className="cafe-glow cafe-glow--c absolute left-1/2 top-[6%] h-28 w-48 -translate-x-1/2 rounded-full" />
        <div className="cafe-glow cafe-glow--d absolute bottom-[28%] left-[38%] h-24 w-32 rounded-full" />

        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={`steam-${i}`}
            className="cafe-steam absolute"
            style={
              {
                left: `${36 + (i % 5) * 4.5 + (i > 4 ? 1.5 : 0)}%`,
                bottom: `${30 + (i % 3) * 2}%`,
                animationDelay: `${i * 0.55}s`,
                animationDuration: `${3.2 + (i % 4) * 0.55}s`,
                "--steam-w": `${14 + (i % 4) * 5}px`,
                "--steam-h": `${36 + (i % 3) * 10}px`,
              } as CSSProperties
            }
          />
        ))}

        {Array.from({ length: 22 }).map((_, i) => (
          <span
            key={`dust-${i}`}
            className="cafe-dust absolute rounded-full"
            style={
              {
                left: `${(i * 4.7 + 2) % 98}%`,
                top: `${(i * 11 + 8) % 85}%`,
                animationDelay: `${(i % 10) * 0.45}s`,
                animationDuration: `${7 + (i % 6) * 1.1}s`,
                "--dust-size": `${4 + (i % 5) * 3}px`,
              } as CSSProperties
            }
          />
        ))}

        <div className="absolute left-0 top-0 h-[55%] w-[48%] overflow-hidden">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={`rain-${i}`}
              className="cafe-rain absolute top-[-10%]"
              style={
                {
                  left: `${4 + ((i * 5.4) % 92)}%`,
                  animationDelay: `${(i % 6) * 0.22}s`,
                  animationDuration: `${1.6 + (i % 5) * 0.28}s`,
                  height: `${22 + (i % 6) * 8}%`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={`twinkle-${i}`}
            className="cafe-twinkle absolute rounded-full"
            style={
              {
                left: `${10 + i * 3.6}%`,
                top: `${12 + (i % 3) * 4}%`,
                animationDelay: `${i * 0.35}s`,
                animationDuration: `${2.1 + (i % 4) * 0.4}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
