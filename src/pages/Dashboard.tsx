import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import PipelineCard, { PipelineProject } from "@/components/PipelineCard";
import VendorMatrix from "@/components/VendorMatrix";
import { motion } from "framer-motion";
import { Cloud, Database, Shield, Cpu, GitBranch, BarChart3 } from "lucide-react";

const mockProjects: PipelineProject[] = [
  {
    id: "1", title: "Cloud Infrastructure Modernization", description: "Migrate legacy systems to cloud-native architecture with containerization and microservices.",
    status: "rfp_draft", progress: 45, priority: "high", vendorCount: 8, budget: "$2.4M", icon: Cloud,
  },
  {
    id: "2", title: "Enterprise Data Platform", description: "Build unified data lake and analytics platform for real-time business intelligence.",
    status: "vendor_review", progress: 65, priority: "high", vendorCount: 5, budget: "$1.8M", icon: Database,
  },
  {
    id: "3", title: "Cybersecurity Framework", description: "Implement zero-trust security architecture with automated threat detection.",
    status: "planning", progress: 15, priority: "medium", vendorCount: 3, budget: "$900K", icon: Shield,
  },
  {
    id: "4", title: "AI/ML Operations Platform", description: "Deploy MLOps infrastructure for model training, deployment, and monitoring.",
    status: "evaluation", progress: 80, priority: "medium", vendorCount: 4, budget: "$1.2M", icon: Cpu,
  },
  {
    id: "5", title: "DevOps Pipeline Automation", description: "Standardize CI/CD pipelines across all engineering teams with GitOps practices.",
    status: "awarded", progress: 100, priority: "low", vendorCount: 2, budget: "$600K", icon: GitBranch,
  },
];

const stats = [
  { label: "Active Projects", value: "5", change: "+2 this month" },
  { label: "RFPs Generated", value: "12", change: "3 pending" },
  { label: "Vendors Engaged", value: "22", change: "8 shortlisted" },
  { label: "Total Budget", value: "$6.9M", change: "78% allocated" },
];

const Dashboard = () => {
  const location = useLocation();
  const mission = (location.state as { mission?: string })?.mission;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8">
        {mission && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-xl border bg-accent/5 p-5"
          >
            <p className="mb-1 text-xs font-medium text-accent">Mission Statement</p>
            <p className="text-sm leading-relaxed text-foreground">{mission}</p>
          </motion.div>
        )}

        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold tracking-tight lg:text-3xl">Procurement Pipeline</h1>
          <p className="mt-1 text-muted-foreground">AI-generated procurement initiatives from your strategic mission.</p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border bg-card p-5 shadow-card"
            >
              <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
              <p className="mt-1 font-display text-2xl font-bold">{stat.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{stat.change}</p>
            </motion.div>
          ))}
        </div>

        {/* Pipeline */}
        <div className="mb-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mockProjects.map((project, i) => (
            <PipelineCard key={project.id} project={project} index={i} />
          ))}
        </div>

        {/* Vendor Matrix */}
        <VendorMatrix />
      </div>
    </div>
  );
};

export default Dashboard;
