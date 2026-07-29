import { useEffect, useState } from "react";
import { AlertTriangle, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/data/client";
import { cn } from "@/lib/utils";

const NEAR_LIMIT = 85;
const UNDERUSED = 25;

/** Turn raw module usage into a couple of sentences worth reading. */
function buildInsights(subscriptions) {
  const insights = [];
  const active = subscriptions.filter((s) => s.active);

  const nearLimit = active.filter((s) => s.usage_pct >= NEAR_LIMIT);
  if (nearLimit.length) {
    insights.push(
      `Close to maxing out ${nearLimit.map((s) => s.module_name).join(", ")} — worth an upgrade conversation before they hit the ceiling.`
    );
  }

  const underused = active.filter((s) => s.usage_pct <= UNDERUSED);
  if (underused.length) {
    insights.push(
      `Barely touching ${underused.map((s) => s.module_name).join(", ")}. They're paying for capacity they aren't using, which is hard to justify at renewal.`
    );
  }

  const inactive = subscriptions.filter((s) => !s.active);
  if (inactive.length) {
    insights.push(
      `${inactive.map((s) => s.module_name).join(", ")} ${inactive.length === 1 ? "is" : "are"} switched off entirely.`
    );
  }

  if (!insights.length) {
    insights.push("Module usage is comfortably within limits across the board.");
  }

  return insights;
}

export default function SubscriptionSummary({ accountId }) {
  const [subscriptions, setSubscriptions] = useState(null);

  useEffect(() => {
    let cancelled = false;
    db.productSubscriptions.listByAccount(accountId).then((rows) => {
      if (!cancelled) setSubscriptions(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [accountId]);

  if (!subscriptions) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Modules & usage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
    );
  }

  const insights = buildInsights(subscriptions);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Modules & usage</CardTitle>
        <CardDescription>What they bought, and how much of it they're using</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-4">
          {subscriptions.map((sub) => {
            const nearLimit = sub.usage_pct >= NEAR_LIMIT;

            return (
              <div key={sub.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={cn("text-sm font-medium", !sub.active && "text-muted-foreground line-through")}>
                      {sub.module_name}
                    </span>
                    {sub.tier === "premium" && (
                      <Badge variant="secondary" className="text-xs">
                        Premium
                      </Badge>
                    )}
                    {!sub.active && (
                      <Badge variant="outline" className="text-xs">
                        Inactive
                      </Badge>
                    )}
                    {nearLimit && sub.active && (
                      <span className="inline-flex items-center gap-1 text-xs text-amber-700">
                        <AlertTriangle className="h-3 w-3" />
                        near limit
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {sub.used.toLocaleString()} / {sub.limit.toLocaleString()}
                  </span>
                </div>
                <Progress
                  value={sub.active ? sub.usage_pct : 0}
                  indicatorClassName={
                    nearLimit ? "bg-amber-500" : sub.usage_pct <= UNDERUSED ? "bg-slate-400" : "bg-emerald-500"
                  }
                />
              </div>
            );
          })}
        </div>

        <div className="rounded-md bg-muted/60 p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            Read on this
          </p>
          <ul className="space-y-1.5">
            {insights.map((insight, index) => (
              <li key={index} className="text-sm">
                {insight}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
