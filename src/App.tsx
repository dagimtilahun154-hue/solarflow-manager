import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Layout & Context
import { StoreProvider } from "@/context/StoreContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import AppLayout from "@/components/AppLayout";

// Pages
import LoginPage from "@/pages/LoginPage";
import Dashboard from "@/pages/Dashboard";
import POSPage from "@/pages/POSPage";
import InventoryPage from "@/pages/InventoryPage";
import ReportsPage from "@/pages/ReportsPage";
import VATPage from "@/pages/VATPage";
import PumpProductsPage from "@/pages/PumpProductsPage";
import PumpDetailPage from "@/pages/PumpDetailPage";
import FieldWorkPage from "@/pages/FieldWorkPage";
import FinancePage from "@/pages/FinancePage"; // ✅ IMPORTANT
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

// 🔐 Auth Wrapper
function AuthenticatedApp() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <StoreProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/pos" element={<POSPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/vat" element={<VATPage />} />
            <Route path="/pumps" element={<PumpProductsPage />} />
            <Route path="/pumps/:id" element={<PumpDetailPage />} />
            <Route path="/fieldwork" element={<FieldWorkPage />} />

            {/* ✅ NEW FINANCE PAGE */}
            <Route path="/finance" element={<FinancePage />} />

            {/* ❌ Not found */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </StoreProvider>
  );
}

// 🚀 Main App
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <AuthenticatedApp />
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
