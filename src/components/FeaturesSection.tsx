import { motion } from "framer-motion";
import { Brain, FileText, Users, BarChart3, GitBranch, Shield } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Mission Analysis",
    description: "Decompose strategic goals into actionable procurement initiatives using advanced NLP.",
  },
  {
    icon: GitBranch,
    title: "Project Structuring",
    description: "Auto-generate project plans with timelines, dependencies, and resource allocation.",
  },
  {
    icon: FileText,
    title: "RFP Generation",
    description: "Create comprehensive, standardized RFPs with technical requirements and evaluation criteria.",
  },
  {
    icon: Users,
    title: "Vendor Matching",
    description: "Intelligent vendor discovery and matching based on capabilities and past performance.",
  },
  {
    icon: BarChart3,
    title: "Proposal Evaluation",
    description: "Score and rank vendor proposals with weighted criteria and transparent comparison matrices.",
  },
  {
    icon: Shield,
    title: "Compliance Tracking",
    description: "Ensure procurement processes meet regulatory requirements and organizational policies.",
  },
];

const FeaturesSection = () => {
  return (
    <section className="border-t bg-background py-20 lg:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-14 text-center"
        >
          <h2 className="mb-4 font-display text-3xl font-bold tracking-tight lg:text-4xl">
            End-to-End Procurement Intelligence
          </h2>
          <p className="mx-auto max-w-xl text-muted-foreground">
            From strategic vision to vendor selection — every step automated, structured, and transparent.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group rounded-xl border bg-card p-6 shadow-card transition-all hover:shadow-elevated"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10">
                <feature.icon className="h-5 w-5 text-accent" />
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
