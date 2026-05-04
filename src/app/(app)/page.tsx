import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function HomePage() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar activeNav="Discover" />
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
