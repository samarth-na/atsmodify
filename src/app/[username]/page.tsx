"use client";

import { useState } from "react";
import {
  BarChart3,
  Briefcase,
  ChevronDown,
  Compass,
  Hash,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function UserHomePage() {
  const [activeNav, setActiveNav] = useState("Discover");

  const navItems = [
    { label: "Discover", icon: Compass },
    { label: "Have", icon: Briefcase },
    { label: "Data", icon: BarChart3 },
    { label: "Customize", icon: SlidersHorizontal },
  ];

  const resumes = [
    { name: "Software Engineer", color: "bg-emerald-500" },
    { name: "Product Manager", color: "bg-amber-500" },
    { name: "UX Designer", color: "bg-purple-500" },
    { name: "Data Analyst", color: "bg-blue-500" },
  ];

  const teams = [
    { name: "design", count: 6 },
    { name: "engineering", count: 24 },
    { name: "growth", count: 4 },
  ];

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar className="border-r">
          <SidebarHeader className="px-3 pt-3 pb-2">
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-lg p-2 hover:bg-sidebar-accent"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-800 text-white text-sm font-medium">
                A
              </div>
              <div className="flex flex-1 flex-col items-start text-left">
                <span className="text-sm font-medium leading-tight">
                  resume gen
                </span>
                <span className="text-xs text-muted-foreground tracking-wide uppercase">
                  get that jawwb
                </span>
              </div>
              <ChevronDown className="size-4 text-muted-foreground" />
            </button>
          </SidebarHeader>

          <SidebarContent className="px-2">
            <div className="px-2 pb-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Quick find…"
                  className="h-8 pl-8 pr-10 text-sm bg-background shadow-none"
                />
                <Kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] h-5 px-1.5">
                  ⌘K
                </Kbd>
              </div>
            </div>

            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton
                    isActive={activeNav === item.label}
                    onClick={() => setActiveNav(item.label)}
                  >
                    <item.icon className="size-4 shrink-0" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>

            <Separator className="my-2" />

            <SidebarGroup>
              <SidebarGroupLabel>RESUMES</SidebarGroupLabel>
              <SidebarMenu>
                {resumes.map((resume) => (
                  <SidebarMenuItem key={resume.name}>
                    <SidebarMenuButton>
                      <span
                        className={`size-2 shrink-0 rounded-full ${resume.color}`}
                      />
                      <span>{resume.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton className="text-muted-foreground">
                    <Plus className="size-4 shrink-0" />
                    <span>New resume</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>TEAMS</SidebarGroupLabel>
              <SidebarMenu>
                {teams.map((team) => (
                  <SidebarMenuItem key={team.name}>
                    <SidebarMenuButton>
                      <Hash className="size-4 shrink-0 text-muted-foreground" />
                      <span>{team.name}</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{team.count}</SidebarMenuBadge>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t p-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-8">
                <AvatarFallback className="bg-neutral-800 text-white text-xs font-medium">
                  S
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium leading-tight">
                  Sean Brydon
                </span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Online
                </span>
              </div>
              <button
                type="button"
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                <Settings className="size-4" />
                <span className="sr-only">Settings</span>
              </button>
            </div>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <span className="text-xs font-medium tracking-widest uppercase">
              Main pane
            </span>
            <span className="text-sm">Sidebar showcase — content omitted.</span>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
