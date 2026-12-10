import Link from "next/link";
import { Activity, Search, Users } from "lucide-react";
import MainContainer from "@/component/Container";

export default function DashboardPage() {
  return (
    <MainContainer>
      <div className="space-y-6">
        <section>
          <p className="text-sm text-muted-foreground">Overview</p>
          <h1 className="mt-1 text-2xl font-bold">Dashboard</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Manage badminton matches, players, and rally shot labels from one place.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <Link
            href="/labeling"
            className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <Users className="h-5 w-5 text-primary" />
            <h2 className="mt-4 font-semibold">Players & matches</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add players and organize match details.
            </p>
          </Link>

          <Link
            href="/labeling/form"
            className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <Search className="h-5 w-5 text-primary" />
            <h2 className="mt-4 font-semibold">Label shots</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Record shots and outcomes for each rally.
            </p>
          </Link>

          <Link
            href="/stats"
            className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <Activity className="h-5 w-5 text-primary" />
            <h2 className="mt-4 font-semibold">Match statistics</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review match outcomes, shot distributions, and court heatmaps.
            </p>
          </Link>
        </section>
      </div>
    </MainContainer>
  );
}
