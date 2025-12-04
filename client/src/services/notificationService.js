// Admin notification helpers
const getAdminNotifications = async (token, role = 'all') => {
  const res = await axiosInstance.get(`/admin/notifications?role=${role}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

const createAdminNotification = async (payload, token) => {
  const res = await axiosInstance.post('/admin/notifications', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};
// src/services/notificationService.js
import axiosInstance from './axiosInstance';

const getNotifications = async (token) => {
  const res = await axiosInstance.get('/notifications/inbox', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

const createNotification = async (notification, token) => {
  const res = await axiosInstance.post('/notifications', notification, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

const markAllAsRead = async (token) => {
  const res = await axiosInstance.put('/notifications/mark-all-read', {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

const markOneSeen = async (id, token) => {
  const res = await axiosInstance.put(`/notifications/${id}/seen`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

const dispatchNotification = async (payload, token) => {
  const res = await axiosInstance.post('/notifications/dispatch', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

const getRecipientsBySource = async (sourceType, sourceId, token) => {
  const res = await axiosInstance.get(`/notifications/source/${sourceType}/${sourceId}/recipients`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export default {
  getNotifications,
  createNotification,
  markAllAsRead,
  markOneSeen,
  dispatchNotification,
  getRecipientsBySource,
  getAdminNotifications,
  createAdminNotification,
};
