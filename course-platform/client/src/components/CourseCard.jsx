import { Link } from "react-router-dom";

export default function CourseCard({
  course,
  showInstructorActions = false,
  onEdit,
  onDelete,
  onTogglePublish,
  busy = false,
}) {
  const lessonCount = course.lessonCount ?? 0;
  const enrolledCount = course.enrolledCount ?? 0;

  return (
    <div className="card stack" style={{ justifyContent: "space-between" }}>
      <div className="stack" style={{ gap: "8px" }}>
        <div className="between">
          <span
            className={`badge ${course.published ? "badge-published" : "badge-draft"}`}
          >
            {course.published ? "Published" : "Draft"}
          </span>
          <span className="muted" style={{ fontSize: "0.82rem" }}>
            {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"} • {enrolledCount} enrolled
          </span>
        </div>

        <h3 style={{ margin: "4px 0 0" }}>
          <Link to={`/courses/${course._id}`}>{course.title}</Link>
        </h3>

        <p className="muted" style={{ margin: 0 }}>
          {course.description || "No description provided."}
        </p>

        {course.instructor && (
          <div className="muted" style={{ fontSize: "0.82rem" }}>
            Instructor: <strong>{course.instructor.name || course.instructor.email}</strong>
          </div>
        )}
      </div>

      <div className="row" style={{ marginTop: "8px" }}>
        <Link to={`/courses/${course._id}`} className="btn">
          {showInstructorActions ? "Manage Lessons" : "View Course"}
        </Link>

        {showInstructorActions && (
          <>
            <button
              type="button"
              className={`btn ${course.published ? "" : "btn-success"}`}
              disabled={busy}
              onClick={() => onTogglePublish(course)}
            >
              {course.published ? "Unpublish" : "Publish"}
            </button>
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => onEdit(course)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={busy}
              onClick={() => onDelete(course)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
