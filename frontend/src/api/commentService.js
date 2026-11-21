import axiosClient from './axiosClient';

export const commentService = {
  getModuleComments: (courseId, moduleId) => {
    return axiosClient.get(`/api/courses/${courseId}/modules/${moduleId}/comments`);
  },

  createComment: (courseId, moduleId, content, weekNumber = 1) => {
    return axiosClient.post(`/api/courses/${courseId}/modules/${moduleId}/comments`, {
      content,
      weekNumber,
    });
  },

  addReply: (courseId, commentId, content) => {
    return axiosClient.post(`/api/courses/${courseId}/comments/${commentId}/replies`, {
      content,
    });
  },

  deleteComment: (courseId, commentId) => {
    return axiosClient.delete(`/api/courses/${courseId}/comments/${commentId}`);
  },

  getCourseInbox: (courseId) => {
    return axiosClient.get(`/api/teacher/courses/${courseId}/inbox`);
  },
};
