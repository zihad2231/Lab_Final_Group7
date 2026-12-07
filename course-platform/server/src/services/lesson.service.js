import { pool } from "../config/db.js";
import { createHttpError, ensureCourseOwner, parseId } from "./course.service.js";

const parsePosition = (rawPosition) => {
  const pos = Number(rawPosition);
  if (!Number.isInteger(pos) || pos < 1) {
    throw createHttpError(400, "Position must be an integer greater than or equal to 1");
  }
  return pos;
};

const formatLesson = (row) => ({
  _id: String(row.id),
  id: row.id,
  course: String(row.course_id),
  title: row.title,
  position: row.position,
});

export const listLessonsForCourse = async (courseId, user) => {
  const cid = parseId(courseId, "course ID");
  const { rows } = await pool.query("SELECT * FROM courses WHERE id = $1", [cid]);
  const course = rows[0];
  if (!course) {
    throw createHttpError(404, "Course not found");
  }

  const userId = Number(user.id ?? user._id);
  const isOwner = Number(course.instructor_id) === userId;
  if (!course.published && user.role !== "admin" && !isOwner) {
    throw createHttpError(403, "Forbidden: course is not published");
  }

  const { rows: lessons } = await pool.query(
    "SELECT id, course_id, title, position FROM lessons WHERE course_id = $1 ORDER BY position ASC",
    [cid]
  );
  return lessons.map(formatLesson);
};

export const addLesson = async (courseId, data, userId) => {
  const course = await ensureCourseOwner(courseId, userId);

  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) {
    throw createHttpError(400, "Lesson title is required");
  }
  const pos = parsePosition(data.position);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows: existing } = await client.query(
      "SELECT id FROM lessons WHERE course_id = $1 AND position = $2",
      [course.id, pos]
    );

    if (existing.length > 0) {
      // Shift in DESC position order so unique (course_id, position) never collides mid-update
      const { rows: toShift } = await client.query(
        "SELECT id, position FROM lessons WHERE course_id = $1 AND position >= $2 ORDER BY position DESC",
        [course.id, pos]
      );
      for (const item of toShift) {
        await client.query("UPDATE lessons SET position = $1 WHERE id = $2", [
          item.position + 1,
          item.id,
        ]);
      }
    }

    const { rows } = await client.query(
      `
      INSERT INTO lessons (course_id, title, position)
      VALUES ($1, $2, $3)
      RETURNING id, course_id, title, position
      `,
      [course.id, title, pos]
    );

    await client.query("COMMIT");
    return formatLesson(rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const updateLesson = async (lessonId, data, userId) => {
  const lid = parseId(lessonId, "lesson ID");

  const { rows: found } = await pool.query("SELECT * FROM lessons WHERE id = $1", [lid]);
  const lesson = found[0];
  if (!lesson) {
    throw createHttpError(404, "Lesson not found");
  }

  await ensureCourseOwner(lesson.course_id, userId);

  let nextTitle = lesson.title;
  if (data.title !== undefined) {
    const trimmed = typeof data.title === "string" ? data.title.trim() : "";
    if (!trimmed) {
      throw createHttpError(400, "Lesson title cannot be empty");
    }
    nextTitle = trimmed;
  }

  const nextPos = data.position !== undefined ? parsePosition(data.position) : lesson.position;
  const oldPos = lesson.position;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    if (nextPos !== oldPos) {
      const { rows: conflict } = await client.query(
        "SELECT id FROM lessons WHERE course_id = $1 AND position = $2 AND id <> $3",
        [lesson.course_id, nextPos, lesson.id]
      );

      if (conflict.length > 0) {
        const { rows: maxRows } = await client.query(
          "SELECT COALESCE(MAX(position), 0)::int AS max_pos FROM lessons WHERE course_id = $1",
          [lesson.course_id]
        );
        const tempPos = Math.max(maxRows[0].max_pos, nextPos) + 2;
        await client.query("UPDATE lessons SET position = $1 WHERE id = $2", [
          tempPos,
          lesson.id,
        ]);

        if (nextPos < oldPos) {
          const { rows: toShiftDown } = await client.query(
            `
            SELECT id, position FROM lessons
            WHERE course_id = $1 AND id <> $2 AND position >= $3 AND position < $4
            ORDER BY position DESC
            `,
            [lesson.course_id, lesson.id, nextPos, oldPos]
          );
          for (const item of toShiftDown) {
            await client.query("UPDATE lessons SET position = $1 WHERE id = $2", [
              item.position + 1,
              item.id,
            ]);
          }
        } else {
          const { rows: toShiftUp } = await client.query(
            `
            SELECT id, position FROM lessons
            WHERE course_id = $1 AND id <> $2 AND position > $3 AND position <= $4
            ORDER BY position ASC
            `,
            [lesson.course_id, lesson.id, oldPos, nextPos]
          );
          for (const item of toShiftUp) {
            await client.query("UPDATE lessons SET position = $1 WHERE id = $2", [
              item.position - 1,
              item.id,
            ]);
          }
        }
      }
    }

    const { rows } = await client.query(
      `
      UPDATE lessons
      SET title = $1, position = $2
      WHERE id = $3
      RETURNING id, course_id, title, position
      `,
      [nextTitle, nextPos, lesson.id]
    );

    await client.query("COMMIT");
    return formatLesson(rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const deleteLesson = async (lessonId, userId) => {
  const lid = parseId(lessonId, "lesson ID");

  const { rows: found } = await pool.query("SELECT * FROM lessons WHERE id = $1", [lid]);
  const lesson = found[0];
  if (!lesson) {
    throw createHttpError(404, "Lesson not found");
  }

  const course = await ensureCourseOwner(lesson.course_id, userId);

  if (course.published) {
    const { rows: cntRows } = await pool.query(
      "SELECT COUNT(*)::int AS cnt FROM lessons WHERE course_id = $1",
      [course.id]
    );
    if (cntRows[0].cnt <= 3) {
      throw createHttpError(
        400,
        "Cannot delete lesson: a published course must have at least 3 lessons"
      );
    }
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query("DELETE FROM lessons WHERE id = $1", [lesson.id]);

    const { rows: laterLessons } = await client.query(
      "SELECT id, position FROM lessons WHERE course_id = $1 AND position > $2 ORDER BY position ASC",
      [course.id, lesson.position]
    );
    for (const item of laterLessons) {
      await client.query("UPDATE lessons SET position = $1 WHERE id = $2", [
        item.position - 1,
        item.id,
      ]);
    }

    await client.query("COMMIT");
    return { message: "Lesson deleted successfully" };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};
