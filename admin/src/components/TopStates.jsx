// import React, { useEffect, useState, useContext } from "react";
// import { AdminContext } from "../context/AdminContext";

// const TopStats = () => {
//   const { getUserCount, getDoctorCount } = useContext(AdminContext);
//   const [userCount, setUserCount] = useState(0);
//   const [doctorCount, setDoctorCount] = useState(0);

//   useEffect(() => {
//     const fetchCounts = async () => {
//       const users = await getUserCount();
//       const doctors = await getDoctorCount();
//       setUserCount(users);
//       setDoctorCount(doctors);
//     };

//     fetchCounts();
//   }, []);

//   return (
//     <div className="p-6 min-h-[30vh]">
//       <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         <StatCard icon="👤" title="Total Users" value={userCount} />
//         <StatCard icon="🧑‍⚕️" title="Total Organizer" value={doctorCount} />
//         <StatCard icon="📅" title="Total Participants" value="320" />
//         <StatCard icon="🟢" title="Total Events" />
//         <StatCard icon="❌" title="Upcoming Events" />
//         <StatCard icon="⏱️" title="Outdated Events" />
//       </div>
//     </div>
//   );
// };

// const StatCard = ({ icon, title, value }) => (
//   <div className="bg-white p-6 rounded-lg shadow flex items-center space-x-4">
//     <div className="text-3xl">{icon}</div>
//     <div>
//       <p className="text-sm text-gray-600">{title}</p>
//       {value !== undefined && (
//         <p className="text-lg font-semibold text-gray-800">{value}</p>
//       )}
//     </div>
//   </div>
// );

// export default TopStats;









// import React, { useEffect, useState, useContext } from "react";
// import { AdminContext } from "../context/AdminContext";

// const TopStats = () => {
//   const {
//     getUserCount,
//     getOrganizerCount,
//     getParticipantCount,
//     getEventCounts,
//   } = useContext(AdminContext);

//   const [userCount, setUserCount] = useState(0);
//   const [organizerCount, setOrganizerCount] = useState(0);
//   const [participantCount, setParticipantCount] = useState(0);
//   const [eventCounts, setEventCounts] = useState({
//     totalEvents: 0,
//     upcoming: 0,
//     outdated: 0,
//   });

//   useEffect(() => {
//     const fetchCounts = async () => {
//       const users = await getUserCount();
//       const organizers = await getOrganizerCount();
//       const participants = await getParticipantCount();
//       const events = await getEventCounts();

//       setUserCount(users);
//       setOrganizerCount(organizers);
//       setParticipantCount(participants);
//       setEventCounts(events);
//     };
//     fetchCounts();
//   }, []);

//   return (
//     <div className="p-6 min-h-[30vh]">
//       <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         <StatCard icon="👤" title="Total Users" value={userCount} />
//         <StatCard icon="🧑‍⚕️" title="Total Organizer" value={organizerCount} />
//         <StatCard icon="📅" title="Total Participants" value={participantCount} />
//         <StatCard icon="🟢" title="Total Events" value={eventCounts.totalEvents} />
//         <StatCard icon="❌" title="Upcoming Events" value={eventCounts.upcoming} />
//         <StatCard icon="⏱️" title="Outdated Events" value={eventCounts.outdated} />
//       </div>
//     </div>
//   );
// };

// const StatCard = ({ icon, title, value }) => (
//   <div className="bg-white p-6 rounded-lg shadow flex items-center space-x-4">
//     <div className="text-3xl">{icon}</div>
//     <div>
//       <p className="text-sm text-gray-600">{title}</p>
//       {value !== undefined && (
//         <p className="text-lg font-semibold text-gray-800">{value}</p>
//       )}
//     </div>
//   </div>
// );

// export default TopStats;
















// // src/components/admin/TopStats.jsx
// import React, { useEffect, useState, useContext } from "react";
// import { AdminContext } from "../context/AdminContext"; // make sure AdminContext exports the provider and context

// const TopStats = () => {
//   const {
//     getUserCount,
//     getOrganizerCount,
//     getParticipantCount,
//     getEventCounts,
//   } = useContext(AdminContext);

