import { prisma } from "@/lib/db";
import { createSource } from "@/lib/actions";
import { SourceActiveToggle } from "@/components/settings/SourceActiveToggle";
import { timeAgo } from "@/lib/timeAgo";

export default async function SettingsPage() {
  const sources = await prisma.source.findMany({
    select: {
      id: true,
      name: true,
      feedUrl: true,
      type: true,
      active: true,
      pollIntervalMins: true,
      lastPolledAt: true,
      lastSuccessAt: true,
      lastErrorAt: true,
      lastErrorMessage: true,
      publication: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex flex-col flex-1">
      <div className="h-14 flex items-center px-4 border-b border-border">
        <h1 className="text-[14px] font-semibold">Settings — Sources</h1>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <form action={createSource} className="flex flex-wrap items-end gap-2 pb-4 mb-4 border-b border-border">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-foreground-muted">Publication</label>
            <input name="publicationName" required className="h-7 w-40 px-2 text-[12px] bg-surface border border-border rounded" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-foreground-muted">Source name</label>
            <input name="name" required className="h-7 w-48 px-2 text-[12px] bg-surface border border-border rounded" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-foreground-muted">Feed URL</label>
            <input name="feedUrl" type="url" required className="h-7 w-72 px-2 text-[12px] bg-surface border border-border rounded" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-foreground-muted">Poll (mins)</label>
            <input name="pollIntervalMins" type="number" defaultValue={30} className="h-7 w-20 px-2 text-[12px] bg-surface border border-border rounded" />
          </div>
          <button type="submit" className="h-7 px-3 text-[12px] bg-accent text-accent-foreground rounded">
            Add source
          </button>
        </form>

        <table className="w-full text-[12px]">
          <thead>
            <tr className="text-left text-foreground-muted border-b border-border">
              <th className="py-1.5 font-normal">Publication</th>
              <th className="py-1.5 font-normal">Source</th>
              <th className="py-1.5 font-normal">Type</th>
              <th className="py-1.5 font-normal">Last polled</th>
              <th className="py-1.5 font-normal">Status</th>
              <th className="py-1.5 font-normal">Active</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.id} className="border-b border-border">
                <td className="py-1.5">{s.publication.name}</td>
                <td className="py-1.5">
                  <div>{s.name}</div>
                  <div className="text-[10px] text-foreground-muted truncate max-w-xs">{s.feedUrl}</div>
                </td>
                <td className="py-1.5">{s.type}</td>
                <td className="py-1.5 tabular-nums">{s.lastPolledAt ? timeAgo(s.lastPolledAt) : "never"}</td>
                <td className="py-1.5">
                  {s.lastErrorMessage ? (
                    <span className="text-red-500" title={s.lastErrorMessage}>
                      error
                    </span>
                  ) : s.lastSuccessAt ? (
                    <span className="text-green-600">ok</span>
                  ) : (
                    <span className="text-foreground-muted">pending</span>
                  )}
                </td>
                <td className="py-1.5">
                  <SourceActiveToggle sourceId={s.id} active={s.active} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
