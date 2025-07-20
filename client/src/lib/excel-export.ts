import * as XLSX from "xlsx";
import type { Project } from "@shared/schema";

export function exportToExcel(projects: Project[]) {
  // Prepare data for Excel export
  const excelData = projects.map(project => ({
    "Projeto": project.name,
    "Município": project.municipality,
    "Canal": project.channel,
    "Data Início": new Date(project.startDate).toLocaleDateString('pt-BR'),
    "Data Final": new Date(project.endDate).toLocaleDateString('pt-BR'),
    "Status": project.status === "em-andamento" ? "Em andamento" : 
              project.status === "atrasado" ? "Atrasado" : "Concluído",
    "Andamento com": project.currentResponsible === "tecnologia" ? "Tecnologia" :
                     project.currentResponsible === "compras" ? "Compras" :
                     project.currentResponsible === "prefeitura" ? "Prefeitura" : "",
    "Transmissor": project.transmitter || "",
    "Antena Recepção": project.receptionAntenna || "",
    "Antena Transmissão": project.transmissionAntenna || "",
    "Cabos e Conectores": project.cablesConnectors || "",
    "LNB": project.lnb || "",
    "Filtros": project.filters || "",
    "Responsável Compra": project.purchaseManager || "",
    "Responsável Técnico": project.technicalManager || "",
    "Equipe Instalação": project.installationTeam || "",
    "Contato Local": project.localContact || "",
    "Pendências": project.pendingItems || "",
    "Criado em": project.createdAt ? new Date(project.createdAt).toLocaleDateString('pt-BR') : "",
  }));

  // Create workbook and worksheet
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(excelData);

  // Set column widths
  const colWidths = [
    { wch: 15 }, // Projeto
    { wch: 20 }, // Município
    { wch: 12 }, // Canal
    { wch: 12 }, // Data Início
    { wch: 12 }, // Data Final
    { wch: 15 }, // Status
    { wch: 15 }, // Andamento com
    { wch: 20 }, // Transmissor
    { wch: 20 }, // Antena Recepção
    { wch: 20 }, // Antena Transmissão
    { wch: 25 }, // Cabos e Conectores
    { wch: 15 }, // LNB
    { wch: 15 }, // Filtros
    { wch: 20 }, // Responsável Compra
    { wch: 20 }, // Responsável Técnico
    { wch: 30 }, // Equipe Instalação
    { wch: 30 }, // Contato Local
    { wch: 40 }, // Pendências
    { wch: 12 }, // Criado em
  ];
  
  worksheet['!cols'] = colWidths;

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, "Projetos TVCA");

  // Generate filename with current date
  const currentDate = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
  const filename = `Projetos_TVCA_${currentDate}.xlsx`;

  // Save file
  XLSX.writeFile(workbook, filename);
}
