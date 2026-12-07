import { useEffect, useState } from "react";
import { fetchCourses } from "../api/courses.api";
import { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CourseCard from "../components/CourseCard";

export default function CoursesPage() {
  const { isAuthenticated, stubUserId, stubUsers, serverError, setStubUser } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      setCourses([]);
      setError("");
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchCourses();
        setCourses(data);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load courses"));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isAuthenticated, stubUserId]);

  if (!isAuthenticated) {
    return (
      <div className="card stack">
        <h2 style={{ margin: 0 }}>Welcome to Online Course Platform</h2>
        {serverError ? (
          <div className="alert alert-error">{serverError}</div>
        ) : (
          <>
            <p className="muted" style={{ margin: 0 }}>
              Select a stub user below (or paste a user <code>_id</code> in the navbar) to
              browse published courses or manage courses as an instructor.
            </p>
            {stubUsers.length > 0 && (
              <div className="row">
                {stubUsers.map((u) => (
                  <button
                    key={u._id}
                    type="button"
                    className={`btn ${u.role === "instructor" ? "btn-primary" : ""}`}
                    onClick={() => setStubUser(u._id)}
                  >
                    {u.name} ({u.role})
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="between">
        <div>
          <h1 style={{ margin: 0, fontSize: "1.5rem" }}>Courses</h1>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Students see published courses only; instructors also see their own draft courses.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Loading courses...</p>}

      {!loading && !error && courses.length === 0 && (
        <div className="card muted">No courses available.</div>
      )}

      <div className="grid">
        {courses.map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </div>
  );
}
