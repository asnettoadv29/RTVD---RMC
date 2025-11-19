import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Printer, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import type { Project } from "@shared/schema";

interface FieldConfig {
  id: string;
  label: string;
  getValue: (project: Project) => string;
}

// Helper function to check if a project is delayed
const isProjectDelayed = (project: Project): boolean => {
  if (project.status === "concluido") return false;
  if (project.status === "atrasado") return true;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = new Date(project.endDate);
  endDate.setHours(0, 0, 0, 0);
  
  return endDate < today;
};

const availableFields: FieldConfig[] = [
  { id: "name", label: "Nome do Projeto", getValue: (p) => p.name || "-" },
  { id: "municipality", label: "Município", getValue: (p) => p.municipality || "-" },
  { id: "channel", label: "Canal", getValue: (p) => p.channel || "-" },
  { id: "status", label: "Status", getValue: (p) => {
    // Calculate actual status including delayed projects
    if (isProjectDelayed(p)) {
      return "Atrasado";
    }
    
    const statusMap: Record<string, string> = {
      "planejamento": "Planejamento",
      "em-andamento": "Em Andamento",
      "atrasado": "Atrasado",
      "concluido": "Concluído"
    };
    return p.status ? (statusMap[p.status] || p.status) : "-";
  }},
  { id: "startDate", label: "Data Início", getValue: (p) => {
    if (!p.startDate) return "-";
    return new Date(p.startDate).toLocaleDateString('pt-BR');
  }},
  { id: "endDate", label: "Data Fim", getValue: (p) => {
    if (!p.endDate) return "-";
    return new Date(p.endDate).toLocaleDateString('pt-BR');
  }},
  { id: "currentResponsible", label: "Responsável Atual", getValue: (p) => {
    const respMap: Record<string, string> = {
      "tecnologia": "Tecnologia",
      "comercial": "Comercial",
      "juridico": "Jurídico",
      "prefeitura": "Prefeitura"
    };
    return p.currentResponsible ? (respMap[p.currentResponsible] || p.currentResponsible) : "-";
  }},
  { id: "transmitter", label: "Transmissor", getValue: (p) => p.transmitter || "-" },
  { id: "receptionAntenna", label: "Antena Recepção", getValue: (p) => p.receptionAntenna || "-" },
  { id: "transmissionAntenna", label: "Antena Transmissão", getValue: (p) => p.transmissionAntenna || "-" },
  { id: "cablesConnectors", label: "Cabos e Conectores", getValue: (p) => p.cablesConnectors || "-" },
  { id: "lnb", label: "LNB", getValue: (p) => p.lnb || "-" },
  { id: "filters", label: "Filtros", getValue: (p) => p.filters || "-" },
  { id: "purchaseManager", label: "Gestor Compras", getValue: (p) => p.purchaseManager || "-" },
  { id: "observation", label: "Observação", getValue: (p) => p.observation || "-" },
  { id: "installationTeam", label: "Equipe Instalação", getValue: (p) => p.installationTeam || "-" },
  { id: "localContact", label: "Contato Local", getValue: (p) => p.localContact || "-" },
  { id: "pendingItems", label: "Pendências", getValue: (p) => p.pendingItems || "-" },
];

export default function PrintPage() {
  const [selectedFields, setSelectedFields] = useState<Set<string>>(
    new Set(["municipality", "channel", "status", "observation"])
  );

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const toggleField = (fieldId: string) => {
    setSelectedFields(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fieldId)) {
        newSet.delete(fieldId);
      } else {
        newSet.add(fieldId);
      }
      return newSet;
    });
  };

  const selectedFieldConfigs = availableFields.filter(f => selectedFields.has(f.id));

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-ms-bg p-4 flex items-center justify-center">
        <p className="text-ms-text">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ms-bg">
      {/* Controles - ocultos na impressão */}
      <div className="no-print bg-white border-b border-gray-200 p-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="outline" size="sm" data-testid="button-back">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar
                </Button>
              </Link>
              <h1 className="text-2xl font-bold text-ms-text">Configurar Impressão</h1>
            </div>
            <Button 
              onClick={handlePrint} 
              className="bg-ms-blue hover:bg-ms-blue-dark text-white"
              data-testid="button-print"
            >
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Selecione os campos a serem impressos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {availableFields.map((field) => (
                  <div key={field.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={field.id}
                      checked={selectedFields.has(field.id)}
                      onCheckedChange={() => toggleField(field.id)}
                      data-testid={`checkbox-${field.id}`}
                    />
                    <label
                      htmlFor={field.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {field.label}
                    </label>
                  </div>
                ))}
              </div>
              
              {selectedFields.size === 0 && (
                <p className="text-sm text-red-600 mt-4">
                  Selecione pelo menos um campo para imprimir.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Conteúdo para impressão */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="print-header text-center mb-8">
          <h1 className="text-3xl font-bold text-ms-text mb-2">Plano de Ação TV Digital</h1>
          <p className="text-sm text-gray-600">
            Relatório de Projetos - {new Date().toLocaleDateString('pt-BR')}
          </p>
        </div>

        {selectedFields.size === 0 ? (
          <div className="text-center py-12 no-print">
            <p className="text-ms-text-secondary">
              Selecione campos acima para visualizar a impressão
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse print-table">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  {selectedFieldConfigs.map((field) => (
                    <th
                      key={field.id}
                      className="p-3 text-left text-sm font-semibold text-gray-700 border border-gray-300"
                    >
                      {field.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((project, index) => (
                  <tr
                    key={project.id}
                    className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    data-testid={`row-project-${project.id}`}
                  >
                    {selectedFieldConfigs.map((field) => (
                      <td
                        key={field.id}
                        className="p-3 text-sm text-gray-800 border border-gray-300"
                      >
                        {field.getValue(project)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {projects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-ms-text-secondary">Nenhum projeto encontrado</p>
          </div>
        )}

        {/* Rodapé da impressão */}
        <div className="print-footer mt-8 pt-4 border-t border-gray-300 text-center text-xs text-gray-600">
          <p>Plano de Ação TV Digital - Total de projetos: {projects.length}</p>
          <p>Impresso em: {new Date().toLocaleString('pt-BR')}</p>
        </div>
      </div>

      {/* Estilos para impressão */}
      <style>{`
        @media print {
          body {
            background: white;
          }
          
          .no-print {
            display: none !important;
          }
          
          .print-header {
            margin-bottom: 24px;
          }
          
          .print-table {
            page-break-inside: auto;
            font-size: 10pt;
          }
          
          .print-table tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
          
          .print-table thead {
            display: table-header-group;
          }
          
          .print-table tfoot {
            display: table-footer-group;
          }
          
          .print-footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            padding: 10px;
            background: white;
          }
          
          @page {
            margin: 1cm;
            size: landscape;
          }
        }
        
        @media screen {
          .print-table {
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
        }
      `}</style>
    </div>
  );
}
