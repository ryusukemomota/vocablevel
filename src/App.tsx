import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QuizProvider } from './context/QuizContext';
import HomePage from './pages/HomePage';
import SelfAssessmentPage from './pages/SelfAssessmentPage';
import QuizPage from './pages/QuizPage';
import ResultsPage from './pages/ResultsPage';
import AuthPage from './pages/AuthPage';
import HistoryPage from './pages/HistoryPage';
import BadgesPage from './pages/BadgesPage';
import Header from './components/common/Header';

export default function App() {
  return (
    <BrowserRouter>
      <QuizProvider>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/assess" element={<SelfAssessmentPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/results/:sessionId" element={<ResultsPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/badges" element={<BadgesPage />} />
          </Routes>
        </div>
      </QuizProvider>
    </BrowserRouter>
  );
}
