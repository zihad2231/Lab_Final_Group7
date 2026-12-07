import { pool } from "../config/db.js";

export const createHttpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

export const parseId = (rawId, label = "ID") => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) {
    throw createHttpError(400, `Invalid ${label}`);
  }
  return id;
};

const formatCourse = (row) => ({
  _id: String(row.id),
  id: row.id,
  title: row.title,
  description: row.description,
  published: row.published,
  instructor: {
    _id: String(row.instructor_id),
    id: row.instructor_id,
    name: row.instructor_name,
    email: row.instructor_email,
  },
  lessonCount: Number(row.lesson_count ?? 0),
  enrolledCount: Number(row.enrolled_count ?? 0),
});

export const ensureCourseOwner = async (courseId, userId) => {
  const cid = parseId(courseId, "course ID");
  const { rows } = await pool.query("SELECT * FROM courses WHERE id = $1", [cid]);
  const course = rows[0];
  if (!course) {
    throw createHttpError(404, "Course not found");
  }
  if (Number(course.instructor_id) !== Number(userId)) {
    throw createHttpError(403, "Forbidden: you can only modify your own courses");
  }
  return course;
};

export const listStubUsers = async () => {
  const { rows } = await pool.query(
    "SELECT id, name, email, role FROM users ORDER BY role ASC, id ASC"
  );
  return rows.map((u) => ({ ...u, _id: String(u.id) }));
};

export const listCourses = async (user, query = {}) => {
  const params = [];
  let whereClause = "";

  if (user.role === "student") {
    whereClause = "WHERE c.published = TRUE";
  } else if (user.role === "instructor") {
    params.push(Number(user.id));
    if (query.mine === "true") {
      whereClause = "WHERE c.instructor_id = $1";
    } else {
      whereClause = "WHERE (c.published = TRUE OR c.instructor_id = $1)";
    }
  }

  const { rows } = await pool.query(
    `
    SELECT
      c.id,
      c.title,
      c.description,
      c.published,
      c.instructor_id,
      u.name AS instructor_name,
      u.email AS instructor_email,
      COALESCE(lc.cnt, 0) AS lesson_count,
      COALESCE(ec.cnt, 0) AS enrolled_count
    FROM courses c
    JOIN users u ON u.id = c.instructor_id
    LEFT JOIN (
      SELECT course_id, COUNT(*)::int AS cnt FROM lessons GROUP BY course_id
    ) lc ON lc.course_id = c.id
    LEFT JOIN (
      SELECT course_id, COUNT(*)::int AS cnt FROM enrollments GROUP BY course_id
    ) ec ON ec.course_id = c.id
    ${whereClause}
    ORDER BY c.id DESC
    `,
    params
  );

  return rows.map(formatCourse);
};

export const getCourseById = async (courseId, user) => {
  const cid = parseId(courseId, "course ID");

  const { rows } = await pool.query(
    `
    SELECT
      c.id,
      c.title,
      c.description,
      c.published,
      c.instructor_id,
      u.name AS instructor_name,
      u.email AS instructor_email,
      (SELECT COUNT(*)::int FROM enrollments e WHERE e.course_id = c.id) AS enrolled_count
    FROM courses c
    JOIN users u ON u.id = c.instructor_id
    WHERE c.id = $1
    `,
    [cid]
  );

  const course = rows[0];
  if (!course) {
    throw createHttpError(404, "Course not found");
  }

  const isOwner = Number(course.instructor_id) === Number(user.id);
  if (!course.published && user.role !== "admin" && !isOwner) {
    throw createHttpError(403, "Forbidden: course is not published");
  }

  const { rows: lessonRows } = await pool.query(
    "SELECT id, course_id, title, position FROM lessons WHERE course_id = $1 ORDER BY position ASC",
    [cid]
  );

  const lessons = lessonRows.map((l) => ({
    _id: String(l.id),
    id: l.id,
    course: String(l.course_id),
    title: l.title,
    position: l.position,
  }));

  return {
    ...formatCourse({ ...course, lesson_count: lessons.length }),
    lessons,
  };
};

export const createCourse = async (data, userId) => {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) {
    throw createHttpError(400, "Course title is required");
  }
  const description = typeof data.description === "string" ? data.description.trim() : "";

  const { rows } = await pool.query(
    `
    INSERT INTO courses (title, description, published, instructor_id)
    VALUES ($1, $2, FALSE, $3)
    RETURNING id, title, description, published, instructor_id
    `,
    [title, description, Number(userId)]
  );

  const row = rows[0];
  return {
    _id: String(row.id),
    id: row.id,
    title: row.title,
    description: row.description,
    published: row.published,
    instructor: String(row.instructor_id),
  };
};

export const updateCourse = async (courseId, data, userId) => {
  const existing = await ensureCourseOwner(courseId, userId);

  let nextTitle = existing.title;
  if (data.title !== undefined) {
    const trimmed = typeof data.title === "string" ? data.title.trim() : "";
    if (!trimmed) {
      throw createHttpError(400, "Course title cannot be empty");
    }
    nextTitle = trimmed;
  }

  let nextDesc = existing.description;
  if (data.description !== undefined) {
    nextDesc = typeof data.description === "string" ? data.description.trim() : "";
  }

  const { rows } = await pool.query(
    `
    UPDATE courses
    SET title = $1, description = $2
    WHERE id = $3
    RETURNING id, title, description, published, instructor_id
    `,
    [nextTitle, nextDesc, existing.id]
  );

  const row = rows[0];
  return {
    _id: String(row.id),
    id: row.id,
    title: row.title,
    description: row.description,
    published: row.published,
    instructor: String(row.instructor_id),
  };
};

export const deleteCourse = async (courseId, userId) => {
  const existing = await ensureCourseOwner(courseId, userId);
  await pool.query("DELETE FROM courses WHERE id = $1", [existing.id]);
  return { message: "Course deleted successfully" };
};

export const setCoursePublishStatus = async (courseId, published, userId) => {
  if (typeof published !== "boolean") {
    throw createHttpError(400, "published must be a boolean");
  }

  const existing = await ensureCourseOwner(courseId, userId);

  if (published) {
    const { rows } = await pool.query(
      "SELECT COUNT(*)::int AS cnt FROM lessons WHERE course_id = $1",
      [existing.id]
    );
    if (rows[0].cnt < 3) {
      throw createHttpError(400, "A course can be published only if it has at least 3 lessons");
    }
  } else {
    const { rows } = await pool.query(
      "SELECT COUNT(*)::int AS cnt FROM enrollments WHERE course_id = $1",
      [existing.id]
    );
    if (rows[0].cnt > 0) {
      throw createHttpError(400, "Cannot unpublish a course while students are enrolled");
    }
  }

  const { rows } = await pool.query(
    `
    UPDATE courses
    SET published = $1
    WHERE id = $2
    RETURNING id, title, description, published, instructor_id
    `,
    [published, existing.id]
  );

  const row = rows[0];
  return {
    _id: String(row.id),
    id: row.id,
    title: row.title,
    description: row.description,
    published: row.published,
    instructor: String(row.instructor_id),
  };
};
