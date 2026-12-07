import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";

function DashboardShell({ title, subtitle }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-brand">
          <span className="navbar-logo">CP</span>
          <span>Course Platform</span>
        </div>
        <div className="navbar-right">
          <div className="user-pill">
            <span>{user?.name}</span>
            <span className="role-tag">{user?.role}</span>
          </div>
          <button className="btn-outline" type="button" onClick={logout}>
            Logout
          </button>
        </div>
      </header>
      <main className="dashboard-main">
        <div className="workspace-card">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </main>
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
        <Link to="/login" className="btn-primary" style={{ display: "inline-block", textDecoration: "none" }}>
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
                <DashboardShell
                  title="Student Dashboard"
                  subtitle="Student pages (Member 2 er kaj)"
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor"
            element={
              <ProtectedRoute role="instructor">
                <DashboardShell
                  title="Instructor Dashboard"
                  subtitle="Instructor pages (Member 2 er kaj)"
                />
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
