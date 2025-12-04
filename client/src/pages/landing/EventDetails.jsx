import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [totalParticipants, setTotalParticipants] = useState(0);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        // Fetch event details
        const res = await axios.get(`http://localhost:5000/api/events/${id}`);
        setEvent(res.data);
        
        // Fetch participant count
        try {
          const participantRes = await axios.get(`http://localhost:5000/api/registrations/participants/${id}`);
          setTotalParticipants(participantRes.data.totalParticipants || 0);
        } catch (participantErr) {
          console.error("Error fetching participant count:", participantErr);
          setTotalParticipants(0);
        }
      } catch (err) {
        console.error("Error fetching event details:", err);
      }
    };
    fetchEvent();
  }, [id]);

  if (!event) {
    return <p className="text-center mt-10 text-lg">Loading event details...</p>;
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 p-6">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-3xl">
        <h1 className="text-2xl font-bold mb-4 text-indigo-600">🎉 {event.title}</h1>
        
        <div className="space-y-3">
          <p><strong>Category:</strong> {event.category?.name || event.category || 'N/A'}</p>
          <p><strong>Date:</strong> {new Date(event.date).toLocaleDateString()}</p>
          {event.time && <p><strong>Time:</strong> {event.time}</p>}
          {event.location && <p><strong>Location:</strong> {event.location}</p>}
          <p><strong>Description:</strong> {event.description}</p>
          <p><strong>Total Participants:</strong> {totalParticipants}</p>
          <p>
            <strong>Status:</strong>{" "}
            <span
              className={`px-3 py-1 rounded-full text-white ${
                event.status === "Available" ? "bg-green-500" : "bg-red-500"
              }`}
            >
              {event.status || 'Pending'}
            </span>
          </p>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate(-1)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-xl shadow hover:bg-indigo-700 transition"
          >
            ← Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
