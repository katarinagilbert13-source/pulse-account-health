import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import HealthBadge from "@/components/HealthBadge";
import { formatCurrency } from "@/lib/utils";

/** Accounts ranked worst-first, with the single biggest reason for each. */
export default function AccountTable({ accounts = [] }) {
  if (!accounts.length) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No accounts match this filter.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Account</TableHead>
          <TableHead>Plan</TableHead>
          <TableHead className="text-right">MRR</TableHead>
          <TableHead>Health</TableHead>
          <TableHead>Top reason</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead className="w-8" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {accounts.map((account) => {
          const topReason = [...account.reasons].sort(
            (a, b) => (b.weight || 0) - (a.weight || 0)
          )[0];

          return (
            <TableRow key={account.id} className="group">
              <TableCell className="font-medium">
                <Link to={`/accounts/${account.id}`} className="hover:underline">
                  {account.name}
                </Link>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="capitalize">
                  {account.plan_tier}
                </Badge>
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCurrency(account.mrr)}
              </TableCell>
              <TableCell>
                <HealthBadge score={account.score} band={account.band} />
              </TableCell>
              <TableCell className="max-w-[280px] truncate text-sm text-muted-foreground">
                {topReason?.text}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{account.owner}</TableCell>
              <TableCell>
                <Link
                  to={`/accounts/${account.id}`}
                  aria-label={`Open ${account.name}`}
                  className="text-muted-foreground transition-colors group-hover:text-foreground"
                >
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
