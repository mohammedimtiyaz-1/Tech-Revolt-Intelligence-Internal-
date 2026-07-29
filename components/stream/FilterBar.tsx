"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

type Option = { slug: string; label: string };

export function FilterBar({
  categories,
  eventTypes,
  regions,
  showKeyword = false,
  hideCategory = false,
  hideEventType = false,
  hideRegion = false,
}: {
  categories: Option[];
  eventTypes: Option[];
  regions: Option[];
  showKeyword?: boolean;
  hideCategory?: boolean;
  hideEventType?: boolean;
  hideRegion?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedCategories = new Set((searchParams.get("category") ?? "").split(",").filter(Boolean));
  const selectedEventTypes = new Set((searchParams.get("eventType") ?? "").split(",").filter(Boolean));
  const region = searchParams.get("region") ?? "";
  const from = searchParams.get("from")?.slice(0, 10) ?? "";
  const to = searchParams.get("to")?.slice(0, 10) ?? "";
  const [keyword, setKeyword] = useState(searchParams.get("q") ?? "");

  function updateParams(mutator: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("cursor");
    mutator(params);
    router.push(`${pathname}?${params.toString()}`);
  }

  function toggleMulti(paramName: "category" | "eventType", slug: string) {
    updateParams((params) => {
      const current = new Set((params.get(paramName) ?? "").split(",").filter(Boolean));
      if (current.has(slug)) current.delete(slug);
      else current.add(slug);
      if (current.size > 0) params.set(paramName, [...current].join(","));
      else params.delete(paramName);
    });
  }

  function setSingle(paramName: string, value: string) {
    updateParams((params) => {
      if (value) params.set(paramName, value);
      else params.delete(paramName);
    });
  }

  function submitKeyword(e: React.FormEvent) {
    e.preventDefault();
    updateParams((params) => {
      if (keyword.trim()) params.set("q", keyword.trim());
      else params.delete("q");
    });
  }

  function lastNDays(n: number) {
    updateParams((params) => {
      const date = new Date(Date.now() - n * 86400_000);
      params.set("from", date.toISOString());
      params.delete("to");
    });
  }

  const anyFilterActive =
    selectedCategories.size > 0 || selectedEventTypes.size > 0 || region || from || to;

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b border-border bg-surface">
      {showKeyword ? (
        <form onSubmit={submitKeyword} className="flex-1 min-w-[180px] max-w-sm">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search headline, company, country, keyword…"
            className="w-full h-7 px-2 text-[13px] bg-background border border-border rounded outline-none focus:border-accent"
          />
        </form>
      ) : null}

      {hideCategory ? null : (
        <details className="relative">
          <summary className="list-none h-7 px-2 flex items-center text-[12px] border border-border rounded hover:bg-surface-raised">
            Category{selectedCategories.size > 0 ? ` (${selectedCategories.size})` : ""}
          </summary>
          <div className="absolute z-10 mt-1 max-h-64 overflow-y-auto bg-surface-raised border border-border rounded shadow-sm min-w-[200px] p-1">
            {categories.map((c) => (
              <label key={c.slug} className="flex items-center gap-2 px-2 py-1 text-[12px] hover:bg-background rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCategories.has(c.slug)}
                  onChange={() => toggleMulti("category", c.slug)}
                />
                {c.label}
              </label>
            ))}
          </div>
        </details>
      )}

      {hideEventType ? null : (
        <details className="relative">
          <summary className="list-none h-7 px-2 flex items-center text-[12px] border border-border rounded hover:bg-surface-raised">
            Event Type{selectedEventTypes.size > 0 ? ` (${selectedEventTypes.size})` : ""}
          </summary>
          <div className="absolute z-10 mt-1 max-h-64 overflow-y-auto bg-surface-raised border border-border rounded shadow-sm min-w-[200px] p-1">
            {eventTypes.map((e) => (
              <label key={e.slug} className="flex items-center gap-2 px-2 py-1 text-[12px] hover:bg-background rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedEventTypes.has(e.slug)}
                  onChange={() => toggleMulti("eventType", e.slug)}
                />
                {e.label}
              </label>
            ))}
          </div>
        </details>
      )}

      {hideRegion ? null : (
        <select
          value={region}
          onChange={(e) => setSingle("region", e.target.value)}
          className="h-7 px-2 text-[12px] bg-background border border-border rounded outline-none"
        >
          <option value="">All regions</option>
          {regions.map((r) => (
            <option key={r.slug} value={r.slug}>
              {r.label}
            </option>
          ))}
        </select>
      )}

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => lastNDays(1)}
          className="h-7 px-2 text-[12px] border border-border rounded hover:bg-surface-raised"
        >
          24h
        </button>
        <button
          type="button"
          onClick={() => lastNDays(7)}
          className="h-7 px-2 text-[12px] border border-border rounded hover:bg-surface-raised"
        >
          7d
        </button>
        <button
          type="button"
          onClick={() => lastNDays(30)}
          className="h-7 px-2 text-[12px] border border-border rounded hover:bg-surface-raised"
        >
          30d
        </button>
      </div>

      {anyFilterActive ? (
        <button
          type="button"
          onClick={() => router.push(pathname)}
          className="h-7 px-2 text-[12px] text-foreground-muted hover:text-foreground"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
}
