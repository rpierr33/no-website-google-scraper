"use client";

const STATUS_CONFIG = {
  NEW: {
    label: "New",
    bg: "bg-blue-500/15",
    border: "border-blue-500/25",
    text: "text-blue-400",
    dot: "bg-blue-400",
  },
  CONTACTED: {
    label: "Contacted",
    bg: "bg-purple-500/15",
    border: "border-purple-500/25",
    text: "text-purple-400",
    dot: "bg-purple-400",
  },
  WORKING: {
    label: "Working",
    bg: "bg-amber-500/15",
    border: "border-amber-500/25",
    text: "text-amber-400",
    dot: "bg-amber-400",
  },
  COMPLETED: {
    label: "Completed",
    bg: "bg-emerald-500/15",
    border: "border-emerald-500/25",
    text: "text-emerald-400",
    dot: "bg-emerald-400",
  },
  NOT_INTERESTED: {
    label: "Not Interested",
    bg: "bg-red-500/15",
    border: "border-red-500/25",
    text: "text-red-400",
    dot: "bg-red-400",
  },
} as const;

type CompanyStatus = keyof typeof STATUS_CONFIG;

interface StatusBadgeProps {
  status: CompanyStatus;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${config.bg} ${config.border} ${config.text} ${
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
      } font-medium`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

export { STATUS_CONFIG };
export type { CompanyStatus };
