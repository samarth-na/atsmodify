import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { DataForm } from "@/components/data-form";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getUserData } from "./data";

export default async function DataPage() {
  const data = await getUserData();

  if (data === null) {
    redirect("/auth/login");
  }

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar activeNav="Data" />
        <SidebarInset>
          <DataForm
            initialData={{
              profile: data.profile,
              experiences: data.experiences,
              education: data.education,
              projects: data.projects,
              headlines: data.headlines,
              skills: data.skills,
            }}
            allSkills={data.allSkills}
          />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
