import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  fetchCourseById,
  togglePublishCourse,
  addLessonToCourse,
  updateLesson,
  deleteLesson,
} from "../api/courses.api";
import {
  enrollInCourse,
  fetchMyEnrollments,
  openLesson,
  completeLesson,
  fetchCompletedLessons,
} from "../api/enrollments.api";
import { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import LessonList from "../components/LessonList";

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // F5/F6 (student): enrollment, progress and the lesson being read
  const [enrollment, setEnrollment] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);
  const [openedLesson, setOpenedLesson] = useState(null);

  // Add lesson form
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonPosition, setLessonPosition] = useState(1);

  const loadCourse = async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchCourseById(id);
      setCourse(data);
      setLessonPosition((data.lessons?.length || 0) + 1);
      if (user.role === "student") {
        const mine = await fetchMyEnrollments();
        const found = mine.find((e) => String(e.course) === String(data._id)) || null;
        setEnrollment(found);
        setCompletedIds(found ? await fetchCompletedLessons(data._id) : []);
      }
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
  }, [id, user]);

  const isOwner =
    course &&
    user &&
    course.instructor &&
    String(course.instructor._id) === String(user._id);

  const backPath = user?.role === "instructor" ? "/instructor" : "/student";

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
      setFeedback(
        "Lesson added. Any existing lessons at or after that position shifted down by 1."
      );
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

  const isStudent = user?.role === "student";

  const handleEnroll = async () => {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await enrollInCourse(course._id);
      setFeedback("Enrolled successfully! Start with lesson 1.");
      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to enroll"));
    } finally {
      setBusy(false);
    }
  };

  const handleOpenLesson = async (lesson) => {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      setOpenedLesson(await openLesson(lesson._id));
    } catch (err) {
      setOpenedLesson(null);
      setError(getErrorMessage(err, "Failed to open lesson"));
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteLesson = async () => {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const result = await completeLesson(openedLesson.lesson._id);
      setFeedback(
        result.courseCompletedAt
          ? "Lesson complete. Congratulations, you finished the whole course!"
          : "Lesson marked as complete."
      );
      setOpenedLesson({ ...openedLesson, completed: true });
      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to complete lesson"));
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

  return (
    <div className="stack">
      <div>
        <Link to={backPath} className="muted">
          &larr; Back to {user?.role === "instructor" ? "Instructor Studio" : "Courses"}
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

              {isStudent && !enrollment && course.published && (
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={busy}
                  onClick={handleEnroll}
                >
                  Enroll in Course
                </button>
              )}
              {isStudent && enrollment && (
                <span className={`badge ${enrollment.completed_at ? "badge-published" : "badge-draft"}`}>
                  {enrollment.completed_at ? "Course completed" : "Enrolled"}
                </span>
              )}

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
              <h3 style={{ margin: "0 0 6px" }}>Add Lesson</h3>
              <p className="muted" style={{ margin: "0 0 12px" }}>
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
                <button type="submit" className="btn btn-accent" disabled={busy}>
                  Add Lesson
                </button>
              </form>
            </div>
          )}

          {isStudent && openedLesson && (
            <div className="card stack">
              <span className="muted">Lesson {openedLesson.lesson.position}</span>
              <h2 style={{ margin: 0 }}>{openedLesson.lesson.title}</h2>
              <div className="row">
                {openedLesson.completed ? (
                  <span className="badge badge-published">Completed</span>
                ) : (
                  <button
                    type="button"
                    className="btn btn-success"
                    disabled={busy}
                    onClick={handleCompleteLesson}
                  >
                    Mark as Complete
                  </button>
                )}
                <button type="button" className="btn" onClick={() => setOpenedLesson(null)}>
                  Close
                </button>
              </div>
            </div>
          )}

          <div className="card stack">
            <h3 style={{ margin: 0 }}>Lessons ({course.lessons?.length || 0})</h3>
            <LessonList
              lessons={course.lessons}
              canManage={Boolean(isOwner)}
              isStudent={isStudent}
              completedIds={completedIds}
              onOpenLesson={handleOpenLesson}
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
