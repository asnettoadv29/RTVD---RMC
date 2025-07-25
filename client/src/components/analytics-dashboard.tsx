import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import type { Project } from "@shared/schema";

interface AnalyticsDashboardProps {
  projects: Project[];
}

const COLORS = {
  "em-andamento": "#3B82F6",      // Azul
  "atrasado": "#F87171",          // Vermelho claro
  "concluido": "#10B981"          // Verde
};

const RESPONSIBLE_COLORS = {
  "tecnologia": "#8B5CF6",
  "compras": "#F59E0B",
  "prefeitura": "#06B6D4"
};

export function AnalyticsDashboard({ projects }: AnalyticsDashboardProps) {
  // Helper function to check if project is delayed
  const isProjectDelayed = (project: Project) => {
    if (project.status === "concluido") return false;
    
    // Se o status é explicitamente "atrasado", contar como atrasado
    if (project.status === "atrasado") return true;
    
    // Senão, verificar se a data de fim já passou
    const today = new Date();
    const endDate = new Date(project.endDate);
    today.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    return endDate < today;
  };

  // Status distribution data
  const delayedProjects = projects.filter(isProjectDelayed);
  const inProgressProjects = projects.filter(p => p.status === "em-andamento" && !isProjectDelayed(p));
  const completedProjects = projects.filter(p => p.status === "concluido");

  const statusData = [
    { name: "Em Andamento", value: inProgressProjects.length, color: COLORS["em-andamento"] },
    { name: "Atrasado", value: delayedProjects.length, color: COLORS["atrasado"] },
    { name: "Concluído", value: completedProjects.length, color: COLORS["concluido"] }
  ].filter(item => item.value > 0);

  // Projects by municipality
  const municipalityData = projects.reduce((acc, project) => {
    const existing = acc.find(item => item.municipality === project.municipality);
    const isDelayed = isProjectDelayed(project);
    const isInProgress = project.status === "em-andamento" && !isDelayed;
    const isCompleted = project.status === "concluido";
    
    if (existing) {
      existing.total += 1;
      if (isInProgress) existing.inProgress += 1;
      if (isCompleted) existing.completed += 1;
      if (isDelayed) existing.delayed += 1;
    } else {
      acc.push({
        municipality: project.municipality,
        total: 1,
        inProgress: isInProgress ? 1 : 0,
        completed: isCompleted ? 1 : 0,
        delayed: isDelayed ? 1 : 0
      });
    }
    return acc;
  }, [] as Array<{municipality: string, total: number, inProgress: number, completed: number, delayed: number}>);

  // Current responsible distribution
  const responsibleData = [
    { name: "Tecnologia", value: projects.filter(p => p.currentResponsible === "tecnologia").length, color: RESPONSIBLE_COLORS["tecnologia"] },
    { name: "Compras", value: projects.filter(p => p.currentResponsible === "compras").length, color: RESPONSIBLE_COLORS["compras"] },
    { name: "Prefeitura", value: projects.filter(p => p.currentResponsible === "prefeitura").length, color: RESPONSIBLE_COLORS["prefeitura"] }
  ].filter(item => item.value > 0);

  // Projects timeline (by month)
  const timelineData = projects.reduce((acc, project) => {
    const month = new Date(project.startDate).toLocaleDateString('pt-BR', { year: 'numeric', month: 'short' });
    const existing = acc.find(item => item.month === month);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ month, count: 1 });
    }
    return acc;
  }, [] as Array<{month: string, count: number}>)
  .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

  if (projects.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <p className="text-ms-text-secondary text-lg">Nenhum projeto cadastrado para exibir análises.</p>
          <p className="text-ms-text-secondary">Crie alguns projetos para ver os gráficos aqui.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-ms-text">Distribuição por Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Current Responsible Distribution */}
        {responsibleData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-ms-text">Andamento Atual por Área</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={responsibleData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {responsibleData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Projects by Municipality */}
      {municipalityData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-ms-text">Projetos por Município</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={municipalityData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="municipality" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="completed" stackId="a" fill={COLORS["concluido"]} name="Concluído" />
                <Bar dataKey="inProgress" stackId="a" fill={COLORS["em-andamento"]} name="Em Andamento" />
                <Bar dataKey="delayed" stackId="a" fill={COLORS["atrasado"]} name="Atrasado" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      {timelineData.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-ms-text">Linha do Tempo de Projetos</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} name="Projetos Iniciados" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}