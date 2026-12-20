import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { useHealth } from "./hooks/useHealth.js";
import { Layout } from "./components/layout/Layout.jsx";
import { LandingPage } from "./pages/LandingPage.jsx";
const AnalyzePage = lazy(() => import("./pages/AnalyzePage.jsx").then(m => ({ default: m.AnalyzePage })));
const ResultsPage = lazy(() => import("./pages/ResultsPage.jsx").then(m => ({ default: m.ResultsPage })));
const HistoryPage = lazy(() => import("./pages/HistoryPage.jsx").then(m => ({ default: m.HistoryPage })));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx").then(m => ({ default: m.DashboardPage })));
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

export default function App() {
  const health = useHealth();

  return (
    <Layout health={health}>
      <Suspense fallback={<p role="status" className="p-8 text-center">Loading page…</p>}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/analyze"
          element={<AnalyzePage dbConnected={health.database === "connected"} />}
        />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/history/:id" element={<ResultsPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
    </Layout>
  );
}
