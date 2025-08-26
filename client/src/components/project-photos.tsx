import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Camera, Upload, Trash2, Eye, X } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ProjectPhoto } from "@shared/schema";

interface ProjectPhotosProps {
  projectId: number;
}

export function ProjectPhotos({ projectId }: ProjectPhotosProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [loadingImages, setLoadingImages] = useState<Set<number>>(new Set());
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Fetch photos com cache mais agressivo
  const { data: photos = [], isLoading } = useQuery<ProjectPhoto[]>({
    queryKey: [`/api/projects/${projectId}/photos`],
    staleTime: 0, // Sempre revalidar
    gcTime: 0, // Não manter cache por muito tempo
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('photo', file);
      formData.append('description', description);

      const response = await fetch(`/api/projects/${projectId}/photos`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Falha ao enviar foto');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidação mais agressiva após upload
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/photos`] });
      queryClient.invalidateQueries({ queryKey: [`/api/projects`] });
      
      // Forçar refetch imediato
      queryClient.refetchQueries({ queryKey: [`/api/projects/${projectId}/photos`] });
      
      setSelectedFile(null);
      setDescription("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      toast({
        title: "Foto enviada",
        description: "A foto foi adicionada ao projeto com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível enviar a foto.",
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (photoId: number) => {
      const response = await fetch(`/api/photos/${photoId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Falha ao excluir foto');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidação mais agressiva do cache
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/photos`] });
      queryClient.invalidateQueries({ queryKey: [`/api/projects`] });
      
      // Forçar refetch imediato
      queryClient.refetchQueries({ queryKey: [`/api/projects/${projectId}/photos`] });
      
      toast({
        title: "Foto excluída",
        description: "A foto foi removida do projeto.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir a foto.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Verificar se é uma imagem
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Arquivo inválido",
          description: "Apenas arquivos de imagem são permitidos.",
          variant: "destructive",
        });
        return;
      }

      // Verificar tamanho (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Arquivo muito grande",
          description: "O arquivo deve ter no máximo 5MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  const handleDeletePhoto = (photoId: number) => {
    deleteMutation.mutate(photoId);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ms-blue"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card className="border border-gray-200">
        <CardContent className="pt-6">
          <div className="flex items-center mb-4">
            <Camera className="h-5 w-5 mr-2 text-ms-blue" />
            <h3 className="text-lg font-semibold text-ms-text">Adicionar Foto</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <Input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
              />
              <p className="text-sm text-ms-text-secondary mt-1">
                Formatos suportados: JPG, PNG, GIF. Tamanho máximo: 5MB
              </p>
            </div>

            {selectedFile && (
              <div>
                <Textarea
                  placeholder="Descrição da foto (opcional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="focus:ring-2 focus:ring-ms-blue focus:border-ms-blue"
                />
              </div>
            )}

            <Button
              onClick={handleUpload}
              disabled={!selectedFile || uploadMutation.isPending}
              className="bg-ms-blue text-white hover:bg-ms-blue-dark"
            >
              <Upload className="h-4 w-4 mr-2" />
              {uploadMutation.isPending ? "Enviando..." : "Enviar Foto"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Photos Grid */}
      <div>
        <h3 className="text-lg font-semibold text-ms-text mb-4">
          Fotos do Projeto ({photos.length})
        </h3>
        
        {photos.length === 0 ? (
          <div className="text-center py-8">
            <Camera className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-ms-text-secondary">Nenhuma foto adicionada ainda.</p>
            <p className="text-sm text-ms-text-secondary">Use o formulário acima para adicionar a primeira foto.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {photos.map((photo) => (
              <Card key={photo.id} className="overflow-hidden">
                <div className="relative bg-gray-100 overflow-hidden" style={{ minHeight: '192px' }}>
                  <img
                    src={`/uploads/${photo.fileName}?v=${Date.now()}`}
                    alt={photo.description || photo.originalName}
                    className="w-full h-48 object-cover block"
                    loading="lazy"
                    style={{ 
                      maxWidth: '100%', 
                      width: '100%',
                      height: '192px', 
                      objectFit: 'cover',
                      display: 'block'
                    }}
                    onError={(e) => {
                      console.log(`❌ Erro ao carregar imagem: /uploads/${photo.fileName}`);
                      console.log(`User agent: ${navigator.userAgent}`);
                      console.log(`Tamanho da tela: ${window.innerWidth}x${window.innerHeight}`);
                      setFailedImages(prev => new Set([...prev, photo.id]));
                      setLoadingImages(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(photo.id);
                        return newSet;
                      });
                    }}
                    onLoad={(e) => {
                      console.log(`✅ Imagem carregada com sucesso: /uploads/${photo.fileName}`);
                      setLoadingImages(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(photo.id);
                        return newSet;
                      });
                      setFailedImages(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(photo.id);
                        return newSet;
                      });
                    }}
                    onLoadStart={() => {
                      console.log(`🔄 Iniciando carregamento: /uploads/${photo.fileName}`);
                      setLoadingImages(prev => new Set([...prev, photo.id]));
                    }}
                  />
                  
                  {/* Loading indicator */}
                  {loadingImages.has(photo.id) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-200 bg-opacity-75">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ms-blue"></div>
                    </div>
                  )}
                  
                  {/* Error indicator */}
                  {failedImages.has(photo.id) && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-50 text-red-600">
                      <Camera className="h-8 w-8 mb-2" />
                      <span className="text-sm font-medium">Erro ao carregar</span>
                      <span className="text-xs">{photo.originalName}</span>
                      <button 
                        className="mt-2 text-xs bg-red-100 px-2 py-1 rounded"
                        onClick={() => {
                          setFailedImages(prev => {
                            const newSet = new Set(prev);
                            newSet.delete(photo.id);
                            return newSet;
                          });
                          // Force reload com timestamp único
                          const timestamp = Date.now();
                          const img = document.querySelector(`img[src*="${photo.fileName}"]`) as HTMLImageElement;
                          if (img) {
                            img.src = `/uploads/${photo.fileName}?reload=${timestamp}`;
                          }
                          console.log(`🔄 Forçando reload: /uploads/${photo.fileName}?reload=${timestamp}`);
                        }}
                      >
                        Tentar novamente
                      </button>
                    </div>
                  )}
                  
                  {/* Actions overlay */}
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-white/80 backdrop-blur-sm hover:bg-white"
                          onClick={() => setPreviewImage(`/uploads/${photo.fileName}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl">
                        <div className="relative">
                          <img
                            src={`/uploads/${photo.fileName}`}
                            alt={photo.description || photo.originalName}
                            className="w-full max-h-[80vh] object-contain"
                            onError={(e) => {
                              console.log(`Erro ao carregar preview: /uploads/${photo.fileName}`);
                            }}
                          />
                        </div>
                      </DialogContent>
                    </Dialog>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-white/80 backdrop-blur-sm hover:bg-red-50 text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir Foto</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir esta foto? Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeletePhoto(photo.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>

                <CardContent className="p-4">
                  <h4 className="font-medium text-ms-text mb-1">
                    {photo.originalName}
                  </h4>
                  {photo.description && (
                    <p className="text-sm text-ms-text-secondary mb-2">
                      {photo.description}
                    </p>
                  )}
                  <p className="text-xs text-ms-text-secondary">
                    Enviado em {formatDate(photo.uploadedAt)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}