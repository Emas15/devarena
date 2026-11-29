"use client";

import { Input } from "@/components/ui/input";
import { emitPageSearch } from "@/lib/page-search";
import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useTransition } from "react";

function scopeFor(pathname: string) {
  if (pathname.startsWith("/youtube")) {
    return { hint: "Search YouTube…", local: true as const };
  }
  if (pathname.startsWith("/reddit")) {
    return { hint: "Search Reddit…", local: true as const };
  }
  if (pathname.startsWith("/articles")) {
    return { hint: "Search articles…", local: true as const };
  }
  return { hint: "Search the arena…", local: false as const };
}

export function GlobalSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [, startTransition] = useTransition();
  const scoped = scopeFor(pathname);

  useEffect(() => {
    setQ("");
  }, [pathname]);

  function applyLocal(query: string) {
    emitPageSearch(query);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    if (scoped.local) {
      applyLocal(query);
      return;
    }
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <form onSubmit={onSubmit} className="relative w-full max-w-xl">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--panel-ink-fg)]/45" />
      <Input
        value={q}
        onChange={(e) => {
          const value = e.target.value;
          setQ(value);
          if (scoped.local) {
            startTransition(() => applyLocal(value));
          }
        }}
        placeholder={scoped.hint}
        className="h-11 rounded-md border-white/15 bg-white/10 pl-10 pr-4 text-[color:var(--panel-ink-fg)] placeholder:text-[color:var(--panel-ink-fg)]/40 focus:bg-white/15"
        aria-label="Search"
      />
    </form>
  );
}
