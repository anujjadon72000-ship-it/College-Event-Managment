import axiosInstance from './axiosInstance';

// Get events that are currently happening (for attendance taking)
export const getCurrentEvents = async () => {
  const res = await axiosInstance.get('/attendance/current-events');
  return res.data;
};

// Get participants for a specific event
export const getEventParticipants = async (eventId) => {
  const res = await axiosInstance.get(`/attendance/event/${eventId}/participants`);
  return res.data;
};

// Mark attendance for participants
export const markAttendance = async (eventId, attendanceData) => {
  const res = await axiosInstance.post(`/attendance/event/${eventId}/mark`, attendanceData);
  return res.data;
};

// Get attendance records for an event
export const getEventAttendance = async (eventId) => {
  const res = await axiosInstance.get(`/attendance/event/${eventId}`);
  return res.data;
};

// Get all attendance records for organizer's events
export const getOrganizerAttendanceRecords = async () => {
  const res = await axiosInstance.get('/attendance/organizer/records');
  return res.data;
};

// Finalize attendance for an event
export const finalizeAttendance = async (eventId) => {
  const res = await axiosInstance.put(`/attendance/event/${eventId}/finalize`);
  return res.data;
};

export default {
  getCurrentEvents,
  getEventParticipants,
  markAttendance,
  getEventAttendance,
  getOrganizerAttendanceRecords,
  finalizeAttendance,
};