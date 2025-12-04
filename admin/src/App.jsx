// import React, { useContext } from 'react'
// import Login from './pages/Login'
// import { ToastContainer, toast } from 'react-toastify'
// import 'react-toastify/ReactToastify.css'
// import { AdminContext } from './context/AdminContext';
// import Navbar from './components/Navbar';
// import Sidebar from './components/Sidebar';
// import { Route, Routes } from 'react-router-dom';
// import Dashboard from './pages/Admin/Dashboard';
// import Organizer from './pages/Admin/Organizer'
// import Participants from './pages/Admin/Participants'
// import Events from './pages/Admin/Events'
// import Notification from './pages/Admin/Notifications'
// import Reports from './pages/Admin/Reports'


// const App = () => {
//   const { aToken } = useContext(AdminContext);

//   return aToken ? (
//     <div className=''>
//       <ToastContainer />
//       <Navbar />
//       <div className='flex items-start'>
//         <Sidebar />
//         <Routes>
//           <Route path='/' element={<></>} />
//           <Route path='/admin-dashboard' element={<Dashboard />} />
//          <Route path='/organizers' element={<Organizer />} />

//           <Route path='/participants' element={<Participants />} />
//           <Route path='/events' element={<Events />} />
//           <Route path='/reports' element={<Reports />} />
//           <Route path='/notification' element={<Notification/>} />

//         </Routes>
//       </div>
//     </div>
//   ) : (
//     <>
//       <Login />
//       <ToastContainer />
//     </>
//   );
// };

// export default App

// #a3eed2ff


import React, { useContext } from 'react';
import Login from './pages/Login';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AdminContext } from './context/AdminContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Admin/Dashboard';
import Organizer from './pages/Admin/Organizer';
import Participants from './pages/Admin/Participants';
import Events from './pages/Admin/Events';
import EventApproval from './pages/Admin/EventApproval';
import Notification from './pages/Admin/Notifications';
import Reports from './pages/Admin/Reports';

const App = () => {
  const { aToken } = useContext(AdminContext);

  return aToken ? (
    <div className="flex">
      {/* Sidebar (fixed) */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Navbar stays at top */}
        <Navbar />

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <Routes>
            <Route path="/" element={<Dashboard/>} />
            <Route path="/admin-dashboard" element={<Dashboard />} />
            <Route path="/organizers" element={<Organizer />} />
            <Route path="/participants" element={<Participants />} />
            <Route path="/events" element={<Events />} />
            <Route path="/event-approval" element={<EventApproval />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/notification" element={<Notification />} />
          </Routes>
        </div>
      </div>

      {/* Toast messages */}
      <ToastContainer />
    </div>
  ) : (
    <>
      <Login />
      <ToastContainer />
    </>
  );
};

export default App;