//   const [userCount, setUserCount] = useState(0);
//   const [organizerCount, setOrganizerCount] = useState(0);
//   const [participantCount, setParticipantCount] = useState(0);
//   const [eventCounts, setEventCounts] = useState({
//     totalEvents: 0,
//     upcoming: 0,
//     outdated: 0,
//   });
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchCounts = async () => {
//       try {
//         setLoading(true);

//         // All four API calls concurrently
//         const [users, organizers, participants, events] = await Promise.all([
//           getUserCount(),
//           getOrganizerCount(),
//           getParticipantCount(),
//           getEventCounts(),
//         ]);

//         setUserCount(users);
//         setOrganizerCount(organizers);
//         setParticipantCount(participants);
//         setEventCounts(events);
//       } catch (err) {
//         console.error("Error fetching admin stats:", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCounts();
//   }, [getUserCount, getOrganizerCount, getParticipantCount, getEventCounts]);

//   if (loading) {
//     return (
//       <div className="p-6">
//         <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>
//         <p>Loading stats...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="p-6 min-h-[30vh]">
//       <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

//       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
//         <StatCard icon="👤" title="Total Users" value={userCount} />
//         <StatCard icon="🧑‍⚕️" title="Total Organizers" value={organizerCount} />
//         <StatCard icon="📅" title="Total Participants" value={participantCount} />
//         <StatCard icon="🟢" title="Total Events" value={eventCounts.totalEvents} />
//         <StatCard icon="❌" title="Upcoming Events" value={eventCounts.upcoming} />
//         <StatCard icon="⏱️" title="Outdated Events" value={eventCounts.outdated} />
//       </div>
//     </div>
//   );
// };

// const StatCard = ({ icon, title, value }) => (
//   <div className="bg-white p-6 rounded-lg shadow flex items-center space-x-4">
//     <div className="text-3xl">{icon}</div>
//     <div>
//       <p className="text-sm text-gray-600">{title}</p>
//       <p className="text-lg font-semibold text-gray-800">{value}</p>
//     </div>
//   </div>
// );

// export default TopStats;






import React, { useEffect, useState } from 'react';
import axios from 'axios';

// Keep theme in sync with Dashboard.jsx
const THEME = {
  primary: '#29506e',
  primaryLight: '#e7edf3',
  accent1: '#5aa6c8',
  success: '#10B981',
  warn: '#F59E0B',
};

const TopStats = () => {
  const [stats, setStats] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    pastEvents: 0,
    organizers: 0,
    participants: 0
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [eventsRes, orgRes, partRes] = await Promise.all([
          axios.get('/api/admin/events/counts'),
          axios.get('/api/admin/organizers/count'),
          axios.get('/api/admin/participants/count')
        ]);

        setStats({
          totalEvents: eventsRes.data.total,
          upcomingEvents: eventsRes.data.upcoming,
          pastEvents: eventsRes.data.past,
          organizers: orgRes.data.count,
          participants: partRes.data.count
        });
      } catch (err) {
        console.error('Error fetching admin stats:', err);
      }
    };
    fetchCounts();
  }, []);

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatTile label="Total Events" value={stats.totalEvents} color={THEME.primary} tint={THEME.primaryLight} />
        <StatTile label="Upcoming" value={stats.upcomingEvents} color={THEME.accent1} tint="#edf7fb" />
        <StatTile label="Past" value={stats.pastEvents} color={THEME.warn} tint="#fff7eb" />
        <StatTile label="Organizers" value={stats.organizers} color={THEME.success} tint="#e6faf3" />
        <StatTile label="Participants" value={stats.participants} color={THEME.accent1} tint={THEME.primaryLight} />
      </div>
    </div>
  );
};

const StatTile = ({ label, value, color, tint }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold" style={{ color }}>{value}</p>
    </div>
    <div className="p-3 rounded-full" style={{ backgroundColor: tint }}>
      <span className="block w-3 h-3 rounded-full" style={{ backgroundColor: color }}></span>
    </div>
  </div>
);

export default TopStats;
