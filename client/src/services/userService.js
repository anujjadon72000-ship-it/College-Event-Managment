// src/services/userService.js
import axiosInstance from './axiosInstance';

export const getAllUsers = async () => {
  const res = await axiosInstance.get('/users');
  return res.data;
};

export const getUserById = async (id) => {
  const res = await axiosInstance.get(`/users/${id}`);
  return res.data;
};

export const updateUser = async (id, data) => {
  const res = await axiosInstance.put(`/users/${id}`, data);
  return res.data;
};

export const deleteUser = async (id) => {
  const res = await axiosInstance.delete(`/users/${id}`);
  return res.data;
};

// Profile-specific methods
export const getCurrentUserProfile = async () => {
  const res = await axiosInstance.get('/users/profile');
  return res.data;
};

export const updateProfile = async (profileData) => {
  const res = await axiosInstance.put('/users/profile', profileData);
  return res.data;
};

export const changePassword = async (passwordData) => {
  const res = await axiosInstance.put('/users/change-password', passwordData);
  return res.data;
};

export const uploadProfileImage = async (imageFile) => {
  const formData = new FormData();
  formData.append('profileImage', imageFile);
  
  const res = await axiosInstance.post('/users/profile/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
};
