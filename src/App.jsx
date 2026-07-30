import './App.css'
import { Routes, Route, Navigate } from 'react-router';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import { MainLayout } from './components/layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { Loader } from './components/common';
import { USER_ROLES } from './utils/constants';

// Component to redirect authenticated users to their dashboard
function RedirectIfAuthenticated({ children }) {
  const { isAuthenticated, user } = useAuth();
  
  if (isAuthenticated && user) {
    if (user.role === USER_ROLES.INSTRUCTOR) {
      return <Navigate to="/instructor/dashboard" replace />;
    }
    return <Navigate to="/student/dashboard" replace />;
  }
  
  return children;
}

// Pages
import LandingPage from './pages/LandingPage';
import NotFoundPage from './pages/NotFoundPage';
import { LoginPage, RegisterPage } from './pages/auth';
import { StudentDashboard, CoursesPage, CourseDetailPage } from './pages/student';
import { InstructorDashboard, InstructorCoursesPage, InstructorStudentsPage, InstructorExamsPage } from './pages/instructor';
import { ExamListPage, TakeExamPage, ExamResultPage } from './pages/exams';

// Legacy imports (keeping for backwards compatibility)
import Home from './Module/home.jsx';
import Exam from './Module/Exam.jsx';

import { ProfilePage, SettingsPage } from './pages/shared';

function App() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            style: {
              background: '#10b981',
            },
          },
          error: {
            style: {
              background: '#ef4444',
            },
          },
        }}
      />
      
      <Routes>
        {/* Public Routes - redirect to dashboard if authenticated */}
        <Route path="/" element={
          <RedirectIfAuthenticated>
            <LandingPage />
          </RedirectIfAuthenticated>
        } />
        <Route path="/login" element={
          <RedirectIfAuthenticated>
            <LoginPage />
          </RedirectIfAuthenticated>
        } />
        <Route path="/register" element={
          <RedirectIfAuthenticated>
            <RegisterPage />
          </RedirectIfAuthenticated>
        } />
        
        {/* Legacy Routes */}
        <Route path="/home" element={<Home />} />
        <Route path="/exam" element={<Exam />} />

        {/* Global Protected Routes that don't depend on role for prefix */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<SettingsPage />} />
        </Route>

        {/* Student Protected Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={[USER_ROLES.STUDENT]}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="courses/:courseId" element={<CourseDetailPage />} />
          <Route path="exams" element={<ExamListPage />} />
          <Route path="exams/:examId/retake" element={<TakeExamPage />} />
          <Route path="exams/take/:courseId" element={<TakeExamPage />} />
          <Route path="exams/:examId/result" element={<ExamResultPage />} />
        </Route>

        {/* Instructor Protected Routes */}
        <Route
          path="/instructor"
          element={
            <ProtectedRoute allowedRoles={[USER_ROLES.INSTRUCTOR]}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<InstructorDashboard />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="courses" element={<InstructorCoursesPage />} />
          <Route path="students" element={<InstructorStudentsPage />} />
          <Route path="exams" element={<InstructorExamsPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App
