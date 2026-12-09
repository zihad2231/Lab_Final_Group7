import { Router } from "express";
import { auth } from "../middleware/stubAuth.js";
import { allowRoles } from "../middleware/roles.js";
import {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  togglePublishCourse,
} from "../controllers/course.controller.js";
import {
  getLessonsByCourse,
  createLesson,
  getCompletedLessons,
} from "../controllers/lesson.controller.js";

const router = Router();

router.get("/", auth, getCourses);
router.get("/:id", auth, getCourse);
router.post("/", auth, allowRoles("instructor"), createCourse);
router.put("/:id", auth, allowRoles("instructor"), updateCourse);
router.delete("/:id", auth, allowRoles("instructor"), deleteCourse);
router.patch("/:id/publish", auth, allowRoles("instructor"), togglePublishCourse);

// Nested course lessons routes (F3)
router.get("/:courseId/lessons", auth, getLessonsByCourse);
router.get("/:courseId/progress", auth, allowRoles("student"), getCompletedLessons);
router.post("/:courseId/lessons", auth, allowRoles("instructor"), createLesson);

export default router;
