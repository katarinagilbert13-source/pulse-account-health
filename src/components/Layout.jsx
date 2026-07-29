import { Link, Outlet } from "react-router-dom";
import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CURRENT_USER } from "@/data/seed";

/** App shell: sticky header, then whatever route is active. */
export default function Layout() {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="rounded-md bg-slate-900 p-1.5">
              <Activity className="h-4 w-4 text-slate-50" />
            </span>
            <span className="font-semibold tracking-tight">Pulse</span>
            <span className="hidden text-sm text-muted-foreground sm:inline">
              Account Health Intelligence
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Badge variant="secondary">Customer Success</Badge>
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {CURRENT_USER.full_name}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 text-xs text-muted-foreground sm:px-6">
        Running on sample data — see{" "}
        <code className="rounded bg-muted px-1 py-0.5">src/data/seed.js</code>.
      </footer>
    </div>
  );
}
