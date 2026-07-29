import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import SummaryCards from "@/components/SummaryCards";
import AccountTable from "@/components/AccountTable";
import SentimentInsights from "@/components/SentimentInsights";
import FlaggedTickets from "@/components/FlaggedTickets";
import OwnerFilter from "@/components/OwnerFilter";
import { buildPortfolio } from "@/lib/healthScorer";
import { analyzeSentimentWords } from "@/lib/sentimentAnalysis";
import { db, groupBy } from "@/data/client";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [ownerScope, setOwnerScope] = useState("all");

  const load = useCallback(async () => {
    // One round trip per entity, in parallel — same shape a real API would want.
    const [user, accounts, signals, tickets] = await Promise.all([
      db.auth.me(),
      db.accounts.list(),
      db.usageSignals.list(),
      db.supportTickets.list(),
    ]);
    setData({ user, accounts, signals, tickets });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleFlag = useCallback(
    async (ticketId, flagged) => {
      await db.supportTickets.setFlag(ticketId, flagged);
      load();
    },
    [load]
  );

  const view = useMemo(() => {
    if (!data) return null;

    const signalsByAccount = groupBy(data.signals, "account_id");
    const ticketsByAccount = groupBy(data.tickets, "account_id");
    const portfolio = buildPortfolio(data.accounts, signalsByAccount, ticketsByAccount);

    const mine = portfolio.accounts.filter((a) => a.owner === data.user.full_name);
    const visible = ownerScope === "mine" ? mine : portfolio.accounts;

    // Recompute rollups for whatever is actually on screen.
    const counts = { healthy: 0, watch: 0, "at-risk": 0 };
    let mrrAtRisk = 0;
    for (const account of visible) {
      counts[account.band] += 1;
      if (account.band === "at-risk") mrrAtRisk += account.mrr || 0;
    }

    const visibleIds = new Set(visible.map((a) => a.id));
    const visibleTickets = data.tickets.filter((t) => visibleIds.has(t.account_id));

    return {
      visible,
      counts,
      mrrAtRisk,
      allCount: portfolio.accounts.length,
      myCount: mine.length,
      insights: analyzeSentimentWords(visibleTickets),
      flagged: visibleTickets.filter((t) => t.flagged),
      accountsById: Object.fromEntries(data.accounts.map((a) => [a.id, a])),
    };
  }, [data, ownerScope]);

  if (!view) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-72" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Account Health Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ranked by churn risk — who to call first, and why.
          </p>
        </div>
        <OwnerFilter
          value={ownerScope}
          onChange={setOwnerScope}
          allCount={view.allCount}
          myCount={view.myCount}
        />
      </div>

      <SummaryCards
        counts={view.counts}
        mrrAtRisk={view.mrrAtRisk}
        total={view.visible.length}
      />

      <Card>
        <CardHeader>
          <CardTitle>Accounts</CardTitle>
          <CardDescription>Worst score first. Click through for the detail.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <AccountTable accounts={view.visible} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <SentimentInsights insights={view.insights} />
        <FlaggedTickets
          tickets={view.flagged}
          accountsById={view.accountsById}
          onToggleFlag={handleToggleFlag}
        />
      </div>
    </div>
  );
}
