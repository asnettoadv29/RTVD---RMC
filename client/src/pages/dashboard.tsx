import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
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
  Shield,
  Trash2,
  Printer,
  LayoutDashboard
} from "lucide-react";
import { Link } from "wouter";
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

  // Filter projects
  const filteredProjects = projects.filter((project: Project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.municipality.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.channel.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Handle delayed status filter separately
    let matchesStatus = true;
    if (statusFilter === "atrasado") {
      matchesStatus = isProjectDelayed(project);
    } else if (statusFilter !== "all") {
      matchesStatus = project.status === statusFilter;
    }
    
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

  const handleDeleteProject = (id: number) => {
    requireAuth(() => {
      deleteMutation.mutate(id);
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
      <header className="bg-white shadow-sm border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex flex-col space-y-4 lg:flex-row lg:justify-between lg:items-center lg:space-y-0">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <Radio className="text-ms-blue text-xl sm:text-2xl" />
            <h1 className="text-lg sm:text-xl lg:text-2xl font-semibold text-ms-text">Plano de Ação TV Digital</h1>
          </div>
          
          {/* Mobile-responsive action buttons */}
          <div className="flex flex-col space-y-3 lg:flex-row lg:items-center lg:space-y-0 lg:space-x-4">
            {/* Session indicator - hide on small screens */}
            {isAuthenticated && (
              <div className="hidden lg:flex items-center text-sm text-ms-text-secondary bg-green-50 px-3 py-1 rounded-full">
                <Shield className="h-4 w-4 mr-1 text-green-600" />
                Sessão ativa: {getRemainingTimeFormatted()}
              </div>
            )}
            
            {/* Action buttons - responsive layout */}
            <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 lg:space-x-4">
              <Button onClick={handleNewProject} className="w-full sm:w-auto bg-ms-blue text-white hover:bg-ms-blue-dark">
                <Plus className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Novo Projeto</span>
                <span className="sm:hidden">Novo</span>
              </Button>
              <Button 
                onClick={() => setShowAnalytics(!showAnalytics)} 
                variant={showAnalytics ? "default" : "outline"}
                className={`w-full sm:w-auto ${showAnalytics ? "bg-ms-blue text-white hover:bg-ms-blue-dark" : ""}`}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">{showAnalytics ? "Ocultar Gráficos" : "Ver Gráficos"}</span>
                <span className="sm:hidden">Gráficos</span>
              </Button>
              <Button onClick={handleExportExcel} className="w-full sm:w-auto bg-ms-success text-white hover:bg-green-700" data-testid="button-export-excel">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Exportar Excel</span>
                <span className="sm:hidden">Excel</span>
              </Button>
              <Link href="/floor-editor">
                <Button variant="outline" className="w-full sm:w-auto border-amber-300 text-amber-700 hover:bg-amber-50" data-testid="button-floor-editor">
                  <LayoutDashboard className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Planta Baixa</span>
                  <span className="sm:hidden">Planta</span>
                </Button>
              </Link>
              <Link href="/print">
                <Button variant="outline" className="w-full sm:w-auto" data-testid="button-print-page">
                  <Printer className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Imprimir</span>
                  <span className="sm:hidden">Imprimir</span>
                </Button>
              </Link>
              {isAuthenticated && (
                <Button onClick={handleLogout} variant="outline" className="w-full sm:w-auto text-red-600 border-red-200 hover:bg-red-50" data-testid="button-logout">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair
                </Button>
              )}
            </div>
            
            {/* Mobile session indicator */}
            {isAuthenticated && (
              <div className="flex lg:hidden items-center justify-center text-xs text-ms-text-secondary bg-green-50 px-3 py-1 rounded-full">
                <Shield className="h-3 w-3 mr-1 text-green-600" />
                Sessão: {getRemainingTimeFormatted()}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="px-4 sm:px-6 py-6">
        {/* Analytics Dashboard */}
        {showAnalytics && (
          <div className="mb-8">
            <AnalyticsDashboard projects={projects} />
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <Card className="border border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ms-text-secondary">Total de Projetos</p>
                  <p className="text-2xl sm:text-3xl font-bold text-ms-text">{stats.total}</p>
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
                  <p className="text-2xl sm:text-3xl font-bold text-ms-blue">{stats.inProgress}</p>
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
                  <p className="text-2xl sm:text-3xl font-bold text-ms-danger">{stats.delayed}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-ms-danger" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ms-text-secondary">Concluídos</p>
                  <p className="text-2xl sm:text-3xl font-bold text-ms-success">{stats.completed}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-ms-success" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border border-gray-200 p-4 sm:p-6 mb-6">
          <div className="flex flex-col space-y-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 sm:space-y-0">
            <div className="flex-1 min-w-0 sm:min-w-64">
              <Input
                type="text"
                placeholder="Pesquisar projetos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
              />
            </div>
            <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48 focus:ring-2 focus:ring-ms-blue focus:border-ms-blue">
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
                <SelectTrigger className="w-full sm:w-48 focus:ring-2 focus:ring-ms-blue focus:border-ms-blue">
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
                className="w-full sm:w-48 focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
              />
            </div>
          </div>
        </Card>

        {/* Projects Table - Desktop */}
        <Card className="border border-gray-200 overflow-hidden hidden lg:block">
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
                  <TableHead className="text-ms-text-secondary font-medium">Observação</TableHead>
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
                    <TableCell className="text-ms-text">{project.observation || '-'}</TableCell>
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
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja excluir o projeto "{project.name}"? 
                                Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteProject(project.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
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

        {/* Projects Cards - Mobile & Tablet */}
        <div className="space-y-4 lg:hidden">
          {filteredProjects.map((project: Project) => (
            <Card key={project.id} className="border border-gray-200 p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-medium text-ms-text">{project.name}</h3>
                    <p className="text-sm text-ms-text-secondary">{project.municipality} - Canal {project.channel}</p>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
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
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir o projeto "{project.name}"? 
                            Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteProject(project.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-ms-text-secondary">Início:</span>
                    <p className="text-ms-text">{formatDate(project.startDate)}</p>
                  </div>
                  <div>
                    <span className="text-ms-text-secondary">Fim:</span>
                    <p className="text-ms-text">{formatDate(project.endDate)}</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 items-center">
                  <StatusBadge status={project.status} endDate={project.endDate} />
                  {project.currentResponsible && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {project.currentResponsible === "tecnologia" && "Tecnologia"}
                      {project.currentResponsible === "compras" && "Compras"}
                      {project.currentResponsible === "prefeitura" && "Prefeitura"}
                    </span>
                  )}
                </div>
                
                {project.observation && (
                  <div className="text-sm">
                    <span className="text-ms-text-secondary">Observação:</span>
                    <span className="text-ms-text ml-1">{project.observation}</span>
                  </div>
                )}
              </div>
            </Card>
          ))}
          
          {filteredProjects.length === 0 && (
            <Card className="border border-gray-200 p-8 text-center">
              <p className="text-ms-text-secondary">
                {searchTerm || (statusFilter !== "all") || (responsibleFilter !== "all") || municipalityFilter 
                  ? "Nenhum projeto encontrado com os filtros aplicados." 
                  : "Nenhum projeto cadastrado. Clique em 'Novo Projeto' para começar."}
              </p>
            </Card>
          )}
        </div>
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
