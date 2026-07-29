"use client";

import { useTransition } from "react";
import { toggleSourceActive } from "@/lib/actions";

export function SourceActiveToggle({ sourceId, active }: { sourceId: string; active: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-1.5 text-[11px] cursor-pointer">
      <input
        type="checkbox"
        checked={active}
        disabled={isPending}
        onChange={(e) => startTransition(() => toggleSourceActive(sourceId, e.target.checked))}
      />
      {active ? "Active" : "Paused"}
    </label>
  );
}
