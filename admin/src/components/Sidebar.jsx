// import React, { useContext } from 'react'
// import { assets } from '../assets_admin/assets'
// import { NavLink } from 'react-router-dom'
// import { AdminContext } from '../context/AdminContext'

// const Sidebar = () => {
//     const { aToken } = useContext(AdminContext)

//     return (
//         <div className="min-h-screen bg-[#037c6e] border-r border-[#a3eed2ff]">
//             {
//                 aToken && (
//                     <ul className="text-[#515151] mt-5"
//                     >
//                         <NavLink
//                             to={'/admin-dashboard'}
//                             className={({ isActive }) =>
//                                 `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${isActive ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700' : ''
//                                 }`
//                             }
//                         >
//                             <img className='text-white' src={assets.home} alt="" />
//                             <p>Dashboard</p>
//                         </NavLink>


//                         <NavLink to={'/all-apointments'} className={({ isActive }) =>
//                             `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${isActive ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700' : ''
//                             }`
//                         }>
//                             <img src={assets.appointment} alt="" />
//                             <p>Appointments</p>
//                         </NavLink>

//                         <NavLink to={'/add-doctor'} className={({ isActive }) =>
//                             `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${isActive ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700' : ''
//                             }`
//                         }>
//                             <img src={assets.add} alt="" />
//                             <p>Add Doctor</p>
//                         </NavLink>

//                         <NavLink to={'/doctor-list'} className={({ isActive }) =>
//                             `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${isActive ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700' : ''
//                             }`
//                         }>
//                             <img src={assets.people} alt="" />
//                             <p>Doctors List</p>
//                         </NavLink>
//                     </ul>
//                 )
//             }
//         </div>
//     )

// }

// export default Sidebar


// import React, { useContext } from 'react';
// import { assets } from '../assets_admin/assets';
// import { NavLink } from 'react-router-dom';
// import { AdminContext } from '../context/AdminContext';

// const Sidebar = () => {
//   const { aToken } = useContext(AdminContext);

//   return (
//     <div className="min-h-screen bg-[#01302b] border-r border-[#a3eed2ff]">
//       {aToken && (
//         <ul className="text-[#515151] mt-5">
//           <NavLink
//             to="/admin-dashboard"
//             className={({ isActive }) =>
//               `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${
//                 isActive
//                   ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700'
//                   : ''
//               }`
//             }
//           >
//             {({ isActive }) => (
//               <>
//                 <img src={isActive ? assets.home_icon : assets.home} alt="Dashboard" />
//                 <p>Dashboard</p>
//               </>
//             )}
//           </NavLink>

//           <NavLink
//             to="/organizers"
//             className={({ isActive }) =>
//               `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${
//                 isActive
//                   ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700'
//                   : ''
//               }`
//             }
//           >
//             {({ isActive }) => (
//               <>
//                 <img src={isActive ? assets.appointment_icon : assets.appointment} alt="Appointments" />
//                 <p>Organizers</p>
//               </>
//             )}
//           </NavLink>

//           <NavLink
//             to="/participants"
//             className={({ isActive }) =>
//               `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${
//                 isActive
//                   ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700'
//                   : ''
//               }`
//             }
//           >
//             {({ isActive }) => (
//               <>
//                 <img src={isActive ? assets.add_icon : assets.add} alt="Add Doctor" />
//                 <p>Participants</p>
//               </>
//             )}
//           </NavLink>

//           <NavLink
//             to="/events"
//             className={({ isActive }) =>
//               `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${
//                 isActive
//                   ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700'
//                   : ''
//               }`
//             }
//           >
//             {({ isActive }) => (
//               <>
//                 <img src={isActive ? assets.people_icon : assets.people} alt="Doctors List" />
//                 <p>Events</p>
//               </>
//             )}
//           </NavLink>

//           <NavLink
//             to="/reports"
//             className={({ isActive }) =>
//               `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${
//                 isActive
//                   ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700'
//                   : ''
//               }`
//             }
//           >
//             {({ isActive }) => (
//               <>
//                 <img src={isActive ? assets.add_icon : assets.add} alt="All users" />
//                 <p>Reports</p>
//               </>
//             )}
//           </NavLink>

//            <NavLink
//             to="/notification"
//             className={({ isActive }) =>
//               `text-white flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${
//                 isActive
//                   ? 'bg-[#f0fbf7ff] border-r-4 border-[#037c6e] text-zinc-700'
//                   : ''
//               }`
//             }
//           >
//             {({ isActive }) => (
//               <>
//                 <img src={isActive ? assets.add_icon : assets.add} alt="All users" />
//                 <p>Notifications</p>
//               </>
//             )}
//           </NavLink>

//         </ul>
//       )}
//     </div>
//   );
// };

// export default Sidebar;


import React, { useContext } from 'react';
import { assets } from '../assets_admin/assets';
import { NavLink } from 'react-router-dom';
import { AdminContext } from '../context/AdminContext';

const Sidebar = () => {
  const { aToken } = useContext(AdminContext);

  // Menu items with icons and labels
  const menuItems = [
    {
      path: '/admin-dashboard',
      label: 'Dashboard',
      iconActive: assets.home_icon,
      iconInactive: assets.home
    },
    {
      path: '/organizers',
      label: 'Users',
      iconActive: assets.people_icon,
      iconInactive: assets.people
    },
    {
      path: '/participants',
      label: 'Participants',
      iconActive: assets.add_icon,
      iconInactive: assets.add
    },
    {
      path: '/events',
      label: 'Events',
      iconActive: assets.people_icon,
      iconInactive: assets.people
    },
    {
      path: '/event-approval',
      label: 'Event Approval',
      iconActive: assets.appointment_icon,
      iconInactive: assets.appointment
    },
    {
      path: '/reports',
      label: 'Reports',
      iconActive: assets.add_icon,
      iconInactive: assets.add
    },
    {
      path: '/notification',
      label: 'Notifications',
      iconActive: assets.add_icon,
      iconInactive: assets.add
    }
  ];

  return (
    <div className="fixed top-0 left-0 h-screen w-64 bg-gradient-to-b from-[#01302b] to-[#025a52] border-r border-[#a3eed2ff]/30 shadow-lg z-10">
      {aToken && (
        <div className="flex flex-col h-full">
          {/* Logo/Header */}
          <div className="p-5 border-b border-[#a3eed2ff]/20">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
               
              </div>
              <h1 className="text-white font-bold text-lg">Admin Panel</h1>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 py-4 overflow-y-auto">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 py-3 px-4 rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-white text-[#01302b] shadow-md font-semibold'
                          : 'text-white hover:bg-white/10'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center justify-center w-6 h-6">
                          <img 
                            src={isActive ? item.iconActive : item.iconInactive} 
                            alt={item.label} 
                            className="w-5 h-5"
                          />
                        </div>
                        <span className="text-sm">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-[#a3eed2ff]/20">
            <div className="text-white/60 text-xs text-center">
              Admin Dashboard
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
