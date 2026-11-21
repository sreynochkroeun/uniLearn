import axiosClient from './axiosClient';

export const userService = {
  getProfile: () => {
    return axiosClient.get('/api/user/profile');
  },

  updateProfile: (data) => {
    return axiosClient.put('/api/user/profile', data);
  },

  changePassword: (data) => {
    return axiosClient.put('/api/user/password', data);
  },

  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient.post('/api/user/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  removeAvatar: () => {
    return axiosClient.delete('/api/user/avatar');
  },
};
