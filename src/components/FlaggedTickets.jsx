import { Link } from "react-router-dom";
import { Flag } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

/** Tickets someone has flagged for follow-up, newest first. */
export default function FlaggedTickets({ tickets = [], accountsById = {}, onToggleFlag }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flag className="h-4 w-4 text-rose-500" />
          Flagged for follow-up
        </CardTitle>
        <CardDescription>
          {tickets.length
            ? `${tickets.length} ticket${tickets.length === 1 ? "" : "s"} waiting on someone`
            : "Nothing flagged — flag a ticket from an account page to park it here."}
        </CardDescription>
      </CardHeader>

      {tickets.length > 0 && (
        <CardContent className="space-y-3">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="flex items-start justify-between gap-3 rounded-md border p-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/accounts/${ticket.account_id}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {accountsById[ticket.account_id]?.name || ticket.account_id}
                  </Link>
                  <Badge variant="outline" className="text-xs">
                    {ticket.topic}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(ticket.created_at)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {ticket.description}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onToggleFlag(ticket.id, false)}
                title="Remove flag"
              >
                Clear
              </Button>
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}
