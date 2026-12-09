import { Router } from "express";
import { auth } from "../middleware/stubAuth.js";
import { allowRoles } from "../middleware/roles.js";
import {
  getLessonsByCourse,
  createLesson,
  updateLesson,
  deleteLesson,
  openLesson,
  completeLesson,
} from "../controllers/lesson.controller.js";

const router = Router();

router.get("/", auth, getLessonsByCourse);
router.post("/", auth, allowRoles("instructor"), createLesson);
// F6: students open lessons in order and mark them complete
router.get("/:id", auth, allowRoles("student"), openLesson);
router.post("/:id/complete", auth, allowRoles("student"), completeLesson);
router.put("/:id", auth, allowRoles("instructor"), updateLesson);
router.delete("/:id", auth, allowRoles("instructor"), deleteLesson);

export default router;
