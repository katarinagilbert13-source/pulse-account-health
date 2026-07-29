import { Button } from "@/components/ui/button";

/** All accounts vs just mine. */
export default function OwnerFilter({ value, onChange, allCount, myCount }) {
  return (
    <div className="inline-flex rounded-md border bg-background p-0.5">
      <Button
        variant={value === "all" ? "secondary" : "ghost"}
        size="sm"
        onClick={() => onChange("all")}
      >
        All accounts
        <span className="text-xs text-muted-foreground">{allCount}</span>
      </Button>
      <Button
        variant={value === "mine" ? "secondary" : "ghost"}
        size="sm"
        onClick={() => onChange("mine")}
      >
        My accounts
        <span className="text-xs text-muted-foreground">{myCount}</span>
      </Button>
    </div>
  );
}
