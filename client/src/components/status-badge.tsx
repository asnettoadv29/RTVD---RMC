import { Clock, AlertTriangle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string;
  endDate: string;
}

export function StatusBadge({ status, endDate }: StatusBadgeProps) {
  const isOverdue = (() => {
    if (status === "concluido") return false;
    const today = new Date();
    const projectEndDate = new Date(endDate);
    today.setHours(0, 0, 0, 0);
    projectEndDate.setHours(0, 0, 0, 0);
    return projectEndDate < today;
  })();
  
  const getStatusDisplay = () => {
    if (status === "concluido") {
      return {
        icon: CheckCircle,
        text: "Concluído",
        className: "bg-green-100 text-green-800 hover:bg-green-100",
      };
    }
    
    if (isOverdue || status === "atrasado") {
      return {
        icon: AlertTriangle,
        text: "Atrasado",
        className: "bg-red-100 text-red-800 hover:bg-red-100",
      };
    }
    
    return {
      icon: Clock,
      text: "Em andamento",
      className: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    };
  };

  const { icon: Icon, text, className } = getStatusDisplay();

  return (
    <Badge variant="secondary" className={className}>
      <Icon className="h-3 w-3 mr-1" />
      {text}
    </Badge>
  );
}
