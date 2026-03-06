import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Target, FileSearch, BarChart3 } from "lucide-react";

const HeroSection = () => {
  const [mission, setMission] = useState("");
  const navigate = useNavigate();

  const handleGenerate = () => {
    if (mission.trim()) {
      navigate("/dashboard", { state: { mission } });
    }
  };

  return (
    <section className="relative overflow-hidden bg-hero py-24 lg:py-32">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }} />

      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5">
            <Sparkles className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium text-accent">AI-Powered Procurement</span>
          </div>

          <h1 className="mb-6 font-display text-4xl font-bold tracking-tight text-primary-foreground md:text-5xl lg:text-6xl">
            Turn Your Mission Into{" "}
            <span className="text-gradient-accent">Procurement Action</span>
          </h1>

          <p className="mb-10 text-lg text-primary-foreground/70">
            Paste your strategic mission statement and let AI decompose it into structured
            projects, RFPs, vendor evaluations, and procurement workflows.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto max-w-2xl"
        >
          <div className="rounded-2xl border border-primary-foreground/10 bg-primary/40 p-2 backdrop-blur-sm">
            <Textarea
              placeholder="Enter your organization's strategic mission or transformation goal..."
              className="min-h-[160px] resize-none border-0 bg-primary-foreground/5 text-primary-foreground placeholder:text-primary-foreground/40 focus-visible:ring-accent"
              value={mission}
              onChange={(e) => setMission(e.target.value)}
            />
            <div className="mt-2 flex items-center justify-between px-1">
              <span className="text-xs text-primary-foreground/40">
                {mission.length > 0 ? `${mission.length} characters` : "Describe your goals clearly for best results"}
              </span>
              <Button
                variant="hero"
                size="lg"
                onClick={handleGenerate}
                disabled={!mission.trim()}
                className="gap-2"
              >
                Generate Plan
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mx-auto mt-16 flex max-w-2xl flex-wrap items-center justify-center gap-4"
        >
          {[
            { icon: Target, label: "Mission Decomposition" },
            { icon: FileSearch, label: "Auto RFP Generation" },
            { icon: BarChart3, label: "Vendor Scoring" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2 rounded-full border border-primary-foreground/10 bg-primary-foreground/5 px-4 py-2">
              <item.icon className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium text-primary-foreground/80">{item.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
