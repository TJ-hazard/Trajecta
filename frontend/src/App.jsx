import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";
import {AuthProvider, useAuth} from "./context/AuthContext";

// Layouts
import StudentLayout from "./layouts/StudentLayout";
import AdvisorLayout from "./layouts/AdvisorLayout";

// Auth
import Login from "./pages/auth/Login";

// Student pages
import StudentDashboard from "./pages/student/Dashboard";
import WhatIfAnalysis from "./pages/student/WhatIfAnalysis";
import StudentAlerts from "./pages/student/Alerts";
import CourseRecommendations from "./pages/student/CourseRecommendations";
import CGPACalculator from "./pages/student/CGPACalculator";
import AcademicHistory from "./pages/student/AcademicHistory";
import Attendance from "./pages/student/Attendance";
import Transcript from "./pages/student/Transcript";

// Advisor pages
import AdvisorDashboard from "./pages/advisor/Dashboard";
import StudentList from "./pages/advisor/StudentList";
import StudentDetail from "./pages/advisor/StudentDetail";
import AdvisorAlerts from "./pages/advisor/Alerts";

function ProtectedRoute({role, children}) {
  const {user} = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== role)
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  return children;
}

function AppRoutes() {
  const {user} = useAuth();
  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? <Navigate to={`/${user.role}/dashboard`} replace /> : <Login />
        }
      />

      {/* Student Routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute role="student">
            <StudentLayout />
          </ProtectedRoute>
        }>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="courses" element={<CourseRecommendations />} />
        <Route path="whatif" element={<WhatIfAnalysis />} />
        <Route path="cgpa" element={<CGPACalculator />} />
        <Route path="history" element={<AcademicHistory />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="transcript" element={<Transcript />} />
        <Route path="alerts" element={<StudentAlerts />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Advisor Routes */}
      <Route
        path="/advisor"
        element={
          <ProtectedRoute role="advisor">
            <AdvisorLayout />
          </ProtectedRoute>
        }>
        <Route path="dashboard" element={<AdvisorDashboard />} />
        <Route path="students" element={<StudentList />} />
        <Route path="students/:id" element={<StudentDetail />} />
        <Route path="alerts" element={<AdvisorAlerts />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
