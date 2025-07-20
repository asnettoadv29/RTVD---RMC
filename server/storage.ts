import { projects, type Project, type InsertProject } from "@shared/schema";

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

export class MemStorage implements IStorage {
  private projects: Map<number, Project>;
  private currentId: number;

  constructor() {
    this.projects = new Map();
    this.currentId = 1;
  }

  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = this.currentId++;
    const now = new Date();
    const project: Project = { 
      ...insertProject, 
      id,
      name: `TVCA-${insertProject.municipality.substring(0, 3).toUpperCase()}-${id.toString().padStart(3, '0')}`,
      currentResponsible: insertProject.currentResponsible || null,
      transmitter: insertProject.transmitter || null,
      receptionAntenna: insertProject.receptionAntenna || null,
      transmissionAntenna: insertProject.transmissionAntenna || null,
      cablesConnectors: insertProject.cablesConnectors || null,
      lnb: insertProject.lnb || null,
      filters: insertProject.filters || null,
      purchaseManager: insertProject.purchaseManager || null,
      technicalManager: insertProject.technicalManager || null,
      installationTeam: insertProject.installationTeam || null,
      localContact: insertProject.localContact || null,
      pendingItems: insertProject.pendingItems || null,
      createdAt: now,
      updatedAt: now
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const existing = this.projects.get(id);
    if (!existing) return undefined;

    const updated: Project = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.projects.set(id, updated);
    return updated;
  }

  async deleteProject(id: number): Promise<boolean> {
    return this.projects.delete(id);
  }

  async getProjectStats(): Promise<{
    total: number;
    inProgress: number;
    delayed: number;
    completed: number;
  }> {
    const allProjects = Array.from(this.projects.values());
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

export const storage = new MemStorage();
