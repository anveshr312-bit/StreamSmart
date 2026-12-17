import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ChatbotWidget } from './components/ChatbotWidget';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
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

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-mood-1 text-mood-2">
            <Navbar />
            <main className="flex-1">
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
              </Routes>
            </main>
            <Footer />
            <ChatbotWidget />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
