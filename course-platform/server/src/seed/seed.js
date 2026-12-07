import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";
import LessonProgress from "../models/LessonProgress.js";

const PASSWORD = "Password1"; // sobar password (min 8, letter + number)

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany(), Course.deleteMany(), Lesson.deleteMany(),
    Enrollment.deleteMany(), LessonProgress.deleteMany(),
  ]);

  const hashed = await bcrypt.hash(PASSWORD, 10);

  // Users: 1 admin, 2 instructors, 3 students
  const [admin, inst1, inst2, stu1, stu2, stu3] = await User.insertMany([
    { name: "Admin User",     email: "admin@example.com",       password: hashed, role: "admin" },
    { name: "Instructor One", email: "instructor1@example.com", password: hashed, role: "instructor" },
    { name: "Instructor Two", email: "instructor2@example.com", password: hashed, role: "instructor" },
    { name: "Student One",    email: "student1@example.com",    password: hashed, role: "student" },
    { name: "Student Two",    email: "student2@example.com",    password: hashed, role: "student" },
    { name: "Student Three",  email: "student3@example.com",    password: hashed, role: "student" },
  ]);

  // Courses
  const [c1, c2, c3] = await Course.insertMany([
    { title: "Web Development Basics", description: "HTML, CSS and JavaScript", published: true,  instructor: inst1._id },
    { title: "Node.js Fundamentals",   description: "Backend with Node & Express", published: true, instructor: inst1._id },
    { title: "Database Design",        description: "SQL and MongoDB (draft)", published: false, instructor: inst2._id },
  ]);

  // Lessons (position 1..n)
  const mk = (course, titles) =>
    titles.map((title, i) => ({ course: course._id, title, position: i + 1 }));

  const lessons = await Lesson.insertMany([
    ...mk(c1, ["Intro to HTML", "CSS Basics", "JavaScript Basics", "DOM Manipulation"]),
    ...mk(c2, ["What is Node.js", "Express Setup", "REST APIs"]),
    ...mk(c3, ["ER Diagrams", "Normalization"]), // draft, 2 lessons only (<3 => publish blocked)
  ]);

  const c1Lessons = lessons
    .filter((l) => l.course.equals(c1._id))
    .sort((a, b) => a.position - b.position);

  // Enrollments
  await Enrollment.insertMany([
    { user: stu1._id, course: c1._id },
    { user: stu1._id, course: c2._id },
    { user: stu2._id, course: c1._id },
  ]);

  // Progress: stu1 completed lessons 1 & 2 of c1
  await LessonProgress.insertMany([
    { user: stu1._id, lesson: c1Lessons[0]._id },
    { user: stu1._id, lesson: c1Lessons[1]._id },
  ]);

  console.log("Seed done");
  console.log(`All passwords: ${PASSWORD}`);
  console.table([admin, inst1, inst2, stu1, stu2, stu3].map((u) => ({
    role: u.role, email: u.email, _id: u._id.toString(),
  })));

  await mongoose.disconnect();
};

seed().catch((err) => { console.error(err); process.exit(1); });
