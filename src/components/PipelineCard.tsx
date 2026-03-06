import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

export interface PipelineProject {
  id: string;
  title: string;
  description: string;
  status: "planning" | "rfp_draft" | "vendor_review" | "evaluation" | "awarded";
  progress: number;
  priority: "high" | "medium" | "low";
  vendorCount: number;
  budget: string;
  icon: LucideIcon;
}

const statusLabels: Record<string, string> = {
  planning: "Planning",
  rfp_draft: "RFP Draft",
  vendor_review: "Vendor Review",
  evaluation: "Evaluation",
  awarded: "Awarded",
};

const statusColors: Record<string, string> = {
  planning: "bg-info/10 text-info border-info/20",
  rfp_draft: "bg-warning/10 text-warning border-warning/20",
  vendor_review: "bg-accent/10 text-accent border-accent/20",
  evaluation: "bg-primary/10 text-primary border-primary/20",
  awarded: "bg-success/10 text-success border-success/20",
};

const priorityColors: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-warning/10 text-warning border-warning/20",
  low: "bg-muted text-muted-foreground border-border",
};

const PipelineCard = ({ project, index }: { project: PipelineProject; index: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="shadow-card transition-all hover:shadow-elevated">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                <project.icon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <CardTitle className="text-base">{project.title}</CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">{project.budget}</p>
              </div>
            </div>
            <Badge variant="outline" className={priorityColors[project.priority]}>
              {project.priority}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">{project.description}</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <Badge variant="outline" className={statusColors[project.status]}>
                {statusLabels[project.status]}
              </Badge>
              <span className="font-medium text-muted-foreground">{project.progress}%</span>
            </div>
            <Progress value={project.progress} className="h-1.5" />
          </div>
          <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
            <span>{project.vendorCount} vendors engaged</span>
            <span className="font-medium text-foreground">View details →</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PipelineCard;
