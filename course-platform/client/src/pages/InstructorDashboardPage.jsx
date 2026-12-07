import { useEffect, useState } from "react";
import {
  fetchCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  togglePublishCourse,
} from "../api/courses.api";
import { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CourseCard from "../components/CourseCard";

export default function InstructorDashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Create form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Edit state
  const [editingCourse, setEditingCourse] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const loadMyCourses = async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchCourses({ mine: "true" });
      setCourses(data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load your courses"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFeedback("");
    setEditingCourse(null);
    loadMyCourses();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await createCourse({ title, description });
      setTitle("");
      setDescription("");
      setFeedback("Course created as Draft. Add at least 3 lessons to publish.");
      await loadMyCourses();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to create course"));
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (course) => {
    setEditingCourse(course);
    setEditTitle(course.title);
    setEditDescription(course.description || "");
    setError("");
    setFeedback("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await updateCourse(editingCourse._id, {
        title: editTitle,
        description: editDescription,
      });
      setEditingCourse(null);
      setFeedback("Course updated successfully.");
      await loadMyCourses();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update course"));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete course "${course.title}" and all its lessons?`)) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await deleteCourse(course._id);
      setFeedback(`Deleted "${course.title}".`);
      await loadMyCourses();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete course"));
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublish = async (course) => {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const updated = await togglePublishCourse(course._id, !course.published);
      setFeedback(
        updated.published
          ? `"${updated.title}" is now published.`
          : `"${updated.title}" has been unpublished.`
      );
      await loadMyCourses();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to change publish status"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <div className="workspace-card">
        <h2>Instructor Studio</h2>
        <p>
          Create and manage your courses, add lessons with positions, and publish (requires 3+
          lessons; cannot unpublish while students are enrolled).
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card">
        <h3 style={{ margin: "0 0 12px" }}>Create New Course</h3>
        <form className="stack" style={{ gap: "12px" }} onSubmit={handleCreate}>
          <div>
            <label className="label" htmlFor="course-title">
              Course Title
            </label>
            <input
              id="course-title"
              className="input"
              placeholder="e.g., React Fundamentals"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="course-desc">
              Description
            </label>
            <textarea
              id="course-desc"
              className="textarea"
              rows={2}
              placeholder="Short summary of what students will learn"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-accent" disabled={busy}>
              {busy ? "Working..." : "Create Course"}
            </button>
          </div>
        </form>
      </div>

      {editingCourse && (
        <div className="card" style={{ borderColor: "var(--primary)" }}>
          <h3 style={{ margin: "0 0 12px" }}>Edit Course: {editingCourse.title}</h3>
          <form className="stack" style={{ gap: "12px" }} onSubmit={handleUpdate}>
            <div>
              <label className="label">Course Title</label>
              <input
                className="input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="textarea"
                rows={2}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>
            <div className="row">
              <button type="submit" className="btn btn-accent" disabled={busy}>
                Save Changes
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setEditingCourse(null)}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="stack" style={{ gap: "12px" }}>
        <h3 style={{ margin: 0 }}>My Courses</h3>
        {loading && <p className="muted">Loading your courses...</p>}
        {!loading && courses.length === 0 && (
          <div className="card muted">You have not created any courses yet.</div>
        )}
        <div className="grid">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              showInstructorActions
              busy={busy}
              onEdit={startEdit}
              onDelete={handleDelete}
              onTogglePublish={handleTogglePublish}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
