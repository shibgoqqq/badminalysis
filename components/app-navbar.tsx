"use client";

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
        : "Badminalysis";

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center border-b border-border bg-background/95 px-3 backdrop-blur">
      <SidebarTrigger />
      <h1 className="ml-2 text-sm font-semibold">{title}</h1>

      <nav className="ml-auto flex items-center gap-1" aria-label="Secondary navigation">
        <button
          type="button"
          disabled
          className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm text-muted-foreground opacity-50"
          title="Stats is not available yet"
        >
          <Activity className="h-4 w-4" />
          Stats
        </button>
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
