import React, { useEffect, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { Download, Calendar, MapPin, Users, Eye, Search, RefreshCw, FileText, UserCheck, UserX } from "lucide-react";
import API from "../../utils/API";
import { getAdminAttendanceRecords } from "../../services/attendanceService"; // Import the new service

export default function Reports() {
  const [events, setEvents] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]); // Add state for attendance data
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showParticipants, setShowParticipants] = useState(false);
  const [activeTab, setActiveTab] = useState('events'); // Add state for active tab

  useEffect(() => {
    fetchCompletedEvents();
    fetchAttendanceData(); // Fetch attendance data on component mount
  }, []);

  const fetchAttendanceData = async () => {
    try {
      const data = await getAdminAttendanceRecords();
      setAttendanceData(data);
    } catch (error) {
      console.error('Error fetching attendance data:', error);
      toast.error('Failed to load attendance data');
    }
  };

  const fetchCompletedEvents = async () => {
    setLoading(true);
    try {
      console.log('📈 [ADMIN] Fetching completed events from database...');
      
      // For admin, we fetch all completed events from all organizers
      const response = await API.get("/api/admin/events");
      
      // Filter only completed events
      const completedEvents = response.data.filter(event => event.isCompleted);
      
      console.log('✅ [DATABASE] Completed events from database:', completedEvents.length);
      
      // Process events with participant data
      const processedEvents = await Promise.all(completedEvents.map(async (event) => {
        // Get participant count for each event
        try {
          const participantResponse = await API.get(`/api/admin/participants/${event._id}`);
          // The API returns an array of participants directly
          const participants = participantResponse.data || [];
          
          return {
            _id: event._id,
            title: event.title || 'Untitled Event',
            description: event.description || 'No description',
            date: event.date,
            time: event.time || 'Time not specified',
            location: event.location || 'Location not specified',
            totalParticipants: participants.length || 0,
            recentParticipants: participants.slice(0, 5) || [], // Get first 5 participants
            image: event.image,
            organizer: event.createdBy // Organizer info (changed from event.organizer to event.createdBy)
          };
        } catch (err) {
          console.error(`Error fetching participants for event ${event._id}:`, err);
          return {
            _id: event._id,
            title: event.title || 'Untitled Event',
            description: event.description || 'No description',
            date: event.date,
            time: event.time || 'Time not specified',
            location: event.location || 'Location not specified',
            totalParticipants: 0,
            recentParticipants: [],
            image: event.image,
            organizer: event.createdBy // Organizer info (changed from event.organizer to event.createdBy)
          };
        }
      }));
      
      setEvents(processedEvents);
      
    } catch (err) {
      console.error('❌ Error fetching completed events:', err);
      
      if (err.response?.status === 401) {
        toast.error("Authentication failed. Please login again.");
      } else if (err.response?.status === 403) {
        toast.error("Access denied. Only admins can view reports.");
      } else {
        const errorMessage = err.response?.data?.message || "Failed to load events";
        toast.error(`Error: ${errorMessage}`);
      }
      
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (eventId, eventTitle) => {
    try {
      toast.loading("Generating PDF report...", { id: "download" });
      
      // Use the same endpoint as organizer but accessible to admin
      const response = await API.get(`/api/reports/event/${eventId}/report`, {
        responseType: "blob",
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${eventTitle.replace(/\s+/g, '_')}_report.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success("Report downloaded successfully!", { id: "download" });
    } catch (err) {
      console.error("Download error:", err);
      const errorMsg = err.response?.data?.message || "Failed to download report";
      toast.error(errorMsg, { id: "download" });
    }
  };

  const handleAttendanceDownload = async (eventId, eventTitle) => {
    try {
      toast.loading("Generating attendance PDF report...", { id: "download-attendance" });
      
      // Use the new endpoint for attendance reports
      const response = await API.get(`/api/reports/event/${eventId}/attendance-report`, {
        responseType: "blob",
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${eventTitle.replace(/\s+/g, '_')}_attendance_report.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success("Attendance report downloaded successfully!", { id: "download-attendance" });
    } catch (err) {
      console.error("Download error:", err);
      const errorMsg = err.response?.data?.message || "Failed to download attendance report";
      toast.error(errorMsg, { id: "download-attendance" });
    }
  };

  const showEventParticipants = async (event) => {
    try {
      // If we don't have participants data, fetch it
      if (!event.recentParticipants || event.recentParticipants.length === 0) {
        const response = await API.get(`/api/admin/participants/${event._id}`);
        // The API returns an array of participants directly
        event.participants = response.data || [];
      } else {
        // Map the recent participants to the correct format
        event.participants = event.recentParticipants.map(p => ({
          name: p.user?.name,
          email: p.user?.email,
          registeredAt: p.createdAt
        }));
      }
      
      setSelectedEvent(event);
      setShowParticipants(true);
    } catch (err) {
      console.error('Error fetching participants:', err);
      toast.error('Failed to load participants');
    }
  };

  const filteredEvents = events.filter(event => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      event.title?.toLowerCase().includes(search) ||
      event.location?.toLowerCase().includes(search) ||
      event.description?.toLowerCase().includes(search) ||
      (event.organizer?.name && event.organizer.name.toLowerCase().includes(search))
    );
  });

  const totalParticipants = events.reduce((sum, event) => sum + (event.totalParticipants || 0), 0);
  const totalEvents = events.length;
  const totalAttendanceRecords = attendanceData.reduce((sum, record) => sum + record.stats.total, 0);
  const totalPresent = attendanceData.reduce((sum, record) => sum + record.stats.present, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Event Reports</h1>
            <p className="text-gray-600 text-lg">View and download detailed reports for completed events</p>
          </div>
          
          <div className="flex gap-4 mt-4 md:mt-0">
            <div className="bg-white rounded-lg px-4 py-3 shadow-sm border">
              <div className="text-sm text-gray-600">Completed Events</div>
              <div className="text-2xl font-bold text-blue-600">{totalEvents}</div>
            </div>
            <div className="bg-white rounded-lg px-4 py-3 shadow-sm border">
              <div className="text-sm text-gray-600">Total Participants</div>
              <div className="text-2xl font-bold text-green-600">{totalParticipants}</div>
            </div>
            {attendanceData.length > 0 && (
              <>
                <div className="bg-white rounded-lg px-4 py-3 shadow-sm border">
                  <div className="text-sm text-gray-600">Attendance Records</div>
                  <div className="text-2xl font-bold text-purple-600">{totalAttendanceRecords}</div>
                </div>
                <div className="bg-white rounded-lg px-4 py-3 shadow-sm border">
                  <div className="text-sm text-gray-600">Total Present</div>
                  <div className="text-2xl font-bold text-orange-600">{totalPresent}</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('events')}
              className={`px-6 py-4 text-sm font-medium ${
                activeTab === 'events'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <FileText className="w-4 h-4 inline mr-2" />
              Event Reports
            </button>
            <button
              onClick={() => setActiveTab('attendance')}
              className={`px-6 py-4 text-sm font-medium ${
                activeTab === 'attendance'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <UserCheck className="w-4 h-4 inline mr-2" />
              Attendance Reports
            </button>
          </div>
          
          {/* Search */}
          <div className="p-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={activeTab === 'events' ? "Search events or organizers..." : "Search attendance records..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => {
                  fetchCompletedEvents();
                  fetchAttendanceData();
                }}
                className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-xl font-semibold text-gray-600">
              {activeTab === 'events' ? 'Loading completed events...' : 'Loading attendance data...'}
            </p>
          </div>
        </div>
      ) : activeTab === 'events' ? (
        // Events Tab Content
        filteredEvents.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? "No events found" : "No completed events"}
          </h3>
          <p className="text-gray-500">
            {searchTerm 
              ? "Try adjusting your search terms" 
              : "Events marked as completed by organizers will appear here."
            }
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Organizer</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Participants</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredEvents.map((event) => (
                  <tr key={event._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{event.title}</div>
                          <div className="text-sm text-gray-500">{event.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {new Date(event.date).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-500">{event.time}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-sm text-gray-900">
                        <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                        {event.location}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {event.organizer?.name || 'Unknown Organizer'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1 text-gray-400" />
                        <span className="text-sm font-medium">{event.totalParticipants}</span>
                        {event.totalParticipants > 0 && (
                          <button
                            onClick={() => showEventParticipants(event)}
                            className="ml-2 text-blue-600 text-xs underline"
                          >
                            View
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleDownload(event._id, event.title)}
                          className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          PDF
                        </button>
                        {event.totalParticipants > 0 && (
                          <button
                            onClick={() => showEventParticipants(event)}
                            className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-700 bg-white border hover:bg-gray-50"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        )
      ) : (
        // Attendance Tab Content
        attendanceData.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <UserCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records found</h3>
            <p className="text-gray-500">
              Attendance records will appear here after organizers take attendance for events.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {attendanceData
              .filter(record => {
                if (!searchTerm) return true;
                const search = searchTerm.toLowerCase();
                return record.event.title?.toLowerCase().includes(search) ||
                       record.event.location?.toLowerCase().includes(search) ||
                       (record.event.createdBy?.name && record.event.createdBy.name.toLowerCase().includes(search));
              })
              .map((record) => (
                <div key={record.event._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold mb-2">{record.event.title}</h3>
                        <div className="flex items-center text-blue-100 text-sm space-x-4">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(record.event.date).toLocaleDateString()}
                            {record.event.time && record.event.time !== 'Time not specified' && (
                              <span className="ml-1">at {record.event.time}</span>
                            )}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {record.event.location}
                          </div>
                          <div className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            Organizer: {record.event.createdBy?.name || 'Unknown'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{record.stats.present}/{record.stats.total}</div>
                        <div className="text-sm text-blue-100">Present/Total</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    {/* Attendance Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="bg-blue-50 rounded-lg p-4 text-center">
                        <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-blue-900">{record.stats.total}</div>
                        <div className="text-sm text-blue-700">Total Registered</div>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4 text-center">
                        <UserCheck className="w-6 h-6 text-green-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-green-900">{record.stats.present}</div>
                        <div className="text-sm text-green-700">Present</div>
                      </div>
                      <div className="bg-red-50 rounded-lg p-4 text-center">
                        <UserX className="w-6 h-6 text-red-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-red-900">{record.stats.absent}</div>
                        <div className="text-sm text-red-700">Absent</div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end mb-6">
                      <button
                        onClick={() => handleAttendanceDownload(record.event._id, record.event.title)}
                        className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Download Attendance Report
                      </button>
                    </div>

                    {/* Attendance Records */}
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Participant</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marked By</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marked At</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {record.attendanceRecords.map((attendance, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <div className="flex items-center">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                    <span className="text-sm font-medium text-blue-600">
                                      {attendance.user?.name?.charAt(0)?.toUpperCase()}
                                    </span>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-gray-900">{attendance.user?.name}</div>
                                    <div className="text-sm text-gray-500">{attendance.user?.email}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  attendance.status === 'present'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {attendance.status === 'present' ? (
                                    <UserCheck className="w-3 h-3 mr-1" />
                                  ) : (
                                    <UserX className="w-3 h-3 mr-1" />
                                  )}
                                  {attendance.status.charAt(0).toUpperCase() + attendance.status.slice(1)}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-500">
                                {attendance.markedBy?.name || 'Unknown Organizer'}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-500">
                                {new Date(attendance.markedAt).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )
      )}

      {/* Participants Modal */}
      {showParticipants && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="bg-blue-600 text-white p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold mb-2">{selectedEvent.title}</h3>
                  <div className="flex items-center text-blue-100 text-sm">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="mr-4">{selectedEvent.location}</span>
                    <Calendar className="w-4 h-4 mr-1" />
                    <span>{new Date(selectedEvent.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowParticipants(false)}
                  className="text-white hover:text-gray-200 text-xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold">Participants ({selectedEvent.totalParticipants})</h4>
                <button
                  onClick={() => handleDownload(selectedEvent._id, selectedEvent.title)}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </button>
              </div>
              
              <div className="max-h-96 overflow-y-auto">
                {selectedEvent.participants && selectedEvent.participants.length > 0 ? (
                  <div className="space-y-2">
                    {selectedEvent.participants.map((participant, index) => (
                      <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-blue-600">
                            {(participant.name || "U").charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">
                            {participant.name || "Unknown"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {participant.email || "No email"}
                          </div>
                        </div>
                        <div className="text-xs text-gray-400">
                          {participant.registeredAt 
                            ? new Date(participant.registeredAt).toLocaleDateString()
                            : "Unknown date"
                          }
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>No participants found for this event</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}