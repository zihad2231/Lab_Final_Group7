import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB, pool } from "../config/db.js";

const PASSWORD = "Password1";

const seed = async () => {
  await connectDB();

  await pool.query(`
    TRUNCATE TABLE lesson_progress, enrollments, lessons, courses, users
    RESTART IDENTITY CASCADE;
  `);

  const hashed = await bcrypt.hash(PASSWORD, 10);

  const userRes = await pool.query(
    `
    INSERT INTO users (name, email, password, role) VALUES
      ('Admin User',     'admin@example.com',       $1, 'admin'),
      ('Instructor One', 'instructor1@example.com', $1, 'instructor'),
      ('Instructor Two', 'instructor2@example.com', $1, 'instructor'),
      ('Student One',    'student1@example.com',    $1, 'student'),
      ('Student Two',    'student2@example.com',    $1, 'student'),
      ('Student Three',  'student3@example.com',    $1, 'student')
    RETURNING id, name, email, role;
    `,
    [hashed]
  );

  const [, inst1, inst2, stu1, stu2] = userRes.rows;

  const courseRes = await pool.query(
    `
    INSERT INTO courses (title, description, published, instructor_id) VALUES
      ('Web Development Basics', 'HTML, CSS and JavaScript', TRUE, $1),
      ('Node.js Fundamentals',   'Backend with Node & Express', TRUE, $1),
      ('Database Design',        'SQL and PostgreSQL (draft)', FALSE, $2)
    RETURNING id, title;
    `,
    [inst1.id, inst2.id]
  );

  const [c1, c2, c3] = courseRes.rows;

  const lessonRes = await pool.query(
    `
    INSERT INTO lessons (course_id, title, position) VALUES
      ($1, 'Intro to HTML', 1),
      ($1, 'CSS Basics', 2),
      ($1, 'JavaScript Basics', 3),
      ($1, 'DOM Manipulation', 4),
      ($2, 'What is Node.js', 1),
      ($2, 'Express Setup', 2),
      ($2, 'REST APIs', 3),
      ($3, 'ER Diagrams', 1),
      ($3, 'Normalization', 2)
    RETURNING id, course_id, position;
    `,
    [c1.id, c2.id, c3.id]
  );

  const c1Lessons = lessonRes.rows
    .filter((l) => l.course_id === c1.id)
    .sort((a, b) => a.position - b.position);

  await pool.query(
    `
    INSERT INTO enrollments (user_id, course_id) VALUES
      ($1, $3),
      ($1, $4),
      ($2, $3);
    `,
    [stu1.id, stu2.id, c1.id, c2.id]
  );

  await pool.query(
    `
    INSERT INTO lesson_progress (user_id, lesson_id) VALUES
      ($1, $2),
      ($1, $3);
    `,
    [stu1.id, c1Lessons[0].id, c1Lessons[1].id]
  );

  console.log("Seed done (Neon PostgreSQL)");
  console.log(`All passwords: ${PASSWORD}`);
  console.table(
    userRes.rows.map((u) => ({
      role: u.role,
      name: u.name,
      email: u.email,
      _id: String(u.id),
    }))
  );

  await pool.end();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
