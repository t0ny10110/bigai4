import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Home from "./pages/Home";
import PostGig from "./pages/PostGig";
import MyGigs from "./pages/MyGigs";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { getProfileId } from "@/lib/session";

const queryClient = new QueryClient();

const Root = () => (getProfileId() ? <Navigate to="/home" replace /> : <Login />);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner position="top-center" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Root />} />
          <Route path="/home" element={<Home />} />
          <Route path="/post" element={<PostGig />} />
          <Route path="/my-gigs" element={<MyGigs />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
