import { Card, CardContent } from "@/components/ui/card";
import { getBandInfo } from "@/lib/healthScorer";
import { cn, formatCurrency } from "@/lib/utils";
import { AlertTriangle, Eye, CheckCircle2, PoundSterling } from "lucide-react";

/** The four numbers worth knowing before you look at anything else. */
export default function SummaryCards({ counts, mrrAtRisk, total }) {
  const cards = [
    { band: "at-risk", label: "At risk", value: counts["at-risk"], Icon: AlertTriangle },
    { band: "watch", label: "Watch", value: counts.watch, Icon: Eye },
    { band: "healthy", label: "Healthy", value: counts.healthy, Icon: CheckCircle2 },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ band, label, value, Icon }) => {
        const info = getBandInfo(band);
        return (
          <Card key={band} className={cn("border", info.borderClass)}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className={cn("mt-1 text-3xl font-semibold tabular-nums", info.textClass)}>
                  {value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {total ? Math.round((value / total) * 100) : 0}% of portfolio
                </p>
              </div>
              <div className={cn("rounded-full p-2.5", info.bgClass)}>
                <Icon className={cn("h-5 w-5", info.textClass)} />
              </div>
            </CardContent>
          </Card>
        );
      })}

      <Card className="border-slate-200 bg-slate-900 text-slate-50">
        <CardContent className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm font-medium text-slate-300">MRR at risk</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">
              {formatCurrency(mrrAtRisk)}
            </p>
            <p className="mt-1 text-xs text-slate-400">per month, at-risk accounts</p>
          </div>
          <div className="rounded-full bg-slate-800 p-2.5">
            <PoundSterling className="h-5 w-5 text-slate-200" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
