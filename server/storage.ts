import { 
  projects, 
  projectPhotos,
  type Project, 
  type InsertProject,
  type ProjectPhoto,
  type InsertProjectPhoto,
} from "@shared/schema";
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
  // Photo methods
  getProjectPhotos(projectId: number): Promise<ProjectPhoto[]>;
  addProjectPhoto(photo: InsertProjectPhoto): Promise<ProjectPhoto>;
  deleteProjectPhoto(id: number): Promise<boolean>;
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
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const isProjectDelayed = (project: any) => {
      if (project.status === "concluido") return false;
      
      // Se o status é explicitamente "atrasado", contar como atrasado
      if (project.status === "atrasado") return true;
      
      // Senão, verificar se a data de fim já passou
      const endDate = new Date(project.endDate);
      endDate.setHours(0, 0, 0, 0);
      return endDate < today;
    };
    
    const delayedProjects = allProjects.filter(isProjectDelayed);
    const inProgressProjects = allProjects.filter(p => p.status === "em-andamento" && !isProjectDelayed(p));
    const completedProjects = allProjects.filter(p => p.status === "concluido");
    
    return {
      total: allProjects.length,
      inProgress: inProgressProjects.length,
      delayed: delayedProjects.length,
      completed: completedProjects.length,
    };
  }

  // Photo methods
  async getProjectPhotos(projectId: number): Promise<ProjectPhoto[]> {
    return await db.select().from(projectPhotos).where(eq(projectPhotos.projectId, projectId));
  }

  async addProjectPhoto(photo: InsertProjectPhoto): Promise<ProjectPhoto> {
    const [newPhoto] = await db.insert(projectPhotos).values(photo).returning();
    return newPhoto;
  }

  async deleteProjectPhoto(id: number): Promise<boolean> {
    const result = await db.delete(projectPhotos).where(eq(projectPhotos.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

export const storage = new DatabaseStorage();
