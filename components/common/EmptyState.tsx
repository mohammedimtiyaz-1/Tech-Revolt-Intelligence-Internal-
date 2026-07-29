export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-[13px] text-foreground">{title}</p>
      {description ? (
        <p className="mt-1 text-[12px] text-foreground-muted max-w-sm">{description}</p>
      ) : null}
    </div>
  );
}
