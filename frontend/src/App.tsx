import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import {LoginSuccess} from "@/pages/LoginSuccess.tsx";
import {Login} from "@/pages/Login.tsx";
import {useAuth} from "@/lib/auth.tsx";

const queryClient = new QueryClient();

function PrivateRoute({ children }: { children: JSX.Element }) {
    const { state } = useAuth();

    if (state.isLoading) return <div></div>;
    if (!state.isAuthenticated) return <Navigate to="/login" replace />;

    return children;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
            <Route
                path="/"
                element={
                    <PrivateRoute>
                        <Index />
                    </PrivateRoute>
                }
            />
          <Route path="/login/success" element={<LoginSuccess/>}/>
            <Route path="/login" element={<Login/>}/>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
