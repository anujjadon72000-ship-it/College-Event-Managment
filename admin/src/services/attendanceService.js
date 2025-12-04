import API from '../utils/API';

// Get all attendance records for admin (for reports)
export const getAdminAttendanceRecords = async () => {
  const res = await API.get('/api/attendance/admin/records');
  return res.data;
};

export default {
  getAdminAttendanceRecords
};