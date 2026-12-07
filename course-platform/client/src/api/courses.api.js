import api from "./axios";

export const fetchStubUsers = async () => {
  const { data } = await api.get("/courses/stub-users");
  return data;
};

export const fetchCourses = async (params = {}) => {
  const { data } = await api.get("/courses", { params });
  return data;
};

export const fetchCourseById = async (courseId) => {
  const { data } = await api.get(`/courses/${courseId}`);
  return data;
};

export const createCourse = async (payload) => {
  const { data } = await api.post("/courses", payload);
  return data;
};

export const updateCourse = async (courseId, payload) => {
  const { data } = await api.put(`/courses/${courseId}`, payload);
  return data;
};

export const deleteCourse = async (courseId) => {
  const { data } = await api.delete(`/courses/${courseId}`);
  return data;
};

export const togglePublishCourse = async (courseId, published) => {
  const { data } = await api.patch(`/courses/${courseId}/publish`, { published });
  return data;
};

export const addLessonToCourse = async (courseId, payload) => {
  const { data } = await api.post(`/courses/${courseId}/lessons`, payload);
  return data;
};

export const updateLesson = async (lessonId, payload) => {
  const { data } = await api.put(`/lessons/${lessonId}`, payload);
  return data;
};

export const deleteLesson = async (lessonId) => {
  const { data } = await api.delete(`/lessons/${lessonId}`);
  return data;
};
