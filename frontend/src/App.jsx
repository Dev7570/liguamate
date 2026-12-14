/**
 * LinguaMate AI — Main App
 * Routes, auth protection, and layout
 */

import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Eager imports — first pages users see (no loading delay)
import Login from './pages/Login';
import AuthCallback from './pages/AuthCallback';
import LegalPage from './pages/LegalPage';
import Scene3D from './components/Scene3D';
import LinguaMateLogo from './components/LinguaMateLogo';

// Lazy imports — code-split heavy pages for smaller initial bundle
const ChatPage = lazy(() => import('./pages/ChatPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const TasksPage = lazy(() => import('./pages/TasksPage'));
const ActivitiesPage = lazy(() => import('./pages/ActivitiesPage'));
const PronunciationPage = lazy(() => import('./pages/PronunciationPage'));
const FlashcardsPage = lazy(() => import('./pages/FlashcardsPage'));
const ExchangePage = lazy(() => import('./pages/ExchangePage'));
const TestsPage = lazy(() => import('./pages/TestsPage'));
const MockExamPage = lazy(() => import('./pages/MockExamPage'));
const InsightsPage = lazy(() => import('./pages/InsightsPage'));

import './index.css';

function PageLoader() {
  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      <div style={{ animation: 'float 3s ease-in-out infinite' }}>
        <LinguaMateLogo size={48} showTagline={false} />
      </div>
      <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ animation: 'float 3s ease-in-out infinite' }}>
          <LinguaMateLogo size={48} showTagline={false} />
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading LinguaMateAI...</p>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <div className="relative min-h-screen w-full bg-[#0B1120]">
        <Scene3D variant="ambient" />
        <div className="relative z-10 min-h-screen">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </ProtectedRoute>
  );
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading && localStorage.getItem('linguamate_user')) return null;
  return isAuthenticated ? <Navigate to="/chat" replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route
        path="/"
        element={
          <PublicRoute>
            <Login initialMode="login" />
          </PublicRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login initialMode="login" />
          </PublicRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicRoute>
            <Login initialMode="signup" />
          </PublicRoute>
        }
      />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/privacy" element={<LegalPage type="privacy" />} />
      <Route path="/terms" element={<LegalPage type="terms" />} />

      {/* Protected (shared persistent 3D ocean-navy backdrop across all inner pages) */}
      <Route element={<ProtectedLayout />}>
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/pronunciation" element={<PronunciationPage />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/exchange" element={<ExchangePage />} />
        <Route path="/tests" element={<TestsPage />} />
        <Route path="/mock-exam" element={<MockExamPage />} />
        <Route path="/tests/exam" element={<MockExamPage />} />
        <Route path="/insights" element={<InsightsPage />} />
      </Route>

      {/* Default */}
      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <AppRoutes />
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
