"use client";

import { Input } from "@/components/ui/input";
import { emitPageSearch } from "@/lib/page-search";
import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useTransition } from "react";

type Scope = "page" | "arena";

function defaultScope(pathname: string): Scope {
  if (
    pathname.startsWith("/youtube") ||
    pathname.startsWith("/reddit") ||
    pathname.startsWith("/articles")
  ) {
    return "page";
  }
  return "arena";
}

export function GlobalSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<Scope>(() => defaultScope(pathname));
  const [, startTransition] = useTransition();

  useEffect(() => {
    setQ("");
    setScope(defaultScope(pathname));
  }, [pathname]);

  function applyLocal(query: string) {
    emitPageSearch(query);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    if (scope === "page") {
      applyLocal(query);
      return;
    }
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  const hint =
    scope === "page"
      ? pathname.startsWith("/youtube")
        ? "Filter this YouTube feed…"
        : pathname.startsWith("/reddit")
          ? "Filter this Reddit feed…"
          : pathname.startsWith("/articles")
            ? "Filter this articles feed…"
            : "Filter this page…"
      : "Search the whole arena…";

  return (
    <form onSubmit={onSubmit} className="relative w-full max-w-xl">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--panel-ink-fg)]/45" />
      <Input
        value={q}
        onChange={(e) => {
          const value = e.target.value;
          setQ(value);
          if (scope === "page") {
            startTransition(() => applyLocal(value));
          }
        }}
        placeholder={hint}
        className="h-11 rounded-md border-white/15 bg-white/10 pl-10 pr-[6.5rem] text-[color:var(--panel-ink-fg)] placeholder:text-[color:var(--panel-ink-fg)]/40 focus:bg-white/15"
        aria-label={scope === "page" ? "Filter this page" : "Search the arena"}
      />
      <label className="absolute right-1.5 top-1/2 -translate-y-1/2">
        <span className="sr-only">Search scope</span>
        <select
          value={scope}
          onChange={(e) => {
            const next = e.target.value as Scope;
            setScope(next);
            if (next === "page" && q.trim()) {
              startTransition(() => applyLocal(q));
            }
          }}
          className="h-8 max-w-[6.25rem] rounded border-0 bg-white/15 px-1.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--panel-ink-fg)] outline-none"
        >
          <option value="page">This page</option>
          <option value="arena">All arena</option>
        </select>
      </label>
    </form>
  );
}
