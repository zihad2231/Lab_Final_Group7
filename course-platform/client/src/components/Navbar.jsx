import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { stubUserId, stubUsers, currentUser, setStubUser } = useAuth();
  const [inputId, setInputId] = useState(stubUserId);

  useEffect(() => {
    setInputId(stubUserId);
  }, [stubUserId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setStubUser(inputId);
  };

  const handleSelectChange = (e) => {
    setStubUser(e.target.value);
  };

  const handleClear = () => {
    setInputId("");
    setStubUser("");
  };

  return (
    <header className="navbar">
      <div className="row">
        <NavLink to="/" className="nav-brand">
          Course Platform
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            Courses
          </NavLink>
          <NavLink
            to="/instructor"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Instructor Studio
          </NavLink>
        </nav>
      </div>

      <div className="stub-bar">
        {currentUser && (
          <span className="badge badge-role">
            {currentUser.name} ({currentUser.role})
          </span>
        )}

        {stubUsers.length > 0 && (
          <select
            aria-label="Select seeded user"
            className="select input-sm"
            value={stubUsers.some((u) => u._id === stubUserId) ? stubUserId : ""}
            onChange={handleSelectChange}
          >
            <option value="">Switch user...</option>
            {stubUsers.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        )}

        <form className="stub-bar" onSubmit={handleSubmit}>
          <input
            id="stub-user-id"
            className="input input-sm"
            style={{ width: "205px" }}
            placeholder="Paste seed user _id"
            value={inputId}
            onChange={(e) => setInputId(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: "6px 12px" }}>
            Use ID
          </button>
          {stubUserId && (
            <button
              type="button"
              className="btn"
              style={{ padding: "6px 10px" }}
              onClick={handleClear}
            >
              Clear
            </button>
          )}
        </form>
      </div>
    </header>
  );
}
