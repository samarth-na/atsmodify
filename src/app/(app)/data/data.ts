import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  education,
  experience,
  headline,
  projects,
  skill,
  user,
  userSkill,
} from "@/db/schema";
import { auth } from "@/lib/auth";

export async function getUserData() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) redirect("/auth/login");

  const userId = session.user.id;

  const [userRow] = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (!userRow) return null;

  const experiences = await db
    .select()
    .from(experience)
    .where(eq(experience.userId, userId));

  const educations = await db
    .select()
    .from(education)
    .where(eq(education.userId, userId));

  const projectsList = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId));

  const headlines = await db
    .select()
    .from(headline)
    .where(eq(headline.userId, userId));

  const userSkills = await db
    .select({ skillId: userSkill.skillId, name: skill.name })
    .from(userSkill)
    .innerJoin(skill, eq(userSkill.skillId, skill.id))
    .where(eq(userSkill.userId, userId));

  const allSkills = await db.select().from(skill);

  return {
    profile: {
      name: userRow.name,
      email: userRow.email,
      summary: userRow.summary ?? "",
      location: userRow.location ?? "",
      phoneNumber: userRow.phoneNumber ?? "",
    },
    experiences: experiences.map((e) => ({
      id: e.id,
      name: e.name,
      description: e.description ?? "",
    })),
    education: educations.map((e) => ({
      id: e.id,
      name: e.name,
      description: e.description ?? "",
    })),
    projects: projectsList.map((e) => ({
      id: e.id,
      name: e.name,
      description: e.description ?? "",
    })),
    headlines: headlines.map((e) => ({
      id: e.id,
      name: e.name,
      description: e.description ?? "",
    })),
    skills: userSkills.map((s) => ({
      id: s.skillId,
      name: s.name,
    })),
    allSkills,
  };
}
