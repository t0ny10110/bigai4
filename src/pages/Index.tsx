import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <footer className="border-t bg-card py-10">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© 2026 ProcureAI — AI-Powered Procurement Orchestration</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
