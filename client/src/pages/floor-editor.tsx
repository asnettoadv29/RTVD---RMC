import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FloorEditor() {
  return (
    <div className="fixed inset-0 flex flex-col bg-[#0f0e0c]">
      <div className="flex items-center gap-3 px-4 py-2 bg-[#161513] border-b border-[#333028] flex-shrink-0">
        <Link href="/">
          <Button variant="ghost" size="sm" className="text-[#b8b0a0] hover:text-[#e8c96a] hover:bg-[#222018]">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Voltar ao Painel
          </Button>
        </Link>
      </div>
      <iframe
        src="/floor-editor.html"
        className="flex-1 w-full border-0"
        title="ConstruPRO — Editor de Planta Baixa"
      />
    </div>
  );
}
