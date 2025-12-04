import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/API';
import { Users, UserCheck, CalendarDays, PieChart as PieChartIcon, TrendingUp, UserPlus, MapPin, FileText } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

// Theme palette
const THEME = {
  primary: '#29506e',
  primaryLight: '#e7edf3',
  accent1: '#5aa6c8',
  accent2: '#9fd3e6',
  warn: '#F59E0B',
  success: '#10B981',
  purple: '#8B5CF6',
  pink: '#EC4899'
};

const COLORS = [THEME.primary, THEME.accent1, THEME.success, THEME.purple, THEME.pink];

const Dashboard = () => {
  const [stats, setStats] = useState({ 
    totalEvents: 0, 
    upcoming: 0, 
    past: 0, 
    organizers: 0, 
    participants: 0, 
    users: 0
  });
  const [monthlyUsers, setMonthlyUsers] = useState([]);
  const [involvement, setInvolvement] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentOrganizers, setRecentOrganizers] = useState([]);
  const [eventTrends, setEventTrends] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        // Load all data in parallel
        const [
          eventsRes, 
          orgRes, 
          partRes, 
          studentsRes, 
          organizersListRes, 
          monthlyRegsRes,
          eventTrendsRes
        ] = await Promise.all([
          API.get('/api/admin/events/counts'),
          API.get('/api/admin/organizers/count'),
          API.get('/api/admin/participants/count'),
          API.get('/api/admin/students'),
          API.get('/api/admin/organizer'),
          API.get('/api/registrations/admin/monthly'),
          API.get('/api/admin/events') // Get all events for trend analysis
        ]);

        // Merge recent lists from dedicated admin endpoints
        const students = studentsRes?.data || [];
        const organizersList = organizersListRes?.data || [];
        const allUsers = [...students, ...organizersList];
        
        setStats({
          totalEvents: eventsRes.data?.total || 0,
          upcoming: eventsRes.data?.upcoming || 0,
          past: eventsRes.data?.past || 0,
          organizers: orgRes.data?.count || 0,
          participants: partRes.data?.count || 0,
          users: allUsers.length || 0
        });

        // monthly registrations (server data)
        setMonthlyUsers(monthlyRegsRes?.data || []);

        // involvement pie
        setInvolvement([
          { name: 'Students', value: students.length || 0 },
          { name: 'Organizers', value: orgRes.data?.count || 0 },
          { name: 'Participants', value: partRes.data?.count || 0 },
        ]);

        // recents
        setRecentUsers(students.slice(-5).reverse());
        setRecentOrganizers(organizersList.slice(-5).reverse());
        
        // Event trends - last 6 months
        const events = eventTrendsRes?.data || [];
        const trends = [];
        const now = new Date();
        
        for (let i = 5; i >= 0; i--) {
          const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
          
          const monthEvents = events.filter(event => {
            const eventDate = new Date(event.date);
            const eventMonthKey = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}`;
            return eventMonthKey === monthKey;
          });
          
          trends.push({
            month: month.toLocaleDateString('en-US', { month: 'short' }),
            events: monthEvents.length,
            completed: monthEvents.filter(e => e.isCompleted).length
          });
        }
        
        setEventTrends(trends);
      } catch (err) {
        console.error('Dashboard load error:', err);
        toast.error('Failed to load admin dashboard');
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen p-6" style={{ background: 'linear-gradient(180deg, #f6f9fc 0%, #eef4f8 100%)' }}>
      <Toaster position="top-right" />
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: THEME.primary }}>Admin Dashboard</h1>
        <p className="text-gray-600">Overview of users, organizers, and events</p>
      </div>

      {/* Stats Grid - Single Row */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <StatCard 
          icon={<Users className="w-6 h-6" style={{ color: THEME.primary }} />} 
          label="Total Users" 
          value={stats.users} 
          color={THEME.primaryLight} 
        />
        <StatCard 
          icon={<UserCheck className="w-6 h-6" style={{ color: THEME.success }} />} 
          label="Organizers" 
          value={stats.organizers} 
          color="#e6faf3" 
        />
        <StatCard 
          icon={<CalendarDays className="w-6 h-6" style={{ color: THEME.accent1 }} />} 
          label="Total Events" 
          value={stats.totalEvents} 
          color="#edf7fb" 
        />
        <StatCard 
          icon={<UserPlus className="w-6 h-6" style={{ color: THEME.purple }} />} 
          label="Participants" 
          value={stats.participants} 
          color="#f5f3ff" 
        />
        <StatCard 
          icon={<CalendarDays className="w-6 h-6" style={{ color: THEME.success }} />} 
          label="Upcoming Events" 
          value={stats.upcoming} 
          color="#ecfdf5" 
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: THEME.primary }}>
            <TrendingUp className="w-5 h-5" style={{ color: THEME.success }} /> 
            Monthly Event Trends
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={eventTrends}>
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="events" 
                name="Total Events" 
                stroke={THEME.accent1} 
                strokeWidth={2} 
                activeDot={{ r: 8 }} 
              />
              <Line 
                type="monotone" 
                dataKey="completed" 
                name="Completed Events" 
                stroke={THEME.success} 
                strokeWidth={2} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: THEME.primary }}>
            <PieChartIcon className="w-5 h-5" style={{ color: THEME.accent1 }} /> 
            User Involvement
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={involvement} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {involvement.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* User Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentList title="Recent Students" items={recentUsers} icon={<Users className="w-5 h-5" />} />
        <RecentList title="Recent Organizers" items={recentOrganizers} icon={<UserCheck className="w-5 h-5" />} />
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center justify-between hover:shadow-md transition">
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold" style={{ color: THEME.primary }}>{value}</p>
    </div>
    <div className="p-3 rounded-full" style={{ backgroundColor: color }}>{icon}</div>
  </div>
);

const RecentList = ({ title, items, icon }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: THEME.primary }}>
      {icon}
      {title}
    </h3>
    <ul className="divide-y">
      {items.length === 0 ? (
        <li className="py-6 text-gray-500 text-center">No data</li>
      ) : (
        items.map((u) => (
          <li key={u._id} className="py-3 flex items-center justify-between">
            <div>
              <p className="font-medium" style={{ color: THEME.primary }}>{u.name}</p>
              <p className="text-sm text-gray-500">{u.email}</p>
            </div>
            <span className="text-xs text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</span>
          </li>
        ))
      )}
    </ul>
  </div>
);

export default Dashboard;