import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool, connectDB } from "../config/db.js";

const PASSWORD = "Password1"; // sobar password (min 8, letter + number)

const seed = async () => {
  await connectDB();

  await pool.query(
    "TRUNCATE TABLE lesson_progress, enrollments, lessons, courses, users RESTART IDENTITY CASCADE"
  );

  const hashed = await bcrypt.hash(PASSWORD, 10);

  // Users: 1 admin, 2 instructors, 3 students
  const userRows = [
    ["Admin User", "admin@example.com", hashed, "admin"],
    ["Instructor One", "instructor1@example.com", hashed, "instructor"],
    ["Instructor Two", "instructor2@example.com", hashed, "instructor"],
    ["Student One", "student1@example.com", hashed, "student"],
    ["Student Two", "student2@example.com", hashed, "student"],
    ["Student Three", "student3@example.com", hashed, "student"],
    ["Student Four", "student4@example.com", hashed, "student"], // F5/F6 test student (no enrollments)
  ];

  const insertedUsers = [];
  for (const [name, email, password, role] of userRows) {
    const { rows } = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role",
      [name, email, password, role]
    );
    insertedUsers.push(rows[0]);
  }
  const [admin, inst1, inst2, stu1, stu2, stu3, stu4] = insertedUsers;

  // Courses
  const courseData = [
    ["Web Development Basics", "HTML, CSS and JavaScript", true, inst1.id],
    ["Node.js Fundamentals", "Backend with Node & Express", true, inst1.id],
    ["Database Design", "SQL and PostgreSQL (draft)", false, inst2.id],
    ["React Fundamentals", "Components, state and hooks", true, inst2.id],
    ["Python Basics", "Python programming essentials", true, inst2.id],
  ];
  const insertedCourses = [];
  for (const [title, description, published, instructorId] of courseData) {
    const { rows } = await pool.query(
      "INSERT INTO courses (title, description, published, instructor_id) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, description, published, instructorId]
    );
    insertedCourses.push(rows[0]);
  }
  const [c1, c2, c3, c4, c5] = insertedCourses;

  // Lessons (position 1..n)
  const mk = (course, titles) => titles.map((title, i) => [course.id, title, i + 1]);
  const lessonData = [
    ...mk(c1, ["Intro to HTML", "CSS Basics", "JavaScript Basics", "DOM Manipulation"]),
    ...mk(c2, ["What is Node.js", "Express Setup", "REST APIs"]),
    ...mk(c3, ["ER Diagrams", "Normalization"]),
    ...mk(c4, ["React Components", "Managing State", "React Hooks"]),
    ...mk(c5, ["Python Syntax", "Functions and Modules", "Working with Data"]),
  ];

  const c1Lessons = [];
  for (const [courseId, title, position] of lessonData) {
    const { rows } = await pool.query(
      "INSERT INTO lessons (course_id, title, position) VALUES ($1, $2, $3) RETURNING *",
      [courseId, title, position]
    );
    if (courseId === c1.id) c1Lessons.push(rows[0]);
  }

  // Enrollments
  for (const [userId, courseId] of [
    [stu1.id, c1.id],
    [stu1.id, c2.id],
    [stu2.id, c1.id],
  ]) {
    await pool.query("INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2)", [
      userId,
      courseId,
    ]);
  }

  // Progress: stu1 completed lessons 1 & 2 of c1
  for (const lesson of [c1Lessons[0], c1Lessons[1]]) {
    await pool.query("INSERT INTO lesson_progress (user_id, lesson_id) VALUES ($1, $2)", [
      stu1.id,
      lesson.id,
    ]);
  }

  console.log("Seed done");
  console.log(`All passwords: ${PASSWORD}`);
  console.table(
    [admin, inst1, inst2, stu1, stu2, stu3, stu4].map((u) => ({
      role: u.role,
      email: u.email,
      _id: u.id,
    }))
  );

  await pool.end();
};

seed().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});
