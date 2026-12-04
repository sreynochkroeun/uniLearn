import axiosClient from './axiosClient';

export const aiService = {
  askTutor: (courseId, payload) => {
    return axiosClient.post(`/api/ai/courses/${courseId}/tutor`, payload);
  },
};
