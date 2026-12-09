import { Router } from "express";
import { auth } from "../middleware/stubAuth.js";
import { allowRoles } from "../middleware/roles.js";
import { enrollInCourse, getMyEnrollments } from "../controllers/enrollment.controller.js";

const router = Router();

// F5: student enrolls in a published course (instructors get 403)
router.post("/", auth, allowRoles("student"), enrollInCourse);
router.get("/mine", auth, allowRoles("student"), getMyEnrollments);

export default router;
