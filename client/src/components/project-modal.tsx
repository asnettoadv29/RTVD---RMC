import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { X, Bolt, Users, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertProjectSchema, type InsertProject, type Project } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { ProjectPhotos } from "./project-photos";

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project?: Project | null;
}

export function ProjectModal({ isOpen, onClose, project }: ProjectModalProps) {
  const { toast } = useToast();
  const isEditing = !!project;

  const form = useForm<InsertProject>({
    resolver: zodResolver(insertProjectSchema),
    defaultValues: {
      municipality: "",
      channel: "",
      startDate: "",
      endDate: "",
      status: "em-andamento",
      currentResponsible: undefined,
      transmitter: "",
      receptionAntenna: "",
      transmissionAntenna: "",
      cablesConnectors: "",
      lnb: "",
      filters: "",
      purchaseManager: "",
      observation: "",
      installationTeam: "",
      localContact: "",
      pendingItems: "",
    },
  });

  // Update form when project changes
  useEffect(() => {
    if (project) {
      form.reset({
        municipality: project.municipality,
        channel: project.channel,
        startDate: project.startDate,
        endDate: project.endDate,
        status: project.status as "em-andamento" | "atrasado" | "concluido",
        currentResponsible: project.currentResponsible as "tecnologia" | "compras" | "prefeitura" | undefined,
        transmitter: project.transmitter || "",
        receptionAntenna: project.receptionAntenna || "",
        transmissionAntenna: project.transmissionAntenna || "",
        cablesConnectors: project.cablesConnectors || "",
        lnb: project.lnb || "",
        filters: project.filters || "",
        purchaseManager: project.purchaseManager || "",
        observation: project.observation || "",
        installationTeam: project.installationTeam || "",
        localContact: project.localContact || "",
        pendingItems: project.pendingItems || "",
      });
    } else {
      form.reset({
        municipality: "",
        channel: "",
        startDate: "",
        endDate: "",
        status: "em-andamento",
        currentResponsible: undefined,
        transmitter: "",
        receptionAntenna: "",
        transmissionAntenna: "",
        cablesConnectors: "",
        lnb: "",
        filters: "",
        purchaseManager: "",
        observation: "",
        installationTeam: "",
        localContact: "",
        pendingItems: "",
      });
    }
  }, [project, form]);

  const mutation = useMutation({
    mutationFn: async (data: InsertProject) => {
      const url = isEditing ? `/api/projects/${project.id}` : "/api/projects";
      const method = isEditing ? "PUT" : "POST";
      return apiRequest(method, url, data);
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects/stats"] });
      toast({
        title: isEditing ? "Projeto atualizado" : "Projeto criado",
        description: isEditing 
          ? "O projeto foi atualizado com sucesso." 
          : "O projeto foi criado com sucesso.",
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: isEditing 
          ? "Não foi possível atualizar o projeto." 
          : "Não foi possível criar o projeto.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertProject) => {
    mutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-ms-text flex items-center justify-between">
            {isEditing ? "Editar Projeto TVCA" : "Novo Projeto TVCA"}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="details" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details" className="flex items-center">
              <Bolt className="h-4 w-4 mr-2" />
              Detalhes do Projeto
            </TabsTrigger>
            <TabsTrigger value="photos" className="flex items-center" disabled={!isEditing}>
              <Camera className="h-4 w-4 mr-2" />
              Fotos {!isEditing && "(Salve o projeto primeiro)"}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ms-text font-medium">Data de Início *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ms-text font-medium">Data Final *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="municipality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ms-text font-medium">Município *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: São Paulo"
                        {...field}
                        className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="channel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ms-text font-medium">Canal *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: Canal 15.1"
                        {...field}
                        className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Equipment Section */}
            <div className="border-t border-gray-200 pt-6">
              <h4 className="text-md font-semibold text-ms-text mb-4 flex items-center">
                <Bolt className="h-5 w-5 mr-2 text-ms-blue" />
                Equipamentos
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="transmitter"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Transmissor</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Modelo/Especificação"
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="receptionAntenna"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Antena de Recepção</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Modelo/Especificação"
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="transmissionAntenna"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Antena de Transmissão</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Modelo/Especificação"
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cablesConnectors"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Cabos e Conectores</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Especificação"
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lnb"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">LNB</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Modelo/Especificação"
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="filters"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Filtros</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Especificação"
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Personnel Section */}
            <div className="border-t border-gray-200 pt-6">
              <h4 className="text-md font-semibold text-ms-text mb-4 flex items-center">
                <Users className="h-5 w-5 mr-2 text-ms-blue" />
                Responsáveis e Equipe
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="purchaseManager"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Responsável pela Compra</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nome completo"
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="observation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Observação</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Observações sobre o projeto"
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="installationTeam"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Equipe Técnica de Instalação</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Nomes dos técnicos"
                          rows={3}
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="localContact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Contato Local</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Nome, telefone, email"
                          rows={3}
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Status and Pending Items */}
            <div className="border-t border-gray-200 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Status do Projeto</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="em-andamento">Em andamento</SelectItem>
                          <SelectItem value="atrasado">Atrasado</SelectItem>
                          <SelectItem value="concluido">Concluído</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="currentResponsible"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Andamento com</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue">
                            <SelectValue placeholder="Selecione o responsável" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tecnologia">Tecnologia</SelectItem>
                          <SelectItem value="compras">Compras</SelectItem>
                          <SelectItem value="prefeitura">Prefeitura</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="pendingItems"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ms-text font-medium">Pendências</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descreva as pendências do projeto"
                          rows={3}
                          {...field}
                          className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="text-ms-text-secondary bg-white border-gray-300 hover:bg-gray-50"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={mutation.isPending}
                className="bg-ms-blue text-white hover:bg-ms-blue-dark"
              >
                {mutation.isPending 
                  ? "Salvando..." 
                  : isEditing 
                    ? "Atualizar Projeto" 
                    : "Salvar Projeto"
                }
              </Button>
            </div>
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="photos" className="mt-6">
            {isEditing && project && (
              <ProjectPhotos projectId={project.id} />
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
