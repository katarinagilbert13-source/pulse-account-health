import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function WordList({ words, tone }) {
  if (!words.length) {
    return <p className="text-sm text-muted-foreground">Nothing notable yet.</p>;
  }

  const max = words[0].count;

  return (
    <ul className="space-y-1.5">
      {words.map(({ word, count }) => (
        <li key={word} className="flex items-center gap-2 text-sm">
          <span className="w-28 shrink-0 truncate">{word}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
            <span
              className={cn("block h-full rounded-full", tone === "positive" ? "bg-emerald-500" : "bg-rose-500")}
              style={{ width: `${(count / max) * 100}%` }}
            />
          </span>
          <span className="w-6 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
            {count}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** What customers keep bringing up, mined from ticket text. */
export default function SentimentInsights({ insights }) {
  const { positive = [], negative = [], counts = {} } = insights || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle>What customers are talking about</CardTitle>
        <CardDescription>
          Most frequent terms across {counts.total || 0} tickets — {counts.negative || 0} negative,{" "}
          {counts.positive || 0} positive
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-rose-700">
            In negative tickets
          </p>
          <WordList words={negative} tone="negative" />
        </div>
        <div>
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-emerald-700">
            In positive tickets
          </p>
          <WordList words={positive} tone="positive" />
        </div>
      </CardContent>
    </Card>
  );
}
