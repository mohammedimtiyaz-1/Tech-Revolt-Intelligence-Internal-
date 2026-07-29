import Link from "next/link";
import type { ReactNode } from "react";

type ChipVariant = "category" | "eventType" | "region" | "tag" | "publication";

const VARIANT_CLASSES: Record<ChipVariant, string> = {
  category: "bg-chip-bg text-chip-fg",
  eventType: "border border-border text-foreground-muted",
  region: "bg-chip-bg text-chip-fg",
  tag: "text-foreground-muted underline decoration-border underline-offset-2",
  publication: "text-foreground-muted",
};

export function Chip({
  children,
  variant = "category",
  href,
}: {
  children: ReactNode;
  variant?: ChipVariant;
  href?: string;
}) {
  const className = `inline-flex items-center h-5 px-1.5 rounded text-[11px] leading-none whitespace-nowrap ${VARIANT_CLASSES[variant]}`;

  if (href) {
    return (
      <Link href={href} className={`${className} hover:opacity-80 transition-opacity duration-100`}>
        {children}
      </Link>
    );
  }
  return <span className={className}>{children}</span>;
}
