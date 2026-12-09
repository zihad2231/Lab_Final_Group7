import { pool } from "../config/db.js";
import { createHttpError, parseId } from "./course.service.js";

const MAX_INCOMPLETE_COURSES = 3;

const formatEnrollment = (row) => ({
  _id: String(row.id),
  id: row.id,
  user: String(row.user_id),
  course: String(row.course_id),
  enrolled_at: row.enrolled_at,
  completed_at: row.completed_at,
});

// F5: a student enrolls in a published course (once, max 3 incomplete at a time)
export const enrollStudent = async (rawCourseId, user) => {
  if (user.role !== "student") {
    throw createHttpError(403, "Only students can enroll in courses");
  }
  const courseId = parseId(rawCourseId, "course ID");
  const userId = Number(user._id);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock this student's row so two parallel requests cannot both pass the limit check
    await client.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [userId]);

    const { rows: courseRows } = await client.query(
      "SELECT id, published FROM courses WHERE id = $1",
      [courseId]
    );
    const course = courseRows[0];
    if (!course) throw createHttpError(404, "Course not found");
    if (!course.published) throw createHttpError(409, "Cannot enroll in an unpublished course");

    const { rows: existing } = await client.query(
      "SELECT id FROM enrollments WHERE user_id = $1 AND course_id = $2",
      [userId, courseId]
    );
    if (existing.length > 0) throw createHttpError(409, "Already enrolled in this course");

    const { rows: countRows } = await client.query(
      "SELECT COUNT(*)::int AS count FROM enrollments WHERE user_id = $1 AND completed_at IS NULL",
      [userId]
    );
    if (countRows[0].count >= MAX_INCOMPLETE_COURSES) {
      throw createHttpError(409, "You can have at most 3 incomplete courses at the same time");
    }

    const { rows } = await client.query(
      `INSERT INTO enrollments (user_id, course_id)
       VALUES ($1, $2)
       RETURNING id, user_id, course_id, enrolled_at, completed_at`,
      [userId, courseId]
    );
    await client.query("COMMIT");
    return formatEnrollment(rows[0]);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
};

// Course ids the student is enrolled in, with completion status (used by the UI)
export const listMyEnrollments = async (user) => {
  const { rows } = await pool.query(
    `SELECT id, user_id, course_id, enrolled_at, completed_at
     FROM enrollments WHERE user_id = $1 ORDER BY enrolled_at DESC`,
    [Number(user._id)]
  );
  return rows.map(formatEnrollment);
};
