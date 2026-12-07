import * as courseService from "../services/course.service.js";

const handleError = (res, err) => {
  const status = err.status || 500;
  return res.status(status).json({ message: err.message || "Internal server error" });
};

export const getStubUsers = async (req, res) => {
  try {
    const users = await courseService.listStubUsers();
    res.json(users);
  } catch (err) {
    handleError(res, err);
  }
};

export const getCourses = async (req, res) => {
  try {
    const courses = await courseService.listCourses(req.user, req.query);
    res.json(courses);
  } catch (err) {
    handleError(res, err);
  }
};

export const getCourse = async (req, res) => {
  try {
    const course = await courseService.getCourseById(req.params.id, req.user);
    res.json(course);
  } catch (err) {
    handleError(res, err);
  }
};

export const createCourse = async (req, res) => {
  try {
    const course = await courseService.createCourse(req.body, req.user._id);
    res.status(201).json(course);
  } catch (err) {
    handleError(res, err);
  }
};

export const updateCourse = async (req, res) => {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body, req.user._id);
    res.json(course);
  } catch (err) {
    handleError(res, err);
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const result = await courseService.deleteCourse(req.params.id, req.user._id);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
};

export const togglePublishCourse = async (req, res) => {
  try {
    const course = await courseService.setCoursePublishStatus(
      req.params.id,
      req.body.published,
      req.user._id
    );
    res.json(course);
  } catch (err) {
    handleError(res, err);
  }
};
