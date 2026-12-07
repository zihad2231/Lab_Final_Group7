import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="row" style={{ gap: "20px" }}>
        <NavLink
          to={user?.role === "instructor" ? "/instructor" : "/student"}
          className="navbar-brand"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <span className="navbar-logo">CP</span>
          <span>Course Platform</span>
        </NavLink>

        {user && (
          <nav className="row" style={{ gap: "14px" }}>
            {user.role === "student" && (
              <NavLink to="/student">Published Courses</NavLink>
            )}
            {user.role === "instructor" && (
              <NavLink to="/instructor">Instructor Studio</NavLink>
            )}
          </nav>
        )}
      </div>

      {user && (
        <div className="navbar-right">
          <div className="user-pill">
            <span>{user.name}</span>
            <span className="role-tag">{user.role}</span>
          </div>
          <button className="btn-outline" type="button" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
