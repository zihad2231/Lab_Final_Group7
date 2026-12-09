import { useState } from "react";

export default function LessonList({
  lessons = [],
  canManage = false,
  isStudent = false,
  completedIds = [],
  onOpenLesson,
  onUpdateLesson,
  onDeleteLesson,
  busy = false,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPosition, setEditPosition] = useState(1);

  const startEdit = (lesson) => {
    setEditingId(lesson._id);
    setEditTitle(lesson.title);
    setEditPosition(lesson.position);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditPosition(1);
  };

  const saveEdit = async (e, lessonId) => {
    e.preventDefault();
    await onUpdateLesson(lessonId, {
      title: editTitle,
      position: Number(editPosition),
    });
    setEditingId(null);
  };

  if (lessons.length === 0) {
    return <p className="muted">No lessons added to this course yet.</p>;
  }

  return (
    <div className="stack" style={{ gap: "10px" }}>
      {lessons.map((lesson) => {
        const isEditing = editingId === lesson._id;
        return (
          <div key={lesson._id} className="lesson-item">
            {isEditing ? (
              <form
                className="row"
                style={{ width: "100%" }}
                onSubmit={(e) => saveEdit(e, lesson._id)}
              >
                <input
                  type="number"
                  min={1}
                  className="input input-sm"
                  style={{ width: "78px" }}
                  value={editPosition}
                  onChange={(e) => setEditPosition(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="input input-sm"
                  style={{ flex: 1, minWidth: "180px" }}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  Save
                </button>
                <button type="button" className="btn" onClick={cancelEdit} disabled={busy}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <div className="row" style={{ flex: 1 }}>
                  <span className="lesson-pos">{lesson.position}</span>
                  <strong>{lesson.title}</strong>
                </div>

                {isStudent && (
                  <div className="row">
                    {completedIds.includes(String(lesson._id)) && (
                      <span className="badge badge-published">Completed</span>
                    )}
                    <button
                      type="button"
                      className="btn"
                      disabled={busy}
                      onClick={() => onOpenLesson(lesson)}
                    >
                      Open
                    </button>
                  </div>
                )}

                {canManage && (
                  <div className="row">
                    <button
                      type="button"
                      className="btn"
                      disabled={busy}
                      onClick={() => startEdit(lesson)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={busy}
                      onClick={() => onDeleteLesson(lesson._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
