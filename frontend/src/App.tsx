import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { DashboardPage } from './features/dashboard/pages/DashboardPage';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicRoute } from './routes/PublicRoute';

// Each page is downloaded only when it is first opened
const LandingPage = lazy(() => import('./features/landing/pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('./features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('./features/auth/pages/SignupPage').then((m) => ({ default: m.SignupPage })));
const UploadsPage = lazy(() => import('./features/uploads/pages/UploadsPage').then((m) => ({ default: m.UploadsPage })));
const NotesPage = lazy(() => import('./features/study/pages/NotesPage').then((m) => ({ default: m.NotesPage })));
const ExplorePage = lazy(() => import('./features/explore/pages/ExplorePage').then((m) => ({ default: m.ExplorePage })));
const WhiteboardPage = lazy(() => import('./features/whiteboard/pages/WhiteboardPage').then((m) => ({ default: m.WhiteboardPage })));
const VideoHighlightsPage = lazy(() => import('./features/video/pages/VideoHighlightsPage').then((m) => ({ default: m.VideoHighlightsPage })));
const CalendarPage = lazy(() => import('./features/calendar/pages/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const ChatbotPage = lazy(() => import('./features/chatbot/pages/ChatbotPage').then((m) => ({ default: m.ChatbotPage })));

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/" element={<Suspense fallback={null}><LandingPage /></Suspense>} />
          <Route element={<Suspense fallback={null}><AuthLayout /></Suspense>}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/uploads" element={<UploadsPage />} />
            <Route path="/chat" element={<ChatbotPage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/whiteboard" element={<WhiteboardPage />} />
            <Route path="/video" element={<VideoHighlightsPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
