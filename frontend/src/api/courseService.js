import axiosClient from './axiosClient';

export const courseService = {
  // Public / Student
  getPublishedCourses: (search = '') => {
    return axiosClient.get('/api/courses', { params: { search } });
  },

  getCourseById: (id) => {
    return axiosClient.get(`/api/courses/${id}`);
  },

  // Teacher / Admin
  getTeacherCourses: () => {
    return axiosClient.get('/api/teacher/courses');
  },

  createCourse: (data) => {
    return axiosClient.post('/api/teacher/courses', data);
  },

  updateCourse: (id, data) => {
    return axiosClient.put(`/api/teacher/courses/${id}`, data);
  },

  addModule: (courseId, moduleData) => {
    return axiosClient.post(`/api/teacher/courses/${courseId}/modules`, moduleData);
  },

  updateModule: (courseId, moduleId, moduleData) => {
    return axiosClient.put(`/api/teacher/courses/${courseId}/modules/${moduleId}`, moduleData);
  },

  deleteModule: (courseId, moduleId) => {
    return axiosClient.delete(`/api/teacher/courses/${courseId}/modules/${moduleId}`);
  },

  deleteMaterial: (courseId, moduleId, materialId) => {
    return axiosClient.delete(
      `/api/teacher/courses/${courseId}/modules/${moduleId}/materials/${materialId}`
    );
  },

  deleteQuiz: (courseId, moduleId, quizId) => {
    return axiosClient.delete(
      `/api/teacher/courses/${courseId}/modules/${moduleId}/quizzes/${quizId}`
    );
  },

  uploadMaterial: (courseId, moduleId, file, title) => {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);

    return axiosClient.post(
      `/api/teacher/courses/${courseId}/modules/${moduleId}/material`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
  },

  addQuiz: (courseId, moduleId, quizData) => {
    return axiosClient.post(`/api/teacher/courses/${courseId}/modules/${moduleId}/quiz`, quizData);
  },

  togglePublish: (courseId) => {
    return axiosClient.put(`/api/teacher/courses/${courseId}/publish`);
  },

  deleteCourse: (courseId) => {
    return axiosClient.delete(`/api/teacher/courses/${courseId}`);
  },

  // Course Teaching Team
  getAvailableFaculty: () => {
    return axiosClient.get('/api/teacher/courses/faculty');
  },

  addInstructor: (courseId, instructorId) => {
    return axiosClient.post(`/api/teacher/courses/${courseId}/instructors`, { instructorId });
  },

  removeInstructor: (courseId, instructorId) => {
    return axiosClient.delete(`/api/teacher/courses/${courseId}/instructors/${instructorId}`);
  },

  // Student Enrollment & Learning
  enrollInCourse: (courseId) => {
    return axiosClient.post(`/api/student/courses/${courseId}/enroll`);
  },

  getMyEnrollments: () => {
    return axiosClient.get('/api/student/enrollments');
  },

  getCourseProgress: (courseId) => {
    return axiosClient.get(`/api/student/courses/${courseId}/progress`);
  },

  markMaterialRead: (courseId, materialId) => {
    return axiosClient.post(`/api/student/courses/${courseId}/materials/${materialId}/read`);
  },

  submitQuiz: (courseId, quizId, answers) => {
    return axiosClient.post(`/api/student/courses/${courseId}/quizzes/${quizId}/submit`, {
      answers,
    });
  },
};
