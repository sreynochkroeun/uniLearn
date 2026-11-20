import axiosClient from './axiosClient';

export const adminService = {
  getStats: () => {
    return axiosClient.get('/api/admin/stats');
  },

  getAllUsers: (search = '', role = '') => {
    const params = {};
    if (search) params.search = search;
    if (role) params.role = role;
    return axiosClient.get('/api/admin/users', { params });
  },

  createUser: (userData) => {
    return axiosClient.post('/api/admin/users', userData);
  },

  toggleUserStatus: (userId) => {
    return axiosClient.put(`/api/admin/users/${userId}/status`);
  },

  updateUserRole: (userId, role) => {
    return axiosClient.put(`/api/admin/users/${userId}/role`, { role });
  },

  deleteUser: (userId) => {
    return axiosClient.delete(`/api/admin/users/${userId}`);
  },
};
