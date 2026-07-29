import {
  TrendingDown,
  MessageSquareWarning,
  Ticket,
  MousePointerClick,
  Boxes,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

/** Which icon goes with which reason type from the scorer. */
const ICONS = {
  "login-decline": TrendingDown,
  "low-login-activity": MousePointerClick,
  "feature-decline": Boxes,
  "low-feature-adoption": Boxes,
  "negative-sentiment": MessageSquareWarning,
  "ticket-volume": Ticket,
  stable: CheckCircle2,
  "no-data": HelpCircle,
};

/** "Why this score" — the scorer's reasons, heaviest first. */
export default function ReasonList({ reasons = [] }) {
  if (!reasons.length) return null;

  const ordered = [...reasons].sort((a, b) => (b.weight || 0) - (a.weight || 0));

  return (
    <ul className="space-y-2.5">
      {ordered.map((reason, index) => {
        const Icon = ICONS[reason.type] || HelpCircle;
        const positive = reason.type === "stable";

        return (
          <li key={`${reason.type}-${index}`} className="flex items-start gap-2.5 text-sm">
            <Icon
              className={
                positive
                  ? "mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  : "mt-0.5 h-4 w-4 shrink-0 text-rose-500"
              }
            />
            <span className="flex-1">{reason.text}</span>
            {reason.weight ? (
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                -{reason.weight}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
