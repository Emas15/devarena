"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";

/**
 * Animated empty anime cafe atmosphere — warm lamps, steam, soft rain light.
 * No people; keeps UI readable behind a mist scrim.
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
          src="/atmosphere/anime-cafe.jpg"
          alt=""
          fill
          priority={false}
          sizes="100vw"
          className="object-cover object-center scale-110"
          quality={78}
        />
      </div>

      {/* Warm cafe wash — readable over anime art */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,248,240,0.42)_0%,rgba(255,244,230,0.28)_38%,rgba(250,246,240,0.68)_100%)] dark:bg-[linear-gradient(180deg,rgba(10,8,6,0.7)_0%,rgba(12,9,7,0.52)_42%,rgba(8,7,6,0.84)_100%)]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_5%,rgba(20,12,8,0.22)_100%)] dark:bg-[radial-gradient(ellipse_at_center,transparent_8%,rgba(0,0,0,0.5)_100%)]" />

      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/85 to-transparent" />

      {!reduceMotion ? (
        <>
          {/* Pendant / window lamp glow */}
          <div className="cafe-lamp absolute left-[18%] top-[12%] h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(255,196,120,0.45),transparent_68%)] blur-md" />
          <div className="cafe-lamp absolute right-[22%] top-[18%] h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(255,180,100,0.35),transparent_70%)] blur-md [animation-delay:1.4s]" />
          <div className="cafe-lamp absolute left-1/2 top-[8%] h-20 w-36 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(255,210,150,0.28),transparent_70%)] blur-lg [animation-delay:0.7s]" />

          {/* Steam from counter cups */}
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={`steam-${i}`}
              className="cafe-steam absolute bottom-[34%] block"
              style={
                {
                  left: `${42 + i * 3.2}%`,
                  animationDelay: `${i * 0.9}s`,
                  animationDuration: `${4.5 + (i % 3) * 0.8}s`,
                  "--steam-w": `${10 + (i % 3) * 4}px`,
                } as CSSProperties
              }
            />
          ))}

          {/* Soft dust / bokeh motes in the cafe air */}
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={`mote-${i}`}
              className="atmosphere-mote absolute top-[-6%] block rounded-full"
              style={
                {
                  left: `${(i * 8.3 + 5) % 100}%`,
                  animationDelay: `${(i % 7) * 1.2}s`,
                  animationDuration: `${16 + (i % 5) * 2.4}s`,
                  "--mote-size": `${2 + (i % 4)}px`,
                  opacity: 0.2 + (i % 4) * 0.05,
                } as CSSProperties
              }
            />
          ))}

          {/* Gentle rain streaks on the window plane */}
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={`rain-${i}`}
              className="cafe-rain absolute top-0 block"
              style={
                {
                  left: `${8 + ((i * 9.7) % 84)}%`,
                  animationDelay: `${(i % 5) * 0.35}s`,
                  animationDuration: `${2.4 + (i % 4) * 0.4}s`,
                  height: `${18 + (i % 5) * 6}%`,
                  opacity: 0.12 + (i % 3) * 0.04,
                } as CSSProperties
              }
            />
          ))}
        </>
      ) : null}
    </div>
  );
}
