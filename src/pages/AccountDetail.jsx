import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowDownRight,
  ArrowUpRight,
  Flag,
  Lightbulb,
  Minus,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import HealthBadge from "@/components/HealthBadge";
import ReasonList from "@/components/ReasonList";
import TrendChart from "@/components/TrendChart";
import SubscriptionSummary from "@/components/SubscriptionSummary";
import NotesSection from "@/components/NotesSection";
import { computeAccountHealth, getBandInfo } from "@/lib/healthScorer";
import { db } from "@/data/client";
import { cn, formatCurrency, formatDate, formatMonth } from "@/lib/utils";

const SENTIMENT_STYLES = {
  negative: "bg-rose-50 text-rose-700 border-rose-200",
  neutral: "bg-slate-50 text-slate-700 border-slate-200",
  positive: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

/** Small labelled figure with a direction arrow. */
function TrendStat({ label, value, delta }) {
  const Arrow = delta > 0 ? ArrowUpRight : delta < 0 ? ArrowDownRight : Minus;
  const tone =
    delta > 0 ? "text-emerald-600" : delta < 0 ? "text-rose-600" : "text-muted-foreground";

  return (
    <div className="rounded-md border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
        {delta !== undefined && (
          <span className={cn("inline-flex items-center text-xs font-medium", tone)}>
            <Arrow className="h-3 w-3" />
            {Math.abs(delta)}%
          </span>
        )}
      </p>
    </div>
  );
}

export default function AccountDetail() {
  const { id } = useParams();
  const [state, setState] = useState({ status: "loading" });

  const load = useCallback(async () => {
    try {
      const [account, signals, tickets] = await Promise.all([
        db.accounts.get(id),
        db.usageSignals.listByAccount(id),
        db.supportTickets.listByAccount(id),
      ]);
      setState({ status: "ready", account, signals, tickets });
    } catch {
      setState({ status: "missing" });
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const health = useMemo(() => {
    if (state.status !== "ready") return null;
    return computeAccountHealth(state.account, state.signals, state.tickets);
  }, [state]);

  async function handleToggleFlag(ticketId, flagged) {
    await db.supportTickets.setFlag(ticketId, flagged);
    load();
  }

  if (state.status === "loading") {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Account not found</CardTitle>
          <CardDescription>
            No account with the id <code>{id}</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/" className={buttonVariants({ variant: "outline" })}>
            Back to dashboard
          </Link>
        </CardContent>
      </Card>
    );
  }

  const { account, signals, tickets } = state;
  const info = getBandInfo(health.band);
  const history = [...(health.signalHistory || [])].reverse();

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All accounts
      </Link>

      {/* Header: who they are, what they're worth, how they're doing */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">{account.name}</h1>
            <HealthBadge score={health.score} band={health.band} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <Badge variant="secondary" className="capitalize">
              {account.plan_tier}
            </Badge>
            <span>{formatCurrency(account.mrr)}/mo</span>
            <span>·</span>
            <span>Customer since {formatDate(account.signed_up_at)}</span>
            <span>·</span>
            <span>Owner: {account.owner}</span>
          </div>
        </div>
      </div>

      {/* Suggested action — the whole point of the score */}
      <Card className={cn("border", info.borderClass, info.bgClass)}>
        <CardContent className="flex items-start gap-3 p-5">
          <Lightbulb className={cn("mt-0.5 h-5 w-5 shrink-0", info.textClass)} />
          <div>
            <p className={cn("text-sm font-medium", info.textClass)}>Suggested next step</p>
            <p className="mt-1 text-sm">{health.suggestedAction}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TrendStat
          label="Logins last month"
          value={health.trends.loginsRecent}
          delta={health.trends.loginTrend}
        />
        <TrendStat
          label="Features used"
          value={health.trends.featuresRecent}
          delta={health.trends.featureTrend}
        />
        <TrendStat label="Tickets last month" value={health.trends.ticketsRecent} />
        <TrendStat label="Negative tickets (90d)" value={health.trends.negativeTickets} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Usage trend</CardTitle>
            <CardDescription>Logins and feature breadth, month by month</CardDescription>
          </CardHeader>
          <CardContent>
            <TrendChart signals={signals} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Why this score</CardTitle>
            <CardDescription>Every point deducted, and what for</CardDescription>
          </CardHeader>
          <CardContent>
            <ReasonList reasons={health.reasons} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SubscriptionSummary accountId={account.id} />
        <NotesSection accountId={account.id} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Signal history</CardTitle>
          <CardDescription>Raw monthly telemetry behind the score</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead className="text-right">Logins</TableHead>
                <TableHead className="text-right">Active users</TableHead>
                <TableHead className="text-right">Features used</TableHead>
                <TableHead className="text-right">Tickets</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((signal) => (
                <TableRow key={signal.id}>
                  <TableCell className="font-medium">{formatMonth(signal.period_date)}</TableCell>
                  <TableCell className="text-right tabular-nums">{signal.logins}</TableCell>
                  <TableCell className="text-right tabular-nums">{signal.active_users}</TableCell>
                  <TableCell className="text-right tabular-nums">{signal.features_used}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {signal.support_tickets}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent tickets</CardTitle>
          <CardDescription>
            {tickets.length} ticket{tickets.length === 1 ? "" : "s"} on record — flag anything
            that needs following up
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {tickets.length === 0 && (
            <p className="text-sm text-muted-foreground">No tickets raised. Quiet is good.</p>
          )}

          {tickets.map((ticket) => (
            <div key={ticket.id} className="flex items-start justify-between gap-3 rounded-md border p-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{ticket.topic}</span>
                  <Badge
                    variant="outline"
                    className={cn("text-xs capitalize", SENTIMENT_STYLES[ticket.sentiment])}
                  >
                    {ticket.sentiment}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(ticket.created_at)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{ticket.description}</p>
              </div>
              <Button
                variant={ticket.flagged ? "secondary" : "ghost"}
                size="sm"
                onClick={() => handleToggleFlag(ticket.id, !ticket.flagged)}
                title={ticket.flagged ? "Remove flag" : "Flag for follow-up"}
              >
                <Flag
                  className={cn("h-4 w-4", ticket.flagged && "fill-rose-500 text-rose-500")}
                />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
