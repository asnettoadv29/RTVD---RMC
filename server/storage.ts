import { projects, type Project, type InsertProject } from "@shared/schema";
import { db } from "./db";
import { eq, count, desc } from "drizzle-orm";

export interface IStorage {
  getProject(id: number): Promise<Project | undefined>;
  getProjects(): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<boolean>;
  getProjectStats(): Promise<{
    total: number;
    inProgress: number;
    delayed: number;
    completed: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    // Generate project name with municipality prefix
    const municipalityPrefix = insertProject.municipality.substring(0, 3).toUpperCase();
    
    // Count existing projects for this municipality
    const [result] = await db
      .select({ count: count() })
      .from(projects)
      .where(eq(projects.municipality, insertProject.municipality));
    
    const projectCount = result.count + 1;
    const projectName = `TVCA-${municipalityPrefix}-${projectCount.toString().padStart(3, '0')}`;

    const now = new Date();
    const [project] = await db
      .insert(projects)
      .values({
        ...insertProject,
        name: projectName,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    
    return project;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();
    
    return project || undefined;
  }

  async deleteProject(id: number): Promise<boolean> {
    const result = await db
      .delete(projects)
      .where(eq(projects.id, id));
    
    return (result.rowCount ?? 0) > 0;
  }

  async getProjectStats(): Promise<{
    total: number;
    inProgress: number;
    delayed: number;
    completed: number;
  }> {
    const allProjects = await db.select().from(projects);
    const now = new Date();
    
    return {
      total: allProjects.length,
      inProgress: allProjects.filter(p => p.status === "em-andamento").length,
      delayed: allProjects.filter(p => {
        if (p.status === "concluido") return false;
        return new Date(p.endDate) < now;
      }).length,
      completed: allProjects.filter(p => p.status === "concluido").length,
    };
  }
}

export const storage = new DatabaseStorage();
