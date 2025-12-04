import React, { useEffect, useState } from 'react';
import { getMyRegistrations, cancelRegistration, deleteCancelledRegistration } from '../../services/registrationService';
import toast from 'react-hot-toast';
import { Calendar, MapPin, Clock, Users, CheckCircle, XCircle, AlertCircle, Ticket, Trash2, RefreshCw, Eye, X, Award, Info } from 'lucide-react';

const MyEvents = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true); // Start with loading state
  const [filter, setFilter] = useState('all'); // all, upcoming, past, cancelled
  const [cancellingId, setCancellingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchMyRegistrations();
  }, []);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && showDetailsModal) {
        setShowDetailsModal(false);
      }
    };

    if (showDetailsModal) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [showDetailsModal]);

  const fetchMyRegistrations = async () => {
    setLoading(true);
    try {
      const response = await getMyRegistrations();
      console.log('📅 [MY EVENTS] Raw response from API:', response);
      
      // Validate response structure
      if (!response || typeof response !== 'object') {
        console.error('Invalid response structure from API');
        setRegistrations([]);
        return;
      }
      
      const registrations = Array.isArray(response) ? response : response.registrations || [];
      console.log('📅 [MY EVENTS] Processed registrations:', registrations);
      
      // Log each event's time details
      if (registrations && registrations.length > 0) {
        registrations.forEach((reg, index) => {
          if (reg && reg.event) {
            console.log(`📅 [MY EVENTS] Event ${index + 1}:`, {
              title: reg.event.title,
              date: reg.event.date,
              time: reg.event.time,
              timeType: typeof reg.event.time,
              timeValue: JSON.stringify(reg.event.time)
            });
          }
        });
      }
      
      // Filter out any invalid registrations
      const validRegistrations = registrations.filter(reg => reg && reg.event);
      setRegistrations(validRegistrations);
    } catch (err) {
      console.error('Failed to fetch my registrations', err);
      toast.error('Could not load your events');
      setRegistrations([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  // Handle opening details modal
  const handleViewDetails = (event, registration) => {
    setSelectedEvent({ ...event, registration });
    setShowDetailsModal(true);
  };

  // Handle event cancellation - permanently deletes from database
  const handleCancelRegistration = async (registrationId) => {
    if (!window.confirm('Are you sure you want to cancel this registration? This action cannot be undone.')) return;

    setCancellingId(registrationId);

    try {
      // Permanently delete from database
      await cancelRegistration(registrationId);

      // Remove the registration from the list completely
      setRegistrations(prev =>
        prev.filter(reg => reg._id !== registrationId)
      );

      toast.success('Registration cancelled and deleted successfully!');
    } catch (err) {
      console.error('Error cancelling registration:', err);
      toast.error(err.response?.data?.message || 'Failed to cancel registration');
    } finally {
      setCancellingId(null);
    }
  };

  // Handle permanent deletion of cancelled registration (legacy function - now using cancelRegistration)
  const handleDeleteCancelled = async (registrationId) => {
    if (!window.confirm('Are you sure you want to permanently delete this cancelled registration? This action cannot be undone.')) return;

    setDeletingId(registrationId);

    try {
      await deleteCancelledRegistration(registrationId);

      // Remove the registration from the list
      setRegistrations(prev =>
        prev.filter(reg => reg._id !== registrationId)
      );

      toast.success('Registration permanently deleted!');
    } catch (err) {
      console.error('Error deleting registration:', err);
      toast.error(err.response?.data?.message || 'Failed to delete registration');
    } finally {
      setDeletingId(null);
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchMyRegistrations();
    toast.success('Events refreshed!');
  };

  // Helper function to determine event status
  const getEventStatus = (event, registration) => {
    const now = new Date();
    let eventDateTime;
    
    console.log('🔍 [EVENT STATUS] Processing event:', {
      title: event.title,
      date: event.date,
      time: event.time,
      dateType: typeof event.date,
      timeType: typeof event.time
    });
    
    // Validate that event and event.date exist
    if (!event || !event.date) {
      return { status: 'unknown', label: 'Unknown', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: AlertCircle };
    }
    
    // Create a proper Date object from the event date
    const eventDateObj = new Date(event.date);
    
    // Check if the date is valid
    if (isNaN(eventDateObj.getTime())) {
      return { status: 'unknown', label: 'Invalid Date', color: 'text-red-600', bgColor: 'bg-red-100', icon: XCircle };
    }
    
    if (event.time && event.time !== 'Time not specified' && event.time.trim() !== '') {
      // If we have a specific time, combine it with the date
      const dateStr = eventDateObj.toISOString().split('T')[0]; // Get date part only
      
      // Handle different time formats
      let timeStr = event.time.trim();
      
      // Ensure time is in a valid format (HH:MM)
      if (timeStr.includes(':')) {
        // Make sure the time has seconds, if not add ":00"
        if ((timeStr.match(/:/g) || []).length === 1) {
          timeStr += ":00";
        }
        eventDateTime = new Date(`${dateStr}T${timeStr}`);
      } else {
        // If time doesn't include colon, try to parse it
        eventDateTime = new Date(event.date);
      }
      
      // If the constructed date is invalid, fallback to the event date
      if (isNaN(eventDateTime.getTime())) {
        eventDateTime = eventDateObj;
      }
    } else {
      // If no time specified, use the date as-is
      eventDateTime = eventDateObj;
    }
    
    console.log('📅 [EVENT STATUS] Computed eventDateTime:', eventDateTime.toISOString());
    
    // For ongoing events, we'll consider a 2-hour window
    const eventEndTime = new Date(eventDateTime.getTime() + (2 * 60 * 60 * 1000)); // 2 hours duration

    if (eventDateTime > now) {
      return { status: 'upcoming', label: 'Upcoming', color: 'text-green-600', bgColor: 'bg-green-100', icon: Calendar };
    } else if (eventDateTime <= now && now <= eventEndTime) {
      return { status: 'ongoing', label: 'Ongoing', color: 'text-blue-600', bgColor: 'bg-blue-100', icon: AlertCircle };
    } else {
      return { status: 'past', label: 'Completed', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: CheckCircle };
    }
  };

  // Filter events based on selected filter
  const filteredRegistrations = registrations.filter(reg => {
    if (filter === 'all') return true;
    const eventStatus = getEventStatus(reg.event, reg);
    return eventStatus.status === filter;
  });

  // Get counts for each status
  const statusCounts = {
    all: registrations.length,
    upcoming: registrations.filter(reg => getEventStatus(reg.event, reg).status === 'upcoming').length,
    past: registrations.filter(reg => getEventStatus(reg.event, reg).status === 'past').length,
    ongoing: registrations.filter(reg => getEventStatus(reg.event, reg).status === 'ongoing').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-600">Loading your events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Ticket className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">My Events</h1>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
        <p className="text-gray-600">Track and manage your event registrations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Events</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.all}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Ticket className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming</p>
              <p className="text-2xl font-bold text-green-600">{statusCounts.upcoming}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-600">{statusCounts.past}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ongoing</p>
              <p className="text-2xl font-bold text-blue-600">{statusCounts.ongoing}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <AlertCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'all', label: 'All Events', count: statusCounts.all },
              { key: 'upcoming', label: 'Upcoming', count: statusCounts.upcoming },
              { key: 'ongoing', label: 'Ongoing', count: statusCounts.ongoing },
              { key: 'past', label: 'Completed', count: statusCounts.past },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${filter === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Events List */}
      {filteredRegistrations.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Ticket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {filter === 'all' ? 'No events found' : `No ${filter} events`}
          </h3>
          <p className="text-gray-600">
            {filter === 'all'
              ? "You haven't registered for any events yet."
              : `You don't have any ${filter} events.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRegistrations.map((registration, index) => {
            // Validate registration and event data
            if (!registration || !registration.event) {
              return (
                <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="text-center text-red-500">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                    <p>Invalid registration data</p>
                  </div>
                </div>
              );
            }
            
            const event = registration.event;
            const eventDate = new Date(event.date);
            const statusInfo = getEventStatus(event, registration);
            const StatusIcon = statusInfo.icon;

            return (
              <div
                key={registration._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="text-xl font-semibold text-gray-900">{event.title || 'Untitled Event'}</h3>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusInfo.bgColor} ${statusInfo.color}`}>
                          <StatusIcon className="w-4 h-4 mr-1" />
                          {statusInfo.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Calendar className="w-5 h-5" />
                          <span>{event.date ? new Date(event.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          }) : 'Date not specified'}</span>
                        </div>

                        <div className="flex items-center space-x-2 text-gray-600">
                          <Clock className="w-5 h-5" />
                          <span>
                            {event.time && event.time.trim() !== '' && event.time !== 'Time not specified' 
                              ? event.time 
                              : 'Time not specified'
                            }
                          </span>
                        </div>

                        <div className="flex items-center space-x-2 text-gray-600">
                          <MapPin className="w-5 h-5" />
                          <span>{event.location || 'Location not specified'}</span>
                        </div>
                      </div>

                      {event.description && (
                        <p className="text-gray-600 mb-4 line-clamp-2">{event.description}</p>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>Registered on {registration.createdAt ? new Date(registration.createdAt).toLocaleDateString() : 'Date not available'}</span>
                          {event.maxParticipants && (
                            <div className="flex items-center space-x-1">
                              <Users className="w-4 h-4" />
                              <span>Max: {event.maxParticipants}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleViewDetails(event, registration)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center space-x-1"
                          >
                            <Eye className="w-4 h-4" />
                            <span>View Details</span>
                          </button>

                          {statusInfo.status === 'upcoming' && (
                            <button
                              onClick={() => handleCancelRegistration(registration._id)}
                              disabled={cancellingId === registration._id}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
                            >
                              {cancellingId === registration._id ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  <span>Cancelling...</span>
                                </>
                              ) : (
                                <>
                                  <Trash2 className="w-4 h-4" />
                                  <span>Cancel</span>
                                </>
                              )}
                            </button>
                          )}

                          {statusInfo.status === 'past' && (
                            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium flex items-center space-x-1">
                              <Award className="w-4 h-4" />
                              <span>Certificate</span>
                            </button>
                          )}


                          {statusInfo.status === 'ongoing' && (
                            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                              Join Event
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Event Details Modal */}
      {showDetailsModal && selectedEvent && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowDetailsModal(false)}
        >
          <div 
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-2xl font-bold text-gray-900">Event Details</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-3 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors group border border-gray-200 hover:border-red-300"
                title="Close modal"
              >
                <X className="w-7 h-7 text-gray-600 group-hover:text-red-600" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4">
              {/* Event Title and Status */}
              <div className="mb-4">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedEvent.title || 'Untitled Event'}</h3>
                <div className="flex items-center space-x-3">
                  {(() => {
                    const statusInfo = getEventStatus(selectedEvent, selectedEvent.registration);
                    const StatusIcon = statusInfo.icon;
                    return (
                      <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${statusInfo.bgColor} ${statusInfo.color}`}>
                        <StatusIcon className="w-4 h-4 mr-2" />
                        {statusInfo.label}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Event Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <Calendar className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Date</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {selectedEvent.date ? new Date(selectedEvent.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        }) : 'Date not specified'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <Clock className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Time</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {selectedEvent.time && selectedEvent.time.trim() !== '' && selectedEvent.time !== 'Time not specified' 
                          ? selectedEvent.time 
                          : 'Time not specified'
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <MapPin className="w-6 h-6 text-red-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Location</p>
                      <p className="text-lg font-semibold text-gray-900">{selectedEvent.location}</p>
                    </div>
                  </div>

                  {selectedEvent.maxParticipants && (
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                      <Users className="w-6 h-6 text-purple-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Max Participants</p>
                        <p className="text-lg font-semibold text-gray-900">{selectedEvent.maxParticipants}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Event Description */}
              {selectedEvent.description && (
                <div className="mb-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
                    <Info className="w-5 h-5 mr-2 text-blue-600" />
                    Description
                  </h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700 leading-relaxed">{selectedEvent.description}</p>
                  </div>
                </div>
              )}

              {/* Registration Info */}
              <div className="bg-blue-50 rounded-lg p-3 mb-4">
                <h4 className="text-lg font-semibold text-blue-900 mb-2">Registration Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-blue-700 font-medium">Registration Date:</p>
                    <p className="text-blue-800">
                      {selectedEvent.registration.createdAt ? new Date(selectedEvent.registration.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 'Date not available'}
                    </p>
                  </div>
                  <div>
                    <p className="text-blue-700 font-medium">Registration ID:</p>
                    <p className="text-blue-800 font-mono">{selectedEvent.registration._id}</p>
                  </div>
                </div>
              </div>

              {/* Additional Event Info */}
              {(selectedEvent.organizer || selectedEvent.category) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {selectedEvent.organizer && (
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Organizer</p>
                      <p className="text-gray-900">{selectedEvent.organizer}</p>
                    </div>
                  )}
                  {selectedEvent.category && (
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Category</p>
                      <p className="text-gray-900">{selectedEvent.category}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Close
                </button>

                {(() => {
                  const statusInfo = getEventStatus(selectedEvent, selectedEvent.registration);

                  if (statusInfo.status === 'upcoming') {
                    return (
                      <button
                        onClick={() => {
                          handleCancelRegistration(selectedEvent.registration._id);
                          setShowDetailsModal(false);
                        }}
                        disabled={cancellingId === selectedEvent.registration._id}
                        className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {cancellingId === selectedEvent.registration._id ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Cancelling...</span>
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4" />
                            <span>Cancel Registration</span>
                          </>
                        )}
                      </button>
                    );
                  }

                  if (statusInfo.status === 'past') {
                    return (
                      <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center space-x-2">
                        <Award className="w-4 h-4" />
                        <span>Download Certificate</span>
                      </button>
                    );
                  }

                  if (statusInfo.status === 'ongoing') {
                    return (
                      <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                        Join Event Now
                      </button>
                    );
                  }


                  return null;
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyEvents;


// canceled event must be dyanamic it also deleted from the database also permanatly 

// for this call cancelled api 

// write code for controller route for backend working 



// also the the show details midal must has cross button to left this window
