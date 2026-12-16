"use client";

import {
  iconForPlatform,
  iconsForRoadmapTitle,
  iconsForSkill,
  techIconUrl,
  type TechIcon,
} from "@/lib/roadmaps/tech-icons";
import { cn } from "@/lib/utils";
import { useState } from "react";

/**
 * Brand SVGs are transparent — sit them on a warm cream tile so they stay
 * readable on both light and dark arena surfaces.
 */
function LogoBadge({
  icon,
  size = 14,
  className,
}: {
  icon: TechIcon;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  const tile = Math.max(size + 8, 22);
  const glyph = Math.max(size - 1, 11);

  return (
    <span
      title={icon.label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[0.4rem]",
        "bg-[#fff6eb] shadow-[inset_0_0_0_1px_rgba(16,12,10,0.12)]",
        "dark:bg-[#f3e8dc] dark:shadow-[inset_0_0_0_1px_rgba(16,12,10,0.18)]",
        className,
      )}
      style={{ width: tile, height: tile }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny brand CDN SVGs */}
      <img
        src={techIconUrl(icon.slug, glyph * 2)}
        alt=""
        width={glyph}
        height={glyph}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="object-contain"
      />
    </span>
  );
}

export function TechLogoRow({
  icons,
  size = 14,
  className,
}: {
  icons: TechIcon[];
  size?: number;
  className?: string;
}) {
  if (!icons.length) return null;
  return (
    <span
      className={cn("inline-flex flex-wrap items-center gap-1", className)}
      aria-hidden={icons.length > 1 ? true : undefined}
    >
      {icons.map((icon) => (
        <LogoBadge key={`${icon.slug}-${icon.label}`} icon={icon} size={size} />
      ))}
    </span>
  );
}

/** Skill / fundamental chip — logo only when skill maps to a real brand. */
export function TechSkillChip({ skill }: { skill: string }) {
  const icons = iconsForSkill(skill);
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[color:var(--border)] bg-[color:var(--muted)]/40 px-2.5 py-1 text-xs font-medium text-[color:var(--foreground)]">
      <TechLogoRow icons={icons} size={12} />
      <span className="truncate">{skill}</span>
    </span>
  );
}

/** Stage / topic title — logos only for named languages & tools. */
export function TechTitledText({
  text,
  as: Tag = "span",
  className,
  logoSize = 16,
}: {
  text: string;
  as?: "span" | "h3" | "h4" | "p";
  className?: string;
  logoSize?: number;
}) {
  const icons = iconsForRoadmapTitle(text);
  if (!icons.length) {
    return <Tag className={className}>{text}</Tag>;
  }
  return (
    <Tag className={cn("flex min-w-0 items-start gap-2", className)}>
      <TechLogoRow icons={icons} size={logoSize} className="mt-[0.15em]" />
      <span className="min-w-0">{text}</span>
    </Tag>
  );
}

export function PlatformLogo({
  platform,
  size = 12,
}: {
  platform: string | null | undefined;
  size?: number;
}) {
  const icon = iconForPlatform(platform);
  if (!icon) return null;
  return <LogoBadge icon={icon} size={size} />;
}
