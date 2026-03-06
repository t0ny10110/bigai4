import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

interface Vendor {
  name: string;
  score: number;
  technical: number;
  cost: number;
  experience: number;
  status: "shortlisted" | "under_review" | "rejected";
}

const mockVendors: Vendor[] = [
  { name: "Accenture Digital", score: 92, technical: 95, cost: 78, experience: 98, status: "shortlisted" },
  { name: "Deloitte Consulting", score: 88, technical: 90, cost: 82, experience: 92, status: "shortlisted" },
  { name: "TCS Enterprise", score: 81, technical: 85, cost: 90, experience: 70, status: "under_review" },
  { name: "Capgemini Invent", score: 76, technical: 80, cost: 85, experience: 65, status: "under_review" },
  { name: "Wipro Ltd", score: 62, technical: 60, cost: 92, experience: 45, status: "rejected" },
];

const statusStyles: Record<string, string> = {
  shortlisted: "bg-success/10 text-success border-success/20",
  under_review: "bg-warning/10 text-warning border-warning/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
};

const ScoreBar = ({ value, max = 100 }: { value: number; max?: number }) => (
  <div className="flex items-center gap-2">
    <div className="h-2 w-16 overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-accent transition-all"
        style={{ width: `${(value / max) * 100}%` }}
      />
    </div>
    <span className="w-8 text-right text-xs font-medium text-muted-foreground">{value}</span>
  </div>
);

const VendorMatrix = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="overflow-hidden rounded-xl border bg-card shadow-card"
    >
      <div className="border-b bg-muted/30 px-6 py-4">
        <h3 className="font-display text-lg font-semibold">Vendor Evaluation Matrix</h3>
        <p className="mt-1 text-sm text-muted-foreground">Weighted scoring across key criteria</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b text-xs font-medium text-muted-foreground">
              <th className="px-6 py-3 text-left">Vendor</th>
              <th className="px-4 py-3 text-left">Overall</th>
              <th className="px-4 py-3 text-left">Technical</th>
              <th className="px-4 py-3 text-left">Cost</th>
              <th className="px-4 py-3 text-left">Experience</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {mockVendors.map((vendor, i) => (
              <tr key={vendor.name} className="border-b last:border-0 transition-colors hover:bg-muted/20">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {i === 0 && <Star className="h-4 w-4 text-accent" />}
                    <span className="text-sm font-medium">{vendor.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="font-display text-lg font-bold text-foreground">{vendor.score}</span>
                </td>
                <td className="px-4 py-4"><ScoreBar value={vendor.technical} /></td>
                <td className="px-4 py-4"><ScoreBar value={vendor.cost} /></td>
                <td className="px-4 py-4"><ScoreBar value={vendor.experience} /></td>
                <td className="px-4 py-4">
                  <Badge variant="outline" className={statusStyles[vendor.status]}>
                    {vendor.status.replace("_", " ")}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default VendorMatrix;
