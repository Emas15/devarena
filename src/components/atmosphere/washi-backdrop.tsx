"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import type { CSSProperties } from "react";

/**
 * Cozy anime cafe atmosphere — dimmed enough that UI text stays readable.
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
          className="cafe-warmth object-cover object-center opacity-55 dark:opacity-40"
          quality={75}
        />
      </div>

      {/* Heavy readability wash — cafe vibe without washing out type */}
      <div className="absolute inset-0 bg-[color:var(--background)]/72 dark:bg-[color:var(--background)]/78" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(246,239,230,0.55)_0%,rgba(246,239,230,0.35)_40%,rgba(246,239,230,0.82)_100%)] dark:bg-[linear-gradient(180deg,rgba(18,14,12,0.65)_0%,rgba(18,14,12,0.45)_40%,rgba(18,14,12,0.88)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/90 to-transparent" />

      <div className="absolute inset-0 overflow-hidden opacity-80">
        <div className="cafe-glow cafe-glow--a absolute left-[14%] top-[10%] h-40 w-40 rounded-full" />
        <div className="cafe-glow cafe-glow--b absolute right-[16%] top-[14%] h-36 w-36 rounded-full" />
        <div className="cafe-glow cafe-glow--c absolute left-1/2 top-[6%] h-28 w-48 -translate-x-1/2 rounded-full" />

        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={`steam-${i}`}
            className="cafe-steam absolute"
            style={
              {
                left: `${38 + (i % 4) * 4.5}%`,
                bottom: `${32 + (i % 2) * 2}%`,
                animationDelay: `${i * 0.7}s`,
                animationDuration: `${3.4 + (i % 3) * 0.5}s`,
                "--steam-w": `${12 + (i % 3) * 4}px`,
                "--steam-h": `${32 + (i % 2) * 8}px`,
              } as CSSProperties
            }
          />
        ))}

        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={`dust-${i}`}
            className="cafe-dust absolute rounded-full"
            style={
              {
                left: `${(i * 8.1 + 3) % 98}%`,
                top: `${(i * 13 + 10) % 80}%`,
                animationDelay: `${(i % 8) * 0.5}s`,
                animationDuration: `${8 + (i % 5) * 1.2}s`,
                "--dust-size": `${3 + (i % 4) * 2}px`,
              } as CSSProperties
            }
          />
        ))}

        <div className="absolute left-0 top-0 h-[50%] w-[45%] overflow-hidden opacity-70">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={`rain-${i}`}
              className="cafe-rain absolute top-[-10%]"
              style={
                {
                  left: `${5 + ((i * 7.2) % 90)}%`,
                  animationDelay: `${(i % 5) * 0.25}s`,
                  animationDuration: `${1.7 + (i % 4) * 0.3}s`,
                  height: `${20 + (i % 5) * 7}%`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
