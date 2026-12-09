import { pool } from "../config/db.js";
import { createHttpError, parseId } from "./course.service.js";

// F6: shared guard. Returns the lesson only if the student is enrolled in its
// course AND every earlier lesson (smaller position) is already completed.
const getAccessibleLesson = async (rawLessonId, user, db = pool) => {
  const lessonId = parseId(rawLessonId, "lesson ID");
  const userId = Number(user._id);

  const { rows: lessonRows } = await db.query(
    "SELECT id, course_id, title, position FROM lessons WHERE id = $1",
    [lessonId]
  );
  const lesson = lessonRows[0];
  if (!lesson) throw createHttpError(404, "Lesson not found");

  const { rows: enrollRows } = await db.query(
    "SELECT id FROM enrollments WHERE user_id = $1 AND course_id = $2",
    [userId, lesson.course_id]
  );
  if (enrollRows.length === 0) {
    throw createHttpError(403, "You must be enrolled in this course to open its lessons");
  }

  const { rows: pending } = await db.query(
    `SELECT l.id
     FROM lessons l
     LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = $1
     WHERE l.course_id = $2 AND l.position < $3 AND lp.id IS NULL
     LIMIT 1`,
    [userId, lesson.course_id, lesson.position]
  );
  if (pending.length > 0) {
    throw createHttpError(403, "Complete the earlier lessons first");
  }

  return lesson;
};

const formatLesson = (row) => ({
  _id: String(row.id),
  id: row.id,
  course: String(row.course_id),
  title: row.title,
  position: row.position,
});

export const openLesson = async (rawLessonId, user) => {
  const lesson = await getAccessibleLesson(rawLessonId, user);
  const { rows } = await pool.query(
    "SELECT completed_at FROM lesson_progress WHERE user_id = $1 AND lesson_id = $2",
    [Number(user._id), lesson.id]
  );
  return { lesson: formatLesson(lesson), completed: rows.length > 0 };
};

export const completeLesson = async (rawLessonId, user) => {
  const lesson = await getAccessibleLesson(rawLessonId, user);
  const userId = Number(user._id);

  await pool.query(
    `INSERT INTO lesson_progress (user_id, lesson_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, lesson_id) DO NOTHING`,
    [userId, lesson.id]
  );

  const { rows } = await pool.query(
    `SELECT COUNT(l.id)::int AS total, COUNT(lp.id)::int AS done
     FROM lessons l
     LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = $1
     WHERE l.course_id = $2`,
    [userId, lesson.course_id]
  );
  const { total, done } = rows[0];

  let courseCompletedAt = null;
  if (total > 0 && done === total) {
    const { rows: updated } = await pool.query(
      `UPDATE enrollments
       SET completed_at = COALESCE(completed_at, NOW())
       WHERE user_id = $1 AND course_id = $2
       RETURNING completed_at`,
      [userId, lesson.course_id]
    );
    courseCompletedAt = updated[0]?.completed_at ?? null;
  }

  return { lesson: formatLesson(lesson), completed: true, courseCompletedAt };
};

// Completed lesson ids for one course (used by the UI to show progress)
export const listCompletedLessonIds = async (rawCourseId, user) => {
  const courseId = parseId(rawCourseId, "course ID");
  const { rows } = await pool.query(
    `SELECT lp.lesson_id
     FROM lesson_progress lp
     JOIN lessons l ON l.id = lp.lesson_id
     WHERE lp.user_id = $1 AND l.course_id = $2`,
    [Number(user._id), courseId]
  );
  return rows.map((r) => String(r.lesson_id));
};
