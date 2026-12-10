"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Settings } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppNavbar() {
  const pathname = usePathname();
  const title =
    pathname === "/"
      ? "Dashboard"
      : pathname.startsWith("/labeling")
        ? "Label"
        : pathname.startsWith("/stats")
          ? "Stats"
          : "Badminalysis";

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center border-b border-border bg-background/95 px-3 backdrop-blur">
      <SidebarTrigger />
      <h1 className="ml-2 text-sm font-semibold">{title}</h1>

      <nav className="ml-auto flex items-center gap-1" aria-label="Secondary navigation">
        <Link
          href="/stats"
          aria-current={pathname.startsWith("/stats") ? "page" : undefined}
          className={`flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm ${
            pathname.startsWith("/stats")
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          }`}
        >
          <Activity className="h-4 w-4" />
          Stats
        </Link>
        <button
          type="button"
          disabled
          className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm text-muted-foreground opacity-50"
          title="Settings is not available yet"
        >
          <Settings className="h-4 w-4" />
          Settings
        </button>
      </nav>
    </header>
  );
}
