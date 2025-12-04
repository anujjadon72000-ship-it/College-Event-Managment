import axiosInstance from './axiosInstance';

// Register for event
export const registerUserForEvent = async (eventId) => {
  const res = await axiosInstance.post('/registrations', { eventId });
  return res.data;
};

// Get my registrations
export const getMyRegistrations = async () => {
  const res = await axiosInstance.get('/registrations/mine');
  return res.data;
};

// Cancel registration (permanently delete from database)
export const cancelRegistration = async (registrationId) => {
  const res = await axiosInstance.delete(`/registrations/${registrationId}`);
  return res.data;
};

// Permanently delete cancelled registration
export const deleteCancelledRegistration = async (registrationId) => {
  const res = await axiosInstance.delete(`/registrations/${registrationId}/delete`);
  return res.data;
};

// Get participants by organizer
export const getParticipantsByOrganizer = async () => {
  const res = await axiosInstance.get('/registrations/by-organizer');
  return res.data;
};

// Get registrations per event for organizer
export const getRegistrationsPerEvent = async () => {
  const res = await axiosInstance.get('/registrations/registrations-per-event');
  return res.data;
};

// Get monthly registrations for organizer
export const getMonthlyRegistrations = async () => {
  const res = await axiosInstance.get('/registrations/monthly');
  return res.data;
};

// Get recent registrations for organizer
export const getRecentRegistrations = async (limit = 5) => {
  const res = await axiosInstance.get(`/registrations/recent?limit=${limit}`);
  return res.data;
};