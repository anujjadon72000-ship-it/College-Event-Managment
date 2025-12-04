import React, { useEffect, useState, useContext } from 'react';
import { toast } from 'react-toastify';
import { AdminContext } from '../../context/AdminContext';
import axios from 'axios';
import { Calendar, MapPin, Tag, User, CheckCircle, XCircle, Eye, RefreshCw, FileText } from 'lucide-react';

const EventApproval = () => {
  const { aToken, backendUrl } = useContext(AdminContext);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (aToken) {
      fetchPendingEvents();
    } else {
      toast.error('No admin token found. Please login again.');
      setLoading(false);
    }
  }, [aToken]);

  const fetchPendingEvents = async () => {
    try {
      setLoading(true);
      console.log('Fetching pending events with token:', aToken);
      
      const response = await axios.get(`${backendUrl}/api/events/pending`, {
        headers: {
          Authorization: `Bearer ${aToken}`
        }
      });
      
      console.log('Pending events response:', response.data);
      setPendingEvents(response.data);
    } catch (error) {
      console.error('Error fetching pending events:', error.response?.data || error.message);
      toast.error('Failed to fetch pending events: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (eventId, status) => {
    try {
      console.log(`${status} event ${eventId} with token:`, aToken);
      
      await axios.put(`${backendUrl}/api/events/${eventId}/status`, 
        { status },
        {
          headers: {
            Authorization: `Bearer ${aToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      toast.success(`Event ${status === 'approved' ? 'approved' : 'rejected'} successfully`);
      fetchPendingEvents(); // Refresh the list
    } catch (error) {
      console.error(`Error ${status === 'approved' ? 'approving' : 'rejecting'} event:`, error.response?.data || error.message);
      toast.error(`Failed to ${status === 'approved' ? 'approve' : 'reject'} event: ` + (error.response?.data?.message || error.message));
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const EventDetailsModal = ({ event, isOpen, onClose }) => {
    if (!isOpen || !event) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-start">
              <h2 className="text-2xl font-bold text-gray-900">{event.title}</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {event.image && (
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-48 object-cover rounded-lg"
              />
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-500" />
                <div>
                  <h3 className="font-semibold text-gray-700">Event Date</h3>
                  <p className="text-gray-600">{formatDate(event.date)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-500" />
                <div>
                  <h3 className="font-semibold text-gray-700">Time</h3>
                  <p className="text-gray-600">{event.time || 'Not specified'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-gray-500" />
                <div>
                  <h3 className="font-semibold text-gray-700">Location</h3>
                  <p className="text-gray-600">{event.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-gray-500" />
                <div>
                  <h3 className="font-semibold text-gray-700">Category</h3>
                  <p className="text-gray-600">{event.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-500" />
                <div>
                  <h3 className="font-semibold text-gray-700">Created By</h3>
                  <p className="text-gray-600">{event.createdBy?.name || 'Unknown'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-500" />
                <div>
                  <h3 className="font-semibold text-gray-700">Organizer Email</h3>
                  <p className="text-gray-600">{event.createdBy?.email || 'Unknown'}</p>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Description</h3>
              <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{event.description || 'No description provided'}</p>
            </div>
            
            <div className="flex gap-4 pt-4">
              <button
                onClick={() => {
                  handleApproval(event._id, 'approved');
                  onClose();
                }}
                className="flex-1 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle className="w-5 h-5" />
                Approve Event
              </button>
              <button
                onClick={() => {
                  handleApproval(event._id, 'rejected');
                  onClose();
                }}
                className="flex-1 bg-red-600 text-white px-4 py-2.5 rounded-lg hover:bg-red-700 flex items-center justify-center gap-2 transition-colors"
              >
                <XCircle className="w-5 h-5" />
                Reject Event
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#037c6e] mb-4"></div>
          <p className="text-gray-600">Loading pending events...</p>
        </div>
      </div>
    );
  }

  // Debug info for development
  const showDebugInfo = import.meta.env.DEV;

  return (
    <div className="p-6">
      {showDebugInfo && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="text-sm font-medium text-yellow-800 mb-2">Debug Info:</h3>
          <p className="text-xs text-yellow-700">Backend URL: {backendUrl}</p>
          <p className="text-xs text-yellow-700">Admin Token: {aToken ? 'Present' : 'Missing'}</p>
          <p className="text-xs text-yellow-700">Events Count: {pendingEvents.length}</p>
        </div>
      )}
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#29506e] mb-2">Event Approval</h1>
          <p className="text-gray-600">Review and approve pending events from organizers</p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button
            onClick={fetchPendingEvents}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <div className="bg-yellow-100 px-4 py-2 rounded-lg">
            <span className="text-yellow-800 font-medium">
              {pendingEvents.length} pending events
            </span>
          </div>
        </div>
      </div>

      {pendingEvents.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No pending events</h3>
          <p className="text-gray-500">All events have been reviewed!</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Event Details
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Organizer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pendingEvents.map((event) => (
                  <tr key={event._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-12 w-12">
                          {event.image ? (
                            <img
                              className="h-12 w-12 rounded-lg object-cover"
                              src={event.image}
                              alt={event.title}
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-[#037c6e] to-[#025a52] flex items-center justify-center">
                              <span className="text-white font-bold text-lg">
                                {event.title?.charAt(0)?.toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                            {event.title}
                          </div>
                          <div className="text-sm text-gray-500 max-w-xs truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {event.location}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        {formatDate(event.date)}
                      </div>
                      {event.time && (
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          {event.time}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 flex items-center gap-1">
                        <User className="w-4 h-4 text-gray-500" />
                        {event.createdBy?.name || 'Unknown'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {event.createdBy?.email || ''}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {event.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            setSelectedEvent(event);
                            setShowModal(true);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </button>
                        <button
                          onClick={() => handleApproval(event._id, 'approved')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg text-green-700 bg-green-100 hover:bg-green-200"
                        >
                          <CheckCircle className="w-3 h-3" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleApproval(event._id, 'rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg text-red-700 bg-red-100 hover:bg-red-200"
                        >
                          <XCircle className="w-3 h-3" />
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <EventDetailsModal
        event={selectedEvent}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
};

export default EventApproval;