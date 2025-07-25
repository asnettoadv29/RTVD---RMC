import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  municipality: text("municipality").notNull(),
  channel: text("channel").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  status: text("status").notNull().default("em-andamento"),
  currentResponsible: text("current_responsible"),
  
  // Equipment
  transmitter: text("transmitter"),
  receptionAntenna: text("reception_antenna"),
  transmissionAntenna: text("transmission_antenna"),
  cablesConnectors: text("cables_connectors"),
  lnb: text("lnb"),
  filters: text("filters"),
  
  // Personnel
  purchaseManager: text("purchase_manager"),
  observation: text("observation"),
  installationTeam: text("installation_team"),
  localContact: text("local_contact"),
  
  // Other
  pendingItems: text("pending_items"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  name: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  startDate: z.string().min(1, "Data de início é obrigatória"),
  endDate: z.string().min(1, "Data final é obrigatória"),
  municipality: z.string().min(1, "Município é obrigatório"),
  channel: z.string().min(1, "Canal é obrigatório"),
  status: z.enum(["em-andamento", "atrasado", "concluido"]).default("em-andamento"),
  currentResponsible: z.enum(["tecnologia", "compras", "prefeitura"]).optional(),
  transmitter: z.string().optional(),
  receptionAntenna: z.string().optional(),
  transmissionAntenna: z.string().optional(),
  cablesConnectors: z.string().optional(),
  lnb: z.string().optional(),
  filters: z.string().optional(),
  purchaseManager: z.string().optional(),
  observation: z.string().optional(),
  installationTeam: z.string().optional(),
  localContact: z.string().optional(),
  pendingItems: z.string().optional(),
});

// Project Photos table
export const projectPhotos = pgTable("project_photos", {
  id: serial("id").primaryKey(),
  projectId: serial("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  originalName: text("original_name").notNull(),
  description: text("description"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Relations
export const projectRelations = {
  photos: {
    from: projects,
    to: projectPhotos,
    relationship: "one-to-many",
  },
};

export const insertProjectPhotoSchema = createInsertSchema(projectPhotos).omit({
  id: true,
  uploadedAt: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertProjectPhoto = z.infer<typeof insertProjectPhotoSchema>;
export type ProjectPhoto = typeof projectPhotos.$inferSelect;
