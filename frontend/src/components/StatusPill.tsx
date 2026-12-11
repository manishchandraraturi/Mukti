import { AlarmClock, Ban, Calendar, Eye, Hourglass, type LucideIcon } from "lucide-react";
import type { JSX } from "react";

export type CaseStatus = "OVERDUE" | "DUE_SOON" | "NOT_YET" | "NEEDS_REVIEW" | "NOT_ELIGIBLE";

interface StatusMeta {
  label: string;
  Icon: LucideIcon;
  classes: string;
}

const STATUS_CONFIG: Record<CaseStatus, StatusMeta> = {
  OVERDUE: {
    label: "Overdue",
    Icon: AlarmClock,
    classes: "bg-status-overdue-bg text-status-overdue-fg",
  },
  DUE_SOON: {
    label: "Due soon",
    Icon: Hourglass,
    classes: "bg-status-duesoon-bg text-status-duesoon-fg",
  },
  NOT_YET: {
    label: "Not yet",
    Icon: Calendar,
    classes: "bg-status-notyet-bg text-status-notyet-fg",
  },
  NEEDS_REVIEW: {
    label: "Needs review",
    Icon: Eye,
    classes: "bg-status-review-bg text-status-review-fg",
  },
  NOT_ELIGIBLE: {
    label: "Not eligible",
    Icon: Ban,
    classes: "bg-status-noteligible-bg text-status-noteligible-fg",
  },
};

export interface StatusPillProps {
  status: CaseStatus;
  className?: string;
}

export function StatusPill({ status, className = "" }: StatusPillProps): JSX.Element {
  const { label, Icon, classes } = STATUS_CONFIG[status];

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1",
        "text-xs font-semibold uppercase tracking-[0.04em]",
        classes,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
