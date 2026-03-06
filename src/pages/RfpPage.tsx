import Navbar from "@/components/Navbar";
import RfpPreview from "@/components/RfpPreview";

const RfpPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold tracking-tight lg:text-3xl">RFP Management</h1>
          <p className="mt-1 text-muted-foreground">AI-generated requests for proposals ready for review and distribution.</p>
        </div>
        <div className="mx-auto max-w-3xl">
          <RfpPreview />
        </div>
      </div>
    </div>
  );
};

export default RfpPage;
