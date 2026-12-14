/**
 * LinguaMate AI — Main App
 * Routes, auth protection, and layout
 */

import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Eager imports — first pages users see (no loading delay)
import Login from './pages/Login';
import AuthCallback from './pages/AuthCallback';
import LegalPage from './pages/LegalPage';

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
      <div style={{ fontSize: '3rem', animation: 'float 3s ease-in-out infinite' }}>🌟</div>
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
        <div style={{ fontSize: '3rem', animation: 'float 3s ease-in-out infinite' }}>🌟</div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading LinguaMate...</p>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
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

      {/* Protected */}
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <TasksPage />
          </ProtectedRoute>
        }
      />
      <Route path="/activities" element={<ProtectedRoute><ActivitiesPage /></ProtectedRoute>} />
      <Route path="/pronunciation" element={<ProtectedRoute><PronunciationPage /></ProtectedRoute>} />
      <Route path="/flashcards" element={<ProtectedRoute><FlashcardsPage /></ProtectedRoute>} />
      <Route path="/exchange" element={<ProtectedRoute><ExchangePage /></ProtectedRoute>} />
      <Route path="/tests" element={<ProtectedRoute><TestsPage /></ProtectedRoute>} />
      <Route path="/mock-exam" element={<ProtectedRoute><MockExamPage /></ProtectedRoute>} />
      <Route path="/tests/exam" element={<ProtectedRoute><MockExamPage /></ProtectedRoute>} />
      <Route path="/insights" element={<ProtectedRoute><InsightsPage /></ProtectedRoute>} />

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
