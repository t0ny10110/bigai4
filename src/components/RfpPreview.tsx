import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Download, Send, Clock } from "lucide-react";

interface RfpItem {
  id: string;
  title: string;
  project: string;
  status: "draft" | "review" | "published";
  sections: number;
  deadline: string;
}

const mockRfps: RfpItem[] = [
  { id: "1", title: "Cloud Infrastructure Modernization RFP", project: "Digital Transformation", status: "draft", sections: 8, deadline: "Apr 15, 2026" },
  { id: "2", title: "Data Analytics Platform RFP", project: "Data Strategy", status: "review", sections: 6, deadline: "Apr 22, 2026" },
  { id: "3", title: "Cybersecurity Assessment RFP", project: "Security Overhaul", status: "published", sections: 10, deadline: "May 1, 2026" },
];

const statusStyles: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  review: "bg-warning/10 text-warning border-warning/20",
  published: "bg-success/10 text-success border-success/20",
};

const RfpPreview = () => {
  return (
    <div className="space-y-4">
      {mockRfps.map((rfp, i) => (
        <motion.div
          key={rfp.id}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <Card className="shadow-card transition-all hover:shadow-elevated">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{rfp.title}</CardTitle>
                    <p className="mt-0.5 text-xs text-muted-foreground">Project: {rfp.project}</p>
                  </div>
                </div>
                <Badge variant="outline" className={statusStyles[rfp.status]}>
                  {rfp.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{rfp.sections} sections</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {rfp.deadline}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </Button>
                  <Button variant="hero" size="sm" className="gap-1.5">
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

export default RfpPreview;
