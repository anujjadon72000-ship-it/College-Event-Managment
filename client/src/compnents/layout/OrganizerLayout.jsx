// src/components/layout/OrganizerLayout.jsx
// import React from 'react';
// import OrganizerSidebar from './OrganizerSidebar';
// import { Outlet } from 'react-router-dom';

// const OrganizerLayout = () => {
//   return (
//     <div className="flex min-h-screen bg-gray-100">
//       {/* Sidebar */}
//       <OrganizerSidebar />

//       {/* Main Content */}
//       <main className="flex-1 p-6 overflow-y-auto">
//         <Outlet /> {/* Renders child routes like Dashboard, MyEvents, etc. */}
//       </main>
//     </div>
//   );
// };

// export default OrganizerLayout;


// import React from 'react';
// import { Outlet } from 'react-router-dom';
// import OrganizerSidebar from './OrganizerSidebar';

// const OrganizerLayout = () => {
//   return (
//     <div className="flex min-h-screen bg-gray-100">
//       <OrganizerSidebar />
//       <div className="flex-1 p-6 overflow-y-auto">
//         <Outlet />
//       </div>
//     </div>
//   );
// };

// export default OrganizerLayout;


import React from 'react';
import { Outlet } from 'react-router-dom';
import OrganizerSidebar from './OrganizerSidebar';
import OrganizerTopbar from './OrganizerTopbar';

const OrganizerLayout = () => {
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Fixed position sidebar */}
      <div className="fixed h-screen overflow-y-auto w-64">
        <OrganizerSidebar />
      </div>
      
      {/* Main content area with left margin to accommodate sidebar */}
      <div className="ml-64 flex-1 flex flex-col min-h-screen">
        {/* Topbar stays at top */}
        <div className="sticky top-0 z-10">
          <OrganizerTopbar />
        </div>
        
        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default OrganizerLayout;
