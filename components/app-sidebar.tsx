"use client";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
} from "@/components/ui/sidebar";
import { Button } from "./ui/button";
import { sidebarMenu } from "@/component/sidebar-menu";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { usePathname, useRouter } from "next/navigation";

// Menu items.
const items = sidebarMenu;

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Sidebar variant="sidebar">
      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupLabel className="my-3 flex items-center gap-3 text-lg font-semibold text-sidebar-foreground">
            BADMINALYSIS
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <Accordion className="space-y-1">
              {items.map((item) => {
                const isActive =
                  pathname === item.url ||
                  (item.url !== "/" && pathname.startsWith(`${item.url}/`));
                const isDisabled = item.active === "stats" || item.active === "setting";

                return (
                  <AccordionItem key={item.title} value={item.title} className="border-b-0">
                    <AccordionTrigger
                      disabled={isDisabled}
                      onClick={() => {
                        if (!isDisabled) router.push(item.url);
                      }}
                      className={`rounded-md px-3 py-2.5 transition-colors hover:no-underline ${
                        isActive
                          ? "bg-blue-700 text-white hover:bg-blue-700 hover:text-white"
                          : "text-primary"
                      } ${isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-blue-700 hover:text-white"}`}
                    >
                      <div className="flex w-full items-center justify-start gap-2 font-bold">
                        <item.icon className="h-4 w-4 shrink-0" />
                        <span>{item.title}</span>
                      </div>
                    </AccordionTrigger>
                  </AccordionItem>
                );
              })}
            </Accordion>
            <SidebarMenu />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
