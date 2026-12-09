import api from "./axios";

// F5: enrollment
export const enrollInCourse = async (courseId) => {
  const { data } = await api.post("/enrollments", { courseId });
  return data.enrollment;
};

export const fetchMyEnrollments = async () => {
  const { data } = await api.get("/enrollments/mine");
  return data;
};

// F6: lessons in order
export const openLesson = async (lessonId) => {
  const { data } = await api.get(`/lessons/${lessonId}`);
  return data;
};

export const completeLesson = async (lessonId) => {
  const { data } = await api.post(`/lessons/${lessonId}/complete`);
  return data;
};

export const fetchCompletedLessons = async (courseId) => {
  const { data } = await api.get(`/courses/${courseId}/progress`);
  return data;
};
