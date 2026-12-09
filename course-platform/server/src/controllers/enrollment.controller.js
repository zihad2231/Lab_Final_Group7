import * as enrollmentService from "../services/enrollment.service.js";

const handleError = (res, err) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  return res.status(status).json({ message: err.message || "Internal server error" });
};

export const enrollInCourse = async (req, res) => {
  try {
    const enrollment = await enrollmentService.enrollStudent(req.body?.courseId, req.user);
    res.status(201).json({ enrollment });
  } catch (err) {
    handleError(res, err);
  }
};

export const getMyEnrollments = async (req, res) => {
  try {
    res.json(await enrollmentService.listMyEnrollments(req.user));
  } catch (err) {
    handleError(res, err);
  }
};
