import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Radio, 
  Plus, 
  FileSpreadsheet, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  FolderKanban,
  Edit,
  Eye,
  BarChart3,
  LogOut,
  Shield
} from "lucide-react";
import { ProjectModal } from "@/components/project-modal";
import { StatusBadge } from "@/components/status-badge";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";
import { LoginModal } from "@/components/login-modal";
import { exportToExcel } from "@/lib/excel-export";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import type { Project } from "@shared/schema";

export default function Dashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [responsibleFilter, setResponsibleFilter] = useState<string>("all");
  const [municipalityFilter, setMunicipalityFilter] = useState<string>("");
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const { toast } = useToast();
  const { isAuthenticated, login, logout, getRemainingTimeFormatted } = useAuth();

  // Fetch projects
  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Fetch stats
  const { data: stats = { total: 0, inProgress: 0, delayed: 0, completed: 0 } } = useQuery<{
    total: number;
    inProgress: number;
    delayed: number;
    completed: number;
  }>({
    queryKey: ["/api/projects/stats"],
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete project');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects/stats"] });
      toast({
        title: "Projeto excluído",
        description: "O projeto foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o projeto.",
        variant: "destructive",
      });
    },
  });

  // Filter projects
  const filteredProjects = projects.filter((project: Project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.municipality.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.channel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    const matchesResponsible = responsibleFilter === "all" || project.currentResponsible === responsibleFilter;
    const matchesMunicipality = !municipalityFilter || project.municipality.toLowerCase().includes(municipalityFilter.toLowerCase());
    
    return matchesSearch && matchesStatus && matchesResponsible && matchesMunicipality;
  });

  const requireAuth = (action: () => void) => {
    if (isAuthenticated) {
      action();
    } else {
      setPendingAction(() => action);
      setShowLoginModal(true);
    }
  };

  const handleLogin = async (password: string): Promise<boolean> => {
    const success = await login(password);
    if (success && pendingAction) {
      pendingAction();
      setPendingAction(null);
      toast({
        title: "Acesso autorizado",
        description: "Você pode agora editar os projetos.",
      });
    }
    return success;
  };

  const handleNewProject = () => {
    requireAuth(() => {
      setEditingProject(null);
      setIsModalOpen(true);
    });
  };

  const handleEditProject = (project: Project) => {
    requireAuth(() => {
      setEditingProject(project);
      setIsModalOpen(true);
    });
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Sessão encerrada",
      description: "Você foi desconectado com sucesso.",
    });
  };

  const handleExportExcel = () => {
    exportToExcel(filteredProjects);
    toast({
      title: "Exportação concluída",
      description: "Os dados foram exportados para Excel com sucesso.",
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ms-blue mx-auto"></div>
          <p className="mt-4 text-ms-text-secondary">Carregando projetos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ms-neutral">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Radio className="text-ms-blue text-2xl" />
            <h1 className="text-2xl font-semibold text-ms-text">Plano de Ação TV Digital</h1>
          </div>
          <div className="flex items-center space-x-4">
            {isAuthenticated && (
              <div className="flex items-center text-sm text-ms-text-secondary bg-green-50 px-3 py-1 rounded-full">
                <Shield className="h-4 w-4 mr-1 text-green-600" />
                Sessão ativa: {getRemainingTimeFormatted()}
              </div>
            )}
            <Button onClick={handleNewProject} className="bg-ms-blue text-white hover:bg-ms-blue-dark">
              <Plus className="h-4 w-4 mr-2" />
              Novo Projeto
            </Button>
            <Button 
              onClick={() => setShowAnalytics(!showAnalytics)} 
              variant={showAnalytics ? "default" : "outline"}
              className={showAnalytics ? "bg-ms-blue text-white hover:bg-ms-blue-dark" : ""}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              {showAnalytics ? "Ocultar Gráficos" : "Ver Gráficos"}
            </Button>
            <Button onClick={handleExportExcel} className="bg-ms-success text-white hover:bg-green-700">
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Exportar Excel
            </Button>
            {isAuthenticated && (
              <Button onClick={handleLogout} variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="px-6 py-6">
        {/* Analytics Dashboard */}
        {showAnalytics && (
          <div className="mb-8">
            <AnalyticsDashboard projects={projects} />
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ms-text-secondary">Total de Projetos</p>
                  <p className="text-3xl font-bold text-ms-text">{stats.total}</p>
                </div>
                <FolderKanban className="h-8 w-8 text-ms-blue" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ms-text-secondary">Em Andamento</p>
                  <p className="text-3xl font-bold text-ms-blue">{stats.inProgress}</p>
                </div>
                <Clock className="h-8 w-8 text-ms-blue" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ms-text-secondary">Atrasados</p>
                  <p className="text-3xl font-bold text-ms-warning">{stats.delayed}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-ms-warning" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ms-text-secondary">Concluídos</p>
                  <p className="text-3xl font-bold text-ms-success">{stats.completed}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-ms-success" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border border-gray-200 p-6 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-64">
              <Input
                type="text"
                placeholder="Pesquisar projetos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48 focus:ring-2 focus:ring-ms-blue focus:border-ms-blue">
                <SelectValue placeholder="Todos os Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                <SelectItem value="em-andamento">Em Andamento</SelectItem>
                <SelectItem value="atrasado">Atrasado</SelectItem>
                <SelectItem value="concluido">Concluído</SelectItem>
              </SelectContent>
            </Select>
            <Select value={responsibleFilter} onValueChange={setResponsibleFilter}>
              <SelectTrigger className="w-48 focus:ring-2 focus:ring-ms-blue focus:border-ms-blue">
                <SelectValue placeholder="Andamento com" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Responsáveis</SelectItem>
                <SelectItem value="tecnologia">Tecnologia</SelectItem>
                <SelectItem value="compras">Compras</SelectItem>
                <SelectItem value="prefeitura">Prefeitura</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="text"
              placeholder="Filtrar por município..."
              value={municipalityFilter}
              onChange={(e) => setMunicipalityFilter(e.target.value)}
              className="w-48 focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
            />
          </div>
        </Card>

        {/* Projects Table */}
        <Card className="border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-ms-text">Projetos de Instalação TVCA</h2>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-ms-neutral-light">
                <TableRow>
                  <TableHead className="text-ms-text-secondary font-medium">Projeto</TableHead>
                  <TableHead className="text-ms-text-secondary font-medium">Município</TableHead>
                  <TableHead className="text-ms-text-secondary font-medium">Canal</TableHead>
                  <TableHead className="text-ms-text-secondary font-medium">Data Início</TableHead>
                  <TableHead className="text-ms-text-secondary font-medium">Data Final</TableHead>
                  <TableHead className="text-ms-text-secondary font-medium">Status</TableHead>
                  <TableHead className="text-ms-text-secondary font-medium">Andamento com</TableHead>
                  <TableHead className="text-ms-text-secondary font-medium">Responsável Técnico</TableHead>
                  <TableHead className="text-ms-text-secondary font-medium">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProjects.map((project: Project) => (
                  <TableRow key={project.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="font-medium text-ms-text">{project.name}</div>
                      <div className="text-sm text-ms-text-secondary">Instalação digital {project.municipality}</div>
                    </TableCell>
                    <TableCell className="text-ms-text">{project.municipality}</TableCell>
                    <TableCell className="text-ms-text">{project.channel}</TableCell>
                    <TableCell className="text-ms-text">{formatDate(project.startDate)}</TableCell>
                    <TableCell className="text-ms-text">{formatDate(project.endDate)}</TableCell>
                    <TableCell>
                      <StatusBadge status={project.status} endDate={project.endDate} />
                    </TableCell>
                    <TableCell className="text-ms-text">
                      {project.currentResponsible === "tecnologia" && "Tecnologia"}
                      {project.currentResponsible === "compras" && "Compras"}
                      {project.currentResponsible === "prefeitura" && "Prefeitura"}
                      {!project.currentResponsible && "-"}
                    </TableCell>
                    <TableCell className="text-ms-text">{project.technicalManager || '-'}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditProject(project)}
                          className="text-ms-blue hover:text-ms-blue-dark"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditProject(project)}
                          className="text-ms-text-secondary hover:text-ms-text"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredProjects.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-ms-text-secondary">
                      {searchTerm || (statusFilter !== "all") || (responsibleFilter !== "all") || municipalityFilter 
                        ? "Nenhum projeto encontrado com os filtros aplicados." 
                        : "Nenhum projeto cadastrado. Clique em 'Novo Projeto' para começar."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* Project Modal */}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        project={editingProject}
      />

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          setPendingAction(null);
        }}
        onLogin={handleLogin}
      />
    </div>
  );
}
