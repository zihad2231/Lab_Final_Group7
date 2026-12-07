import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  fetchCourseById,
  togglePublishCourse,
  addLessonToCourse,
  updateLesson,
  deleteLesson,
} from "../api/courses.api";
import { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import LessonList from "../components/LessonList";

export default function CourseDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, stubUserId } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Add lesson form
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonPosition, setLessonPosition] = useState(1);

  const loadCourse = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchCourseById(id);
      setCourse(data);
      setLessonPosition((data.lessons?.length || 0) + 1);
    } catch (err) {
      setCourse(null);
      setError(getErrorMessage(err, "Failed to load course"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFeedback("");
    loadCourse();
  }, [id, isAuthenticated, stubUserId]);

  const isOwner =
    course &&
    stubUserId &&
    course.instructor &&
    course.instructor._id === stubUserId;

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await addLessonToCourse(id, {
        title: lessonTitle,
        position: Number(lessonPosition),
      });
      setLessonTitle("");
      setFeedback("Lesson added. Any existing lessons at or after that position shifted down by 1.");
      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to add lesson"));
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateLesson = async (lessonId, payload) => {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await updateLesson(lessonId, payload);
      setFeedback("Lesson updated.");
      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update lesson"));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm("Delete this lesson?")) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await deleteLesson(lessonId);
      setFeedback("Lesson deleted.");
      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete lesson"));
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!course) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const updated = await togglePublishCourse(course._id, !course.published);
      setFeedback(
        updated.published
          ? "Course published successfully!"
          : "Course unpublished successfully."
      );
      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to change publish status"));
    } finally {
      setBusy(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="card muted">
        Please select a stub user (or enter an <code>x-user-id</code>) in the navbar first.
      </div>
    );
  }

  return (
    <div className="stack">
      <div>
        <Link to="/" className="muted">
          &larr; Back to Courses
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {loading && <p className="muted">Loading course...</p>}

      {course && (
        <>
          <div className="card stack">
            <div className="between">
              <div className="row">
                <span
                  className={`badge ${course.published ? "badge-published" : "badge-draft"}`}
                >
                  {course.published ? "Published" : "Draft"}
                </span>
                <span className="muted">
                  {course.lessonCount} lessons • {course.enrolledCount} enrolled
                </span>
              </div>

              {isOwner && (
                <button
                  type="button"
                  className={`btn ${course.published ? "" : "btn-success"}`}
                  disabled={busy}
                  onClick={handleTogglePublish}
                >
                  {course.published ? "Unpublish Course" : "Publish Course"}
                </button>
              )}
            </div>

            <h1 style={{ margin: 0, fontSize: "1.6rem" }}>{course.title}</h1>
            <p className="muted" style={{ margin: 0 }}>
              {course.description || "No description provided."}
            </p>
            {course.instructor && (
              <div className="muted" style={{ fontSize: "0.85rem" }}>
                Instructor: <strong>{course.instructor.name}</strong> ({course.instructor.email})
              </div>
            )}
          </div>

          {isOwner && (
            <div className="card">
              <h2 style={{ margin: "0 0 8px", fontSize: "1.1rem" }}>Add Lesson</h2>
              <p className="muted" style={{ margin: "0 0 12px", fontSize: "0.85rem" }}>
                Adding a lesson at an existing position automatically pushes later lessons down by 1.
              </p>
              <form className="row" onSubmit={handleAddLesson}>
                <input
                  type="number"
                  min={1}
                  className="input"
                  style={{ width: "110px" }}
                  placeholder="Position"
                  value={lessonPosition}
                  onChange={(e) => setLessonPosition(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="input"
                  style={{ flex: 1, minWidth: "220px" }}
                  placeholder="Lesson title"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  Add Lesson
                </button>
              </form>
            </div>
          )}

          <div className="card stack">
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>
              Lessons ({course.lessons?.length || 0})
            </h2>
            <LessonList
              lessons={course.lessons}
              canManage={Boolean(isOwner)}
              busy={busy}
              onUpdateLesson={handleUpdateLesson}
              onDeleteLesson={handleDeleteLesson}
            />
          </div>
        </>
      )}
    </div>
  );
}
