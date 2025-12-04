import React, { useEffect, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { 
  Clock, 
  Users, 
  CheckCircle, 
  XCircle, 
  Calendar,
  MapPin,
  UserCheck,
  UserX,
  Save,
  RefreshCw
} from 'lucide-react';
import { getCurrentEvents, getEventParticipants, markAttendance, finalizeAttendance } from '../../services/attendanceService';

const ActualEventAttendance = () => {
  const [currentEvents, setCurrentEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [finalizing, setFinalizing] = useState(false);

  // Helper function to check if event is currently happening
  const isEventHappening = (event) => {
    const now = new Date();
    let eventDateTime;
    
    if (event.time && event.time !== 'Time not specified') {
      const dateStr = event.date.split('T')[0];
      eventDateTime = new Date(`${dateStr}T${event.time}`);
      
      if (isNaN(eventDateTime.getTime())) {
        const [hours, minutes] = event.time.split(':');
        eventDateTime = new Date(event.date);
        eventDateTime.setHours(parseInt(hours) || 0, parseInt(minutes) || 0, 0, 0);
      }
    } else {
      eventDateTime = new Date(event.date);
      eventDateTime.setHours(0, 0, 0, 0);
    }
    
    // Event is happening if it's within 30 minutes of start time and up to 4 hours after
    const startTime = new Date(eventDateTime.getTime() - 30 * 60 * 1000); // 30 minutes before
    const endTime = new Date(eventDateTime.getTime() + 4 * 60 * 60 * 1000); // 4 hours after
    
    return now >= startTime && now <= endTime;
  };

  const fetchCurrentEvents = async () => {
    try {
      setLoading(true);
      console.log('🔍 [FRONTEND] Fetching current events...');
      const data = await getCurrentEvents();
      console.log('✅ [FRONTEND] Current events response:', data);
      // Filter events that are actually happening now
      const happeningNow = data.filter(event => isEventHappening(event));
      setCurrentEvents(happeningNow);
      console.log('📅 [FRONTEND] Events happening now:', happeningNow.length);
    } catch (error) {
      console.error('❌ [FRONTEND] Error fetching current events:', error);
      
      let errorMessage = 'Failed to load current events';
      if (error.response?.status === 401) {
        errorMessage = 'Authentication failed. Please login again.';
      } else if (error.response?.status === 403) {
        errorMessage = 'Access denied. Only organizers can view attendance.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventParticipants = async (eventId) => {
    try {
      const data = await getEventParticipants(eventId);
      setParticipants(data);
      
      // Initialize attendance state
      const initialAttendance = {};
      data.forEach(participant => {
        initialAttendance[participant._id] = participant.attendance || 'absent';
      });
      setAttendance(initialAttendance);
    } catch (error) {
      console.error('Error fetching participants:', error);
      toast.error('Failed to load participants');
    }
  };

  const handleEventSelect = (event) => {
    setSelectedEvent(event);
    fetchEventParticipants(event._id);
  };

  const handleAttendanceChange = (participantId, status) => {
    setAttendance(prev => ({
      ...prev,
      [participantId]: status
    }));
  };

  const handleSaveAttendance = async () => {
    if (!selectedEvent) return;

    try {
      setSaving(true);
      const attendanceData = Object.entries(attendance).map(([participantId, status]) => ({
        participantId,
        status
      }));

      await markAttendance(selectedEvent._id, { attendance: attendanceData });
      toast.success('Attendance saved successfully!');
      
      // Refresh participants to show updated attendance
      fetchEventParticipants(selectedEvent._id);
    } catch (error) {
      console.error('Error saving attendance:', error);
      toast.error('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const formatDateTime = (dateString, timeString) => {
    const date = new Date(dateString);
    const dateStr = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    
    if (!timeString || timeString === 'Time not specified') {
      return `${dateStr} (Time not specified)`;
    }
    
    return `${dateStr} at ${timeString}`;
  };

  const getAttendanceStats = () => {
    const total = participants.length;
    const present = Object.values(attendance).filter(status => status === 'present').length;
    const absent = total - present;
    
    return { total, present, absent };
  };

  useEffect(() => {
    fetchCurrentEvents();
    
    // Refresh every 5 minutes to check for new current events
    const interval = setInterval(fetchCurrentEvents, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 p-6">
      <Toaster position="top-right" />
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <UserCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Actual Event Attendance
              </h1>
              <p className="text-gray-600 mt-1">Take attendance for events happening right now</p>
            </div>
          </div>
          <button
            onClick={fetchCurrentEvents}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh Events</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Events List */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-green-600" />
                Events Happening Now
              </h2>
              
              {currentEvents.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No events happening right now</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Events appear here 30 minutes before start time
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentEvents.map((event) => (
                    <div
                      key={event._id}
                      onClick={() => handleEventSelect(event)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedEvent?._id === event._id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <h3 className="font-medium text-gray-900 mb-2">{event.title}</h3>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          {formatDateTime(event.date, event.time)}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          {event.location}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Attendance Taking Panel */}
          <div className="lg:col-span-2">
            {selectedEvent ? (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">{selectedEvent.title}</h2>
                    <p className="text-gray-600">{formatDateTime(selectedEvent.date, selectedEvent.time)}</p>
                  </div>
                  <button
                    onClick={handleSaveAttendance}
                    disabled={saving}
                    className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save Attendance'}</span>
                  </button>
                </div>

                {/* Attendance Stats */}
                {participants.length > 0 && (
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                      <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-blue-900">{getAttendanceStats().total}</div>
                      <div className="text-sm text-blue-700">Total</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4 text-center">
                      <UserCheck className="w-6 h-6 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-green-900">{getAttendanceStats().present}</div>
                      <div className="text-sm text-green-700">Present</div>
                    </div>
                    <div className="bg-red-50 rounded-lg p-4 text-center">
                      <UserX className="w-6 h-6 text-red-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-red-900">{getAttendanceStats().absent}</div>
                      <div className="text-sm text-red-700">Absent</div>
                    </div>
                  </div>
                )}

                {/* Participants List */}
                <div className="space-y-3">
                  {participants.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No participants registered for this event</p>
                    </div>
                  ) : (
                    participants.map((participant) => (
                      <div
                        key={participant._id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 font-medium">
                              {participant.user?.name?.charAt(0)?.toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{participant.user?.name}</p>
                            <p className="text-sm text-gray-500">{participant.user?.email}</p>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleAttendanceChange(participant._id, 'present')}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                              attendance[participant._id] === 'present'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-green-100'
                            }`}
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Present</span>
                          </button>
                          <button
                            onClick={() => handleAttendanceChange(participant._id, 'absent')}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                              attendance[participant._id] === 'absent'
                                ? 'bg-red-600 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-red-100'
                            }`}
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Absent</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 p-6">
                <div className="text-center py-12">
                  <UserCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Event</h3>
                  <p className="text-gray-500">Choose an event from the left panel to take attendance</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActualEventAttendance;