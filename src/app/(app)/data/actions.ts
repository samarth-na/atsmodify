"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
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

export interface ProfileInput {
  name: string;
  email: string;
  summary: string;
  location: string;
  phoneNumber: string;
}

export interface NamedDescInput {
  id?: string;
  name: string;
  description: string;
}

export interface SkillInput {
  id?: string;
  name: string;
}

export interface SaveDataInput {
  profile: ProfileInput;
  experiences: NamedDescInput[];
  education: NamedDescInput[];
  projects: NamedDescInput[];
  headlines: NamedDescInput[];
  skills: SkillInput[];
}

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Unauthorized");
  return session.user.id;
}

export async function saveProfile(
  input: ProfileInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId();
    await db
      .update(user)
      .set({
        name: input.name,
        email: input.email,
        summary: input.summary,
        location: input.location,
        phoneNumber: input.phoneNumber,
      })
      .where(eq(user.id, userId));
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export async function saveExperiences(
  input: NamedDescInput[],
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId();
    await db.delete(experience).where(eq(experience.userId, userId));
    if (input.length > 0) {
      await db.insert(experience).values(
        input.map((e) => ({
          id: e.id ?? crypto.randomUUID(),
          name: e.name,
          description: e.description,
          userId,
        })),
      );
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export async function saveEducation(
  input: NamedDescInput[],
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId();
    await db.delete(education).where(eq(education.userId, userId));
    if (input.length > 0) {
      await db.insert(education).values(
        input.map((e) => ({
          id: e.id ?? crypto.randomUUID(),
          name: e.name,
          description: e.description,
          userId,
        })),
      );
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export async function saveProjects(
  input: NamedDescInput[],
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId();
    await db.delete(projects).where(eq(projects.userId, userId));
    if (input.length > 0) {
      await db.insert(projects).values(
        input.map((e) => ({
          id: e.id ?? crypto.randomUUID(),
          name: e.name,
          description: e.description,
          userId,
        })),
      );
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export async function saveHeadlines(
  input: NamedDescInput[],
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId();
    await db.delete(headline).where(eq(headline.userId, userId));
    if (input.length > 0) {
      await db.insert(headline).values(
        input.map((e) => ({
          id: e.id ?? crypto.randomUUID(),
          name: e.name,
          description: e.description,
          userId,
        })),
      );
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export async function saveSkills(
  input: SkillInput[],
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId();
    await db.delete(userSkill).where(eq(userSkill.userId, userId));

    const skillIds: string[] = [];
    for (const s of input) {
      if (s.id) {
        skillIds.push(s.id);
      } else {
        const existing = await db
          .select({ id: skill.id })
          .from(skill)
          .where(eq(skill.name, s.name))
          .limit(1);
        if (existing.length > 0) {
          skillIds.push(existing[0].id);
        } else {
          const newId = crypto.randomUUID();
          await db.insert(skill).values({ id: newId, name: s.name });
          skillIds.push(newId);
        }
      }
    }

    if (skillIds.length > 0) {
      await db
        .insert(userSkill)
        .values(skillIds.map((skillId) => ({ userId, skillId })));
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}
