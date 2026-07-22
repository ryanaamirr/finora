import React, { ReactNode, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppBar from './components/AppBar';
import NavTabs, { getDefaultModulePath } from './components/NavTabs';
import AdminConsole from './pages/AdminConsole/AdminConsole';
import CreateInvoice from './pages/CreateInvoice/CreateInvoice';
import InvoiceProcessing from './pages/InvoiceProcessing/InvoiceProcessing';
import LoginPage from './pages/LoginPage';
import SupplierList from './pages/Suppliers/SupplierList';
import SeedData from './pages/SeedData';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function ProtectedLayout() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen text-[var(--text)]">
      <ScrollToTop />
      <AppBar />
      <NavTabs />
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}

function RouteGuard({ allowed, children }: { allowed: boolean; children: ReactNode }) {
  if (!allowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function DefaultRoute() {
  const { user } = useAuth();
  const path = getDefaultModulePath(user);
  return <Navigate to={path} replace />;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const allowed = !!user && user.username === 'admin';
  return <RouteGuard allowed={allowed}>{children}</RouteGuard>;
}

function SuppliersRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const allowed = !!user && (user.username === 'admin' || user.rights.enterSuppliers);
  return <RouteGuard allowed={allowed}>{children}</RouteGuard>;
}

function InvoicesRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const allowed =
    !!user &&
    (user.username === 'admin' || user.rights.generate || user.rights.validate || user.rights.approve || user.rights.journalize);
  return <RouteGuard allowed={allowed}>{children}</RouteGuard>;
}

function CreateRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const allowed = !!user && (user.username === 'admin' || user.rights.createInvoice);
  return <RouteGuard allowed={allowed}>{children}</RouteGuard>;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<DefaultRoute />} />
            <Route path="/admin/*" element={<AdminRoute><AdminConsole /></AdminRoute>} />
            <Route path="/suppliers" element={<SuppliersRoute><SupplierList /></SuppliersRoute>} />
            <Route path="/invoices" element={<InvoicesRoute><InvoiceProcessing /></InvoicesRoute>} />
            <Route path="/create" element={<CreateRoute><CreateInvoice /></CreateRoute>} />
            <Route path="/seed" element={<AdminRoute><SeedData /></AdminRoute>} />
          </Route>
          <Route path="/seed" element={<Navigate to="/login" replace />} />
          <Route path="/*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;