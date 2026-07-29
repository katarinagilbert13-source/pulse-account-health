import { getBandInfo } from "@/lib/healthScorer";
import { cn } from "@/lib/utils";

/** Score pill, coloured by band. */
export default function HealthBadge({ score, band, className }) {
  const info = getBandInfo(band);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        info.badgeClass,
        className
      )}
      title={`${info.label} (${info.range}) — ${info.description}`}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", info.dotClass)} />
      {score}
      <span className="font-normal opacity-70">{info.label}</span>
    </span>
  );
}
