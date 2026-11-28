"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function GlobalSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");

  const scoped =
    pathname.startsWith("/youtube")
      ? { hint: "Search YouTube on this page…", usePage: true }
      : pathname.startsWith("/reddit")
        ? { hint: "Search Reddit on this page…", usePage: true }
        : pathname.startsWith("/articles")
          ? { hint: "Search articles on this page…", usePage: true }
          : { hint: "Search DevArena…", usePage: false };

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    // Page-local search lives in FeedExplorer; header search stays global.
    if (scoped.usePage) {
      const el = document.querySelector<HTMLInputElement>(
        'main input[aria-label*="Search"]'
      );
      if (el) {
        el.focus();
        el.value = query;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        return;
      }
    }
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <form onSubmit={onSubmit} className="relative w-full max-w-xl">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--muted-foreground)]" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={scoped.hint}
        className="pl-9"
        aria-label="Search"
      />
    </form>
  );
}
