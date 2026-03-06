import Navbar from "@/components/Navbar";
import VendorMatrix from "@/components/VendorMatrix";

const VendorsPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold tracking-tight lg:text-3xl">Vendor Management</h1>
          <p className="mt-1 text-muted-foreground">Evaluate, compare, and manage vendor relationships across all procurement initiatives.</p>
        </div>
        <VendorMatrix />
      </div>
    </div>
  );
};

export default VendorsPage;
