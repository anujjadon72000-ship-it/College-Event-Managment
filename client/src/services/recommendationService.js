import axiosInstance from './axiosInstance';
import { getToken } from './authService';

// 🟢 Get event recommendations based on user's registration history
export const getEventRecommendations = async (eventId = null, limit = 3) => {
  try {
    const params = new URLSearchParams();
    if (eventId) params.append('eventId', eventId);
    params.append('limit', limit);

    const res = await axiosInstance.get(`/recommendations/events?${params}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
  } catch (error) {
    console.error('❌ getEventRecommendations failed:', error.response?.data || error.message);
    
    // If the API fails, return empty recommendations to trigger fallback
    return { recommendations: [] };
  }
};

// 🟢 Track user interaction for ML model training
export const trackUserInteraction = async (interactionData) => {
  try {
    const res = await axiosInstance.post('/recommendations/track', interactionData, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
  } catch (error) {
    console.warn('⚠️ trackUserInteraction failed (non-critical):', error.response?.data || error.message);
    // Don't throw error for tracking - it's not critical
    return null;
  }
};

// 🟢 Get similar events based on event features
export const getSimilarEvents = async (eventId, limit = 3) => {
  try {
    const res = await axiosInstance.get(`/recommendations/similar/${eventId}?limit=${limit}`);
    return res.data;
  } catch (error) {
    console.error('❌ getSimilarEvents failed:', error.response?.data || error.message);
    throw error;
  }
};

export default {
  getEventRecommendations,
  trackUserInteraction,
  getSimilarEvents,
};