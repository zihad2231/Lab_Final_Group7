import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CoursesPage from "./pages/CoursesPage";
import InstructorDashboardPage from "./pages/InstructorDashboardPage";
import CourseDetailPage from "./pages/CourseDetailPage";

function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="dashboard-main">{children}</main>
    </div>
  );
}

function ForbiddenPage() {
  return (
    <div className="auth-page">
      <div className="status-card">
        <span className="status-code">403 Forbidden</span>
        <h2 className="auth-title">Access denied</h2>
        <p className="auth-subtitle">You do not have permission to view this page.</p>
        <Link
          to="/login"
          className="btn-primary"
          style={{ display: "inline-block", textDecoration: "none" }}
        >
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/student"
            element={
              <ProtectedRoute role="student">
                <AppShell>
                  <CoursesPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor"
            element={
              <ProtectedRoute role="instructor">
                <AppShell>
                  <InstructorDashboardPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:id"
            element={
              <ProtectedRoute>
                <AppShell>
                  <CourseDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route path="/forbidden" element={<ForbiddenPage />} />
          <Route path="*" element={<Login />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
