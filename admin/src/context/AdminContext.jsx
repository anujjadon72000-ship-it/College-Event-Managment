// import { createContext } from "react";

// export const AdminContext = createContext()

// const AdminContextProvider = (props) =>{
//     const [aToken, setAToken] = useState('');
//     const backendUrl = import.meta.env.VITE_BACKEND_URL;


// const value = {
//   aToken, setAToken,
//   backendUrl,
// }



//     return (
//         <AdminContext.Provider value={value}>
//             {props.children}
//         </AdminContext.Provider>
//     )
// }

// export default AdminContextProvider


// ========================================

import React, { createContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export const AdminContext = createContext();

const AdminContextProvider = (props) => {
  const [aToken, setAToken] = useState(localStorage.getItem('aToken') ? localStorage.getItem('aToken') : '');
  const [doctors, setDoctors] = useState([])
  const backendUrl = import.meta.env.VITE_BACKEND_URL;




/**
   * Fetch total users (students + organizers)
   */
  const getUserCount = async () => {
    const res = await API.get("/api/admin/users/count");
    return res.data.count;
  };

  /**
   * Fetch total organizers only
   */
  const getOrganizerCount = async () => {
    const res = await API.get("/api/admin/organizers/count");
    return res.data.count;
  };

  /**
   * Fetch total participants registered for events
   */
  const getParticipantCount = async () => {
    const res = await API.get("/api/admin/participants/count");
    return res.data.count;
  };

  /**
   * Fetch total events + upcoming + outdated counts
   */
  const getEventCounts = async () => {
    const res = await API.get("/api/admin/events/counts");
    // should return: { totalEvents: x, upcoming: y, outdated: z }
    return res.data;
  };




  const value = {
    aToken,
    setAToken,
    backendUrl,
    getEventCounts,
    getOrganizerCount,
    getParticipantCount,
    getUserCount

  };

  return (
   <AdminContext.Provider value={{backendUrl, setAToken,aToken, getEventCounts,getOrganizerCount,getParticipantCount,getUserCount}}>
      {props.children}
    </AdminContext.Provider>
  );
};

export default AdminContextProvider;
// =====================


