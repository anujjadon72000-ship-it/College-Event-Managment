import React, { useEffect, useState } from 'react';
import { getApprovedEvents, getEventById } from '../../services/eventService'; // Use approved events only
import { getMyRegistrations, registerUserForEvent } from '../../services/registrationService';
import { getEventRecommendations, trackUserInteraction } from '../../services/recommendationService';
import { toast } from 'react-toastify';
import '../../styles/UpcomingEvents.css';
import RecommendationTest from '../../components/RecommendationTest';

const UpcomingEvents = () => {
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const token = localStorage.getItem('token');
  const [registeredIds, setRegisteredIds] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  // Fetch registered events
  const fetchRegisteredEvents = async () => {
    if (!token) {
      setRegisteredEvents([]);
      setRegisteredIds([]);
      return;
    }
    try {
      const { registrations } = await getMyRegistrations();
      const regEvents = registrations.map(r => r.event || r.eventId)
        .filter(Boolean);
      setRegisteredEvents(regEvents);
      setRegisteredIds(regEvents.map(ev => ev._id?.toString()));
    } catch (err) {
      console.error('Failed to fetch registrations', err);
      toast.error('Failed to load registered events');
    }
  };

  // Fetch all approved events
  const fetchEvents = async () => {
    try {
      console.log('🔍 [EVENTS] Fetching all approved events...');
      const events = await getApprovedEvents(); // Only get approved events
      console.log('📅 [EVENTS] Raw events from API:', events.length, 'events');
      
      const now = new Date();
      console.log('🕰️ [EVENTS] Current time:', now.toISOString());
      
      // Process events with proper date-time handling
      const processedEvents = events.map(event => {
        console.log('📅 [EVENT PROCESSING] Processing:', {
          title: event.title,
          date: event.date,
          time: event.time,
          dateType: typeof event.date,
          timeType: typeof event.time
        });
        
        // Combine date and time properly
        let eventDateTime;
        
        if (event.time && event.time.trim() !== '' && event.time !== 'Time not specified') {
          // If we have a specific time, combine it with the date
          const eventDate = new Date(event.date);
          const dateStr = eventDate.toISOString().split('T')[0]; // Get date part only
          
          // Handle different time formats
          let timeStr = event.time.trim();
          
          // Try to create combined datetime
          eventDateTime = new Date(`${dateStr}T${timeStr}`);
          
          // If time doesn't include seconds, try different format
          if (isNaN(eventDateTime.getTime())) {
            // Try parsing time in HH:MM format
            const timeParts = timeStr.split(':');
            if (timeParts.length >= 2) {
              const hours = parseInt(timeParts[0]) || 0;
              const minutes = parseInt(timeParts[1]) || 0;
              
              eventDateTime = new Date(event.date);
              eventDateTime.setHours(hours, minutes, 0, 0);
            } else {
              // Fallback to end of day if time is invalid
              eventDateTime = new Date(event.date);
              eventDateTime.setHours(23, 59, 59, 999);
            }
          }
        } else {
          // If no time specified, use the date as-is but set to end of day for better filtering
          eventDateTime = new Date(event.date);
          eventDateTime.setHours(23, 59, 59, 999); // Set to end of day
        }
        
        // Fallback to original date if datetime creation failed
        if (isNaN(eventDateTime.getTime())) {
          eventDateTime = new Date(event.date);
          eventDateTime.setHours(23, 59, 59, 999);
        }
        
        const isUpcoming = eventDateTime >= now;
        
        console.log('📅 [EVENT RESULT]', {
          title: event.title,
          originalDate: event.date,
          time: event.time,
          computedDateTime: eventDateTime.toISOString(),
          isUpcoming,
          timeUntilEvent: Math.round((eventDateTime - now) / (1000 * 60 * 60)) + ' hours'
        });
        
        return {
          ...event,
          eventDateTime,
          displayTime: event.time && event.time.trim() !== '' && event.time !== 'Time not specified' 
            ? event.time 
            : 'Time not specified'
        };
      });
      
      // Filter upcoming and past events based on complete date-time
      const upcoming = processedEvents.filter(ev => ev.eventDateTime >= now);
      const past = processedEvents.filter(ev => ev.eventDateTime < now);
      
      console.log('⬆️ [EVENTS] Upcoming events:', upcoming.length);
      upcoming.forEach(e => console.log('  →', e.title, '@', e.eventDateTime.toISOString()));
      
      console.log('⬇️ [EVENTS] Past events:', past.length);
      past.forEach(e => console.log('  →', e.title, '@', e.eventDateTime.toISOString()));
      
      setUpcomingEvents(upcoming);
      setPastEvents(past);
      
    } catch (err) {
      console.error('❌ [EVENTS] Failed to fetch events:', err);
      toast.error('Failed to load events');
    }
  };

  // Initial load
  useEffect(() => {
    fetchEvents();
    fetchRegisteredEvents();
  }, [token]);

  // Register handler
  const handleRegister = async (eventId) => {
    if (!token) {
      toast.error('Please login to register');
      return;
    }
    try {
      const res = await registerUserForEvent(eventId);
      toast.success(res.message || 'Registered successfully');
      await fetchRegisteredEvents();

      // Track interaction for ML model
      await trackUserInteraction({
        action: 'register',
        eventId,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error('Register error', err);
      toast.error(err?.response?.data?.message || 'Registration failed');
    }
  };

  // Show event details and load recommendations
  const handleShowEvent = async (eventId) => {
    try {
      const eventData = await getEventById(eventId);
      setSelectedEvent(eventData.event || eventData);

      // Track view interaction (don't block on this)
      try {
        await trackUserInteraction({
          action: 'view',
          eventId,
          timestamp: new Date().toISOString()
        });
      } catch (trackErr) {
        console.warn('Failed to track interaction:', trackErr);
      }

      // Load recommendations
      setLoadingRecommendations(true);
      console.log('Loading recommendations for event:', eventId);

      try {
        if (token) {
          // Try AI recommendations first
          const recData = await getEventRecommendations(eventId, 3);
          console.log('AI Recommendations received:', recData);
          setRecommendations(recData.recommendations || []);
        } else {
          console.log('No token, using fallback recommendations');
          // Fallback: show other upcoming events if not logged in
          const fallbackRecs = upcomingEvents
            .filter(ev => ev._id !== eventId)
            .slice(0, 3);
          setRecommendations(fallbackRecs);
        }
      } catch (recErr) {
        console.error('Failed to load AI recommendations, using fallback:', recErr);
        // Fallback: show other events from same category or random events
        const currentEvent = upcomingEvents.find(ev => ev._id === eventId);
        let fallbackRecs = [];

        if (currentEvent) {
          // Try same category first
          fallbackRecs = upcomingEvents.filter(ev =>
            ev._id !== eventId && ev.category === currentEvent.category
          ).slice(0, 3);

          // If not enough, add random events
          if (fallbackRecs.length < 3) {
            const additionalEvents = upcomingEvents
              .filter(ev => ev._id !== eventId && !fallbackRecs.includes(ev))
              .slice(0, 3 - fallbackRecs.length);
            fallbackRecs = [...fallbackRecs, ...additionalEvents];
          }
        } else {
          // Just show random other events
          fallbackRecs = upcomingEvents
            .filter(ev => ev._id !== eventId)
            .slice(0, 3);
        }

        setRecommendations(fallbackRecs);
      } finally {
        setLoadingRecommendations(false);
      }
    } catch (err) {
      console.error('Failed to fetch event details', err);
      toast.error('Failed to load event details');
    }
  };

  // Handle modal scroll prevention
  useEffect(() => {
    if (selectedEvent) {
      // Prevent background scroll when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      // Restore scroll when modal is closed
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedEvent]);

  const closeEventDetails = () => {
    setSelectedEvent(null);
    setRecommendations([]);
  };

  const EventCard = ({ ev, isPast, showActions = true }) => {
    const isRegistered = registeredIds.includes(ev._id?.toString());

    return (
      <div className="bg-white shadow-lg rounded-xl overflow-hidden border hover:shadow-2xl transition-all duration-300">
        <div className="p-5">
          <h3 className="text-xl font-semibold text-gray-800">{ev.title}</h3>
          <p className="text-gray-600 mt-1">{ev.location}</p>
          <p className="text-sm text-gray-500">
            {new Date(ev.date).toLocaleDateString()}
            {ev.displayTime && ev.displayTime !== 'Time not specified' ? ` at ${ev.displayTime}` : ' (Time not specified)'}
          </p>
          <p className="text-gray-700 mt-2 line-clamp-3">{ev.description}</p>

          {showActions && (
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => handleShowEvent(ev._id)}
                className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
              >
                Show Event
              </button>
              {!isPast && (
                <button
                  onClick={() => !isRegistered && handleRegister(ev._id)}
                  disabled={isRegistered}
                  className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${isRegistered
                    ? 'bg-green-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                >
                  {isRegistered ? 'Registered' : 'Register'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const EventDetailsModal = () => {
    if (!selectedEvent) return null;

    const handleBackdropClick = (e) => {
      if (e.target === e.currentTarget) {
        closeEventDetails();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeEventDetails();
      }
    };

    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-70 modal-overlay z-50 overflow-hidden"
        onClick={handleBackdropClick}
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >
        <div className="bg-white w-full h-full flex flex-col modal-content">
          {/* Fixed Header */}
          <div className="flex justify-between items-center p-8 border-b border-gray-200 bg-white sticky top-0 z-10 shadow-sm">
            <div className="flex-1 pr-6">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{selectedEvent.title}</h1>
              <div className="flex items-center text-lg text-gray-600">
                <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {selectedEvent.location}
              </div>
            </div>
            <button
              onClick={closeEventDetails}
              className="flex-shrink-0 p-3 hover:bg-gray-100 rounded-full transition-colors duration-200 group"
              aria-label="Close modal"
            >
              <svg className="h-8 w-8 text-gray-400 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar bg-gray-50">
            <div className="max-w-7xl mx-auto p-8 space-y-10">



              {/* Event Details Grid */}
              <div className="grid xl:grid-cols-4 gap-10">
                {/* Event Information */}
                <div className="xl:col-span-3 space-y-8">
                  <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
                    <h3 className="text-2xl font-bold mb-6 flex items-center">
                      <svg className="h-6 w-6 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Event Information
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="flex items-center p-5 bg-gray-50 rounded-xl border border-gray-200">
                        <svg className="h-6 w-6 text-blue-500 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m6-10v10m-6-4h6" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Date & Time</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {new Date(selectedEvent.date).toLocaleDateString()}
                            {selectedEvent.time && selectedEvent.time.trim() !== '' && selectedEvent.time !== 'Time not specified' 
                              ? ` at ${selectedEvent.time}` 
                              : selectedEvent.displayTime && selectedEvent.displayTime !== 'Time not specified'
                                ? ` at ${selectedEvent.displayTime}`
                                : ' (Time not specified)'
                            }
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center p-5 bg-gray-50 rounded-xl border border-gray-200">
                        <svg className="h-6 w-6 text-green-500 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Location</p>
                          <p className="text-lg font-semibold text-gray-900">{selectedEvent.location}</p>
                        </div>
                      </div>
                      <div className="flex items-center p-5 bg-gray-50 rounded-xl border border-gray-200">
                        <svg className="h-6 w-6 text-purple-500 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Category</p>
                          <p className="text-lg font-semibold text-gray-900">{selectedEvent.category}</p>
                        </div>
                      </div>
                      {selectedEvent.capacity && (
                        <div className="flex items-center p-5 bg-gray-50 rounded-xl border border-gray-200">
                          <svg className="h-6 w-6 text-orange-500 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          <div>
                            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Capacity</p>
                            <p className="text-lg font-semibold text-gray-900">{selectedEvent.capacity} people</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
                    <h3 className="text-2xl font-bold mb-6 flex items-center">
                      <svg className="h-6 w-6 mr-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Description
                    </h3>
                    <p className="text-lg text-gray-700 leading-relaxed">{selectedEvent.description}</p>
                  </div>
                </div>

                {/* Action Panel */}
                <div className="space-y-8">
                  {new Date(selectedEvent.date) >= new Date() && (
                    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8 border-2 border-blue-200 shadow-lg">
                      <h4 className="text-xl font-bold text-gray-900 mb-6">Ready to Join?</h4>
                      <button
                        onClick={() => handleRegister(selectedEvent._id)}
                        disabled={registeredIds.includes(selectedEvent._id?.toString())}
                        className={`w-full py-4 px-6 rounded-xl text-lg font-semibold transition-all duration-200 transform hover:scale-105 active:scale-95 ${registeredIds.includes(selectedEvent._id?.toString())
                          ? 'bg-green-500 text-white cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                          }`}
                      >
                        {registeredIds.includes(selectedEvent._id?.toString()) ? (
                          <div className="flex items-center justify-center">
                            <svg className="h-6 w-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Already Registered
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <svg className="h-6 w-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Register for Event
                          </div>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Quick Info */}
                  <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
                    <h4 className="text-xl font-bold text-gray-900 mb-6">Quick Info</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center py-3 border-b border-gray-100">
                        <span className="text-gray-600 font-medium">Event Type:</span>
                        <span className="font-semibold text-gray-900">{selectedEvent.category}</span>
                      </div>
                      <div className="flex justify-between items-center py-3">
                        <span className="text-gray-600 font-medium">Status:</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          new Date(selectedEvent.date) >= new Date() 
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {new Date(selectedEvent.date) >= new Date() ? 'Upcoming' : 'Past Event'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Recommendations */}
              <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
                <div className="flex items-center mb-8">
                  <svg className="h-8 w-8 text-purple-600 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      Recommended Events
                    </h3>
                    <p className="text-lg text-gray-600 mt-1">
                      {token ? 'AI-powered recommendations based on your preferences' : 'Similar events you might like'}
                    </p>
                  </div>
                </div>

                {loadingRecommendations ? (
                  <div className="flex items-center justify-center py-16 bg-gray-50 rounded-2xl">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-6"></div>
                      <p className="text-xl text-gray-600">Finding perfect events for you...</p>
                    </div>
                  </div>
                ) : recommendations.length > 0 ? (
                  <div className="grid lg:grid-cols-3 gap-8">
                    {recommendations.map(rec => (
                      <div key={rec._id} className="bg-gray-50 border-2 border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl hover:border-purple-300 transition-all duration-300 transform hover:scale-105">
                        <div className="p-6">
                          <h4 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">{rec.title}</h4>
                          <div className="flex items-center text-lg text-gray-600 mb-3">
                            <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            {rec.location}
                          </div>
                          <p className="text-sm text-gray-500 mb-4 font-medium">{new Date(rec.date).toLocaleDateString()}</p>
                          <button
                            onClick={() => handleShowEvent(rec._id)}
                            className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-lg font-semibold transition-colors duration-200"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : upcomingEvents.length <= 1 ? (
                  <div className="text-center py-16 bg-gray-50 rounded-2xl">
                    <svg className="h-20 w-20 text-gray-300 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m6-10v10m-6-4h6" />
                    </svg>
                    <p className="text-xl text-gray-500 mb-3 font-semibold">No other events available</p>
                    <p className="text-lg text-gray-400">Check back later for more exciting events!</p>
                  </div>
                ) : (
                  <div className="text-center py-16 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl border-2 border-blue-200">
                    <svg className="h-20 w-20 text-blue-400 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <p className="text-xl text-gray-600 mb-3 font-semibold">No recommendations available</p>
                    <p className="text-lg text-gray-500">
                      {!token ? 'Login to get personalized recommendations!' : 'Register for more events to improve recommendations.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-10">
      {/* Debug Info (remove in production) */}
      {process.env.NODE_ENV === 'development' && (
        <>
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded text-sm">
            <strong>Debug Info:</strong>
            Upcoming: {upcomingEvents.length},
            Registered: {registeredEvents.length},
            Past: {pastEvents.length},
            Token: {token ? 'Yes' : 'No'}
          </div>
          <RecommendationTest />
        </>
      )}

      {/* Upcoming Events */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Upcoming Events</h2>
        {upcomingEvents.length === 0 ? (
          <p className="text-gray-500">No upcoming events</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map(ev => (
              <EventCard key={ev._id} ev={ev} isPast={false} />
            ))}
          </div>
        )}
      </section>

      {/* Registered Events */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Registered Events</h2>
        {registeredEvents.length === 0 ? (
          <p className="text-gray-500">No registered events</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {registeredEvents.map(ev => (
              <EventCard key={ev._id} ev={ev} isPast={false} />
            ))}
          </div>
        )}
      </section>

      {/* Past Events */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Past Events</h2>
        {pastEvents.length === 0 ? (
          <p className="text-gray-500">No past events</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pastEvents.map(ev => (
              <EventCard key={ev._id} ev={ev} isPast={true} />
            ))}
          </div>
        )}
      </section>

      {/* Event Details Modal */}
      <EventDetailsModal />
    </div>
  );
};

export default UpcomingEvents;