import type { Metadata } from "next";
import { Roboto, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AppNavbar } from "@/components/app-navbar";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Badminalysis",
  description: "Badminton match analysis and labeling",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${roboto.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full  flex flex-col">
        <SidebarProvider>
          <AppSidebar />
          <main className="flex-1 bg-background">
            <AppNavbar />
            <div>{children}</div>
          </main>
        </SidebarProvider>
      </body>
    </html>
  );
}
