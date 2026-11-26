import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QuizProvider } from './context/QuizContext';
import HomePage from './pages/HomePage';
import SelfAssessmentPage from './pages/SelfAssessmentPage';
import QuizPage from './pages/QuizPage';
import ResultsPage from './pages/ResultsPage';
import HistoryPage from './pages/HistoryPage';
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
            <Route path="/auth" element={<Navigate to="/" replace />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/badges" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </QuizProvider>
    </BrowserRouter>
  );
}
