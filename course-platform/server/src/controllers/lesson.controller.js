import * as lessonService from "../services/lesson.service.js";
import * as progressService from "../services/progress.service.js";

const handleError = (res, err) => {
  const status = err.status || 500;
  return res.status(status).json({ message: err.message || "Internal server error" });
};

export const getLessonsByCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId || req.query.courseId;
    const lessons = await lessonService.listLessonsForCourse(courseId, req.user);
    res.json(lessons);
  } catch (err) {
    handleError(res, err);
  }
};

export const createLesson = async (req, res) => {
  try {
    const courseId = req.params.courseId || req.body.course || req.body.courseId;
    const lesson = await lessonService.addLesson(courseId, req.body, req.user._id);
    res.status(201).json(lesson);
  } catch (err) {
    handleError(res, err);
  }
};

export const updateLesson = async (req, res) => {
  try {
    const lesson = await lessonService.updateLesson(req.params.id, req.body, req.user._id);
    res.json(lesson);
  } catch (err) {
    handleError(res, err);
  }
};

export const deleteLesson = async (req, res) => {
  try {
    const result = await lessonService.deleteLesson(req.params.id, req.user._id);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
};

// ---- F6: lessons in order (student) ----
export const openLesson = async (req, res) => {
  try {
    res.json(await progressService.openLesson(req.params.id, req.user));
  } catch (err) {
    handleError(res, err);
  }
};

export const completeLesson = async (req, res) => {
  try {
    res.json(await progressService.completeLesson(req.params.id, req.user));
  } catch (err) {
    handleError(res, err);
  }
};

export const getCompletedLessons = async (req, res) => {
  try {
    res.json(await progressService.listCompletedLessonIds(req.params.courseId, req.user));
  } catch (err) {
    handleError(res, err);
  }
};
