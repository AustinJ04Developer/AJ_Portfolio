import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { CosmicTransition } from '@/animations/CosmicTransition';
import { PublicPortfolioPage } from '@/pages/public/PublicPortfolioPage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';

const CosmicScene = lazy(() => import('@/scenes/CosmicScene'));

export function App() {
  usePrefersReducedMotion();

  return (
    <BrowserRouter>
      <div className="relative min-h-screen bg-[#03050A] text-slate-50">
        <Suspense fallback={null}>
          <CosmicScene />
        </Suspense>

        <CosmicTransition />

        <Routes>
          <Route path="/" element={<PublicPortfolioPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
