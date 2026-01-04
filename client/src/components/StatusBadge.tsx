import { cn } from "@/lib/utils";

type Status = "pending" | "processing" | "completed" | "failed";

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig = {
  pending: {
    label: "Pending",
    className: "bg-gray-100 text-gray-600 border-gray-200",
    dotClass: "bg-gray-400"
  },
  processing: {
    label: "Processing",
    className: "bg-blue-50 text-blue-600 border-blue-200",
    dotClass: "bg-blue-500 animate-pulse"
  },
  completed: {
    label: "Enriched",
    className: "bg-green-50 text-green-600 border-green-200",
    dotClass: "bg-green-500"
  },
  failed: {
    label: "Failed",
    className: "bg-red-50 text-red-600 border-red-200",
    dotClass: "bg-red-500"
  }
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
      config.className,
      className
    )}>
      <span className={cn("w-1.5 h-1.5 rounded-full", config.dotClass)} />
      {config.label}
    </span>
  );
}
