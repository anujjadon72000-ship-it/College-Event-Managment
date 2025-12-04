import React, { useEffect, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import * as eventService from '../../services/eventService';
import { getParticipantsByOrganizer, getRegistrationsPerEvent, getMonthlyRegistrations, getRecentRegistrations } from '../../services/registrationService';
import { useAuthContext } from '../../context/AuthContext';
import { jwtDecode } from "jwt-decode";
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  Plus, 
  Eye, 
  Clock, 
  MapPin, 
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  UserCheck,
  CalendarDays,
  Bell
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuthContext();
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [registrationsPerEvent, setRegistrationsPerEvent] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [happeningNowCount, setHappeningNowCount] = useState(0);

  // Helper function to check if event is happening today
  const isEventToday = (event) => {
    const today = new Date();
    const eventDate = new Date(event.date);
    
    return eventDate.getDate() === today.getDate() &&
           eventDate.getMonth() === today.getMonth() &&
           eventDate.getFullYear() === today.getFullYear();
  };

  // Helper function to check if event is currently happening (within time window)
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

  // Helper function to check if event is upcoming (considers both date and time)
  const isEventUpcoming = (event) => {
    const now = new Date();
    let eventDateTime;
    
    if (event.time && event.time !== 'Time not specified') {
      // If we have a specific time, combine it with the date
      const dateStr = event.date.split('T')[0]; // Get date part only
      eventDateTime = new Date(`${dateStr}T${event.time}`);
      
      // If time doesn't include seconds, try different format
      if (isNaN(eventDateTime.getTime())) {
        // Try parsing time in HH:MM format
        const [hours, minutes] = event.time.split(':');
        eventDateTime = new Date(event.date);
        eventDateTime.setHours(parseInt(hours) || 0, parseInt(minutes) || 0, 0, 0);
      }
    } else {
      // If no time specified, use the date as-is but set to end of day for better filtering
      eventDateTime = new Date(event.date);
      eventDateTime.setHours(23, 59, 59, 999); // Set to end of day
    }
    
    return eventDateTime >= now;
  };

  const fetchMyEvents = async () => {
    try {
      const data = await eventService.getMyEvents();
      const eventList = Array.isArray(data) ? data : data?.data || [];
      setEvents(eventList);
      
      // Filter for today's events that are approved
      const todayEvents = eventList.filter(event => 
        isEventToday(event) && event.status === 'approved'
      );
      
      // Count events happening now
      const happeningNow = todayEvents.filter(event => isEventHappening(event));
      setHappeningNowCount(happeningNow.length);
    } catch (err) {
      console.error('Failed to load events', err);
      setEvents([]);
    }
  };

  const fetchParticipants = async () => {
    try {
      const data = await getParticipantsByOrganizer();
      setParticipants(data || []);
    } catch (err) {
      console.error("Failed to fetch participants", err);
      setParticipants([]);
    }
  };

  const fetchRecentRegistrations = async () => {
    try {
      const data = await getRecentRegistrations(5);
      setRecentRegistrations(data || []);
    } catch (err) {
      console.error("Failed to fetch recent registrations", err);
      setRecentRegistrations([]);
    }
  };

  const fetchRegistrationsPerEvent = async () => {
    try {
      const data = await getRegistrationsPerEvent();
      setRegistrationsPerEvent(data || []);
    } catch (err) {
      console.error("Failed to fetch registrations per event", err);
      setRegistrationsPerEvent([]);
    }
  };

  const fetchMonthlyRegistrations = async () => {
    try {
      const data = await getMonthlyRegistrations();
      setMonthlyData(data || []);
    } catch (err) {
      console.error("Failed to fetch monthly registrations", err);
      setMonthlyData([]);
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchMyEvents(),
          fetchParticipants(),
          fetchRecentRegistrations(),
          fetchRegistrationsPerEvent(),
          fetchMonthlyRegistrations()
        ]);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
    
    // Check for events every minute
    const interval = setInterval(fetchMyEvents, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const chartData = registrationsPerEvent.map((item) => ({
    name: item.title?.length > 15 ? item.title.substring(0, 15) + '...' : item.title || 'Unnamed Event',
    registrations: item.count || 0,
  }));

  // Calculate total registrations from the data
  const totalRegistrations = registrationsPerEvent.reduce((total, item) => total + (item.count || 0), 0);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
          </div>
          <div className="flex items-center space-x-3">
            <Link 
              to="/organizer/create-event" 
              className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Plus className="w-5 h-5" />
              <span>Create Event</span>
            </Link>
            <Link 
              to="/organizer/my-events" 
              className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              <Eye className="w-5 h-5" />
              <span>My Events</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Events</p>
              <p className="text-3xl font-bold text-gray-900">{events.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Registrations</p>
              <p className="text-3xl font-bold text-gray-900">{totalRegistrations}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming Events</p>
              <p className="text-3xl font-bold text-gray-900">
                {events.filter(ev => isEventUpcoming(ev) && ev.status === 'approved').length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <CalendarDays className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Events Happening Now Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Events Happening Now</p>
              <p className="text-3xl font-bold text-gray-900">{happeningNowCount}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <Bell className="w-6 h-6 text-red-600" />
            </div>
          </div>
          {happeningNowCount > 0 && (
            <Link
              to="/organizer/actual-event-attendance"
              className="mt-2 w-full text-xs text-red-600 hover:text-red-800 font-medium text-left inline-block"
            >
              Take Attendance →
            </Link>
          )}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Registrations per Event Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
              Registrations per Event
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={12}
              />
              <YAxis allowDecimals={false} />
              <Tooltip 
                formatter={(value, name) => [value, 'Registrations']}
                labelFormatter={(label) => `Event: ${label}`}
              />
              <Bar dataKey="registrations" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Registrations Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
              Monthly Registrations
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip 
                formatter={(value, name) => [value, 'Registrations']}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="registrations" 
                stroke="#10B981" 
                strokeWidth={3}
                dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Registrations and Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Registrations */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-purple-600" />
              Recent Registrations
            </h2>
          </div>
          <div className="space-y-4">
            {recentRegistrations.length === 0 ? (
              <div className="text-center py-8">
                <UserCheck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No recent registrations</p>
              </div>
            ) : (
              recentRegistrations.map((registration, index) => (
                <div key={registration._id || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {registration.user?.name || 'Unknown User'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {registration.event?.title || 'Unknown Event'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {new Date(registration.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(registration.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <PieChartIcon className="w-5 h-5 mr-2 text-orange-600" />
            Quick Stats
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm font-medium text-blue-700">Active Events</span>
              <span className="text-lg font-bold text-blue-900">
                {events.filter(ev => isEventUpcoming(ev) && ev.status === 'approved').length}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-sm font-medium text-green-700">Completed Events</span>
              <span className="text-lg font-bold text-green-900">
                {events.filter(ev => !isEventUpcoming(ev) && ev.status === 'approved').length}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <span className="text-sm font-medium text-purple-700">Avg. per Event</span>
              <span className="text-lg font-bold text-purple-900">
                {events.filter(ev => ev.status === 'approved').length > 0 ? 
                  Math.round(totalRegistrations / events.filter(ev => ev.status === 'approved').length) : 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <span className="text-sm font-medium text-orange-700">This Month</span>
              <span className="text-lg font-bold text-orange-900">
                {monthlyData[monthlyData.length - 1]?.registrations || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;