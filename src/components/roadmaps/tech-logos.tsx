"use client";

import {
  extractTechIcons,
  iconForPlatform,
  iconsForSkill,
  techIconUrl,
  type TechIcon,
} from "@/lib/roadmaps/tech-icons";
import { cn } from "@/lib/utils";
import { useState } from "react";

function LogoImg({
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
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny brand CDN SVGs
    <img
      src={techIconUrl(icon.slug, size)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("shrink-0 object-contain", className)}
      title={icon.label}
    />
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
      className={cn("inline-flex items-center gap-1", className)}
      aria-hidden={icons.length > 1 ? true : undefined}
    >
      {icons.map((icon) => (
        <LogoImg key={icon.slug} icon={icon} size={size} />
      ))}
    </span>
  );
}

/** Skill / fundmental chip with logos beside the name. */
export function TechSkillChip({ skill }: { skill: string }) {
  const icons = iconsForSkill(skill);
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[color:var(--border)] bg-[color:var(--muted)]/40 px-2.5 py-1 text-xs font-medium text-[color:var(--foreground)]">
      <TechLogoRow icons={icons} size={13} />
      <span className="truncate">{skill}</span>
    </span>
  );
}

/** Title with detected tech logos on the left. */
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
  const icons = extractTechIcons(text);
  return (
    <Tag className={cn("flex min-w-0 items-start gap-2", className)}>
      <TechLogoRow icons={icons} size={logoSize} className="mt-[0.2em]" />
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
  return <LogoImg icon={icon} size={size} />;
}
