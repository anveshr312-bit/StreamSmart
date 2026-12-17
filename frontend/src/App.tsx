import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthPage } from './pages/AuthPage';
import { CollegesPage } from './pages/CollegesPage';
import { DashboardPage } from './pages/DashboardPage';
import { DegreeDetailPage } from './pages/DegreeDetailPage';
import { DegreesPage } from './pages/DegreesPage';
import { ExamsPage } from './pages/ExamsPage';
import { HomePage } from './pages/HomePage';
import { QuizPage } from './pages/QuizPage';
import { ResultPage } from './pages/ResultPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { ScholarshipsPage } from './pages/ScholarshipsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/degrees" element={<DegreesPage />} />
            <Route path="/degrees/:slug" element={<DegreeDetailPage />} />
            <Route path="/colleges" element={<CollegesPage />} />
            <Route path="/exams" element={<ExamsPage />} />
            <Route path="/scholarships" element={<ScholarshipsPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}
