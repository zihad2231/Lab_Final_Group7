import { useEffect, useState } from "react";
import { fetchCourses } from "../api/courses.api";
import { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CourseCard from "../components/CourseCard";

export default function CoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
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
  }, [user]);

  return (
    <div className="stack">
      <div className="workspace-card">
        <h2>Available Courses</h2>
        <p>Browse published courses and view their lessons.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Loading courses...</p>}

      {!loading && !error && courses.length === 0 && (
        <div className="card muted">No published courses available yet.</div>
      )}

      <div className="grid">
        {courses.map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </div>
  );
}
