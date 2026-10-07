import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useSession } from "@/lib/auth";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Home from "./pages/Home";
import PostGig from "./pages/PostGig";
import MyGigs from "./pages/MyGigs";
import Profile from "./pages/Profile";
import Earning from "./pages/Earning";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const { data } = await queryClient.getQueryData<any>(["__noop"]) ?? {};
        return data;
      },
    },
  },
});

const Splash = () => (
  <div className="grid min-h-screen place-items-center bg-background">
    <span className="font-display text-xl">QuickGig</span>
  </div>
);

const RequireAuth = ({ children }: { children: ReactNode }) => {
  const { session, loading } = useSession();
  if (loading) return <Splash />;
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const GuestOnly = ({ children }: { children: ReactNode }) => {
  const { session, loading } = useSession();
  if (loading) return <Splash />;
  if (session) return <Navigate to="/home" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<GuestOnly><Index /></GuestOnly>} />
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/home" element={<RequireAuth><Home /></RequireAuth>} />
        <Route path="/post" element={<RequireAuth><PostGig /></RequireAuth>} />
        <Route path="/earning" element={<RequireAuth><Earning /></RequireAuth>} />
        <Route path="/my-gigs" element={<RequireAuth><MyGigs /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
    <Toaster />
    <Sonner />
  </QueryClientProvider>
);

export default App;
