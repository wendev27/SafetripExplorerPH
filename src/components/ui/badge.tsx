import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-ink-muted",
  brand: "bg-brand-50 text-brand-800",
  success: "bg-success-50 text-success-700",
  warning: "bg-warning-50 text-warning-800",
  danger: "bg-danger-50 text-danger-700",
  info: "bg-teal-50 text-teal-800",
};

export function Badge({ tone = "neutral", className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone], className)}
      {...props}
    />
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone: BadgeTone =
    status === "accepted" || status === "completed" || status === "approved" || status === "active"
      ? "success"
      : status === "rejected" || status === "inactive"
        ? "danger"
        : status === "pending"
          ? "warning"
          : "neutral";

  return <Badge tone={tone}>{status.replace(/[-_]/g, " ")}</Badge>;
}
