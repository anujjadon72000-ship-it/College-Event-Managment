const Event = require('../models/Event');
const Registration = require('../models/Registration');
const UserInteraction = require('../models/UserInteraction');

class RecommendationService {
  
  // Calculate similarity between two events based on features
  static calculateEventSimilarity(event1, event2) {
    let similarity = 0;
    
    // Category similarity (40% weight)
    if (event1.category === event2.category) {
      similarity += 0.4;
    }
    
    // Location similarity (30% weight)
    if (event1.location === event2.location) {
      similarity += 0.3;
    }
    
    // Date proximity (20% weight) - events closer in time are more similar
    const dateDiff = Math.abs(new Date(event1.date) - new Date(event2.date));
    const daysDiff = dateDiff / (1000 * 60 * 60 * 24);
    if (daysDiff <= 7) similarity += 0.2;
    else if (daysDiff <= 30) similarity += 0.1;
    
    // Title/description similarity (10% weight) - basic keyword matching
    const event1Text = (event1.title + ' ' + event1.description).toLowerCase();
    const event2Text = (event2.title + ' ' + event2.description).toLowerCase();
    const commonWords = this.getCommonWords(event1Text, event2Text);
    if (commonWords > 2) similarity += 0.1;
    
    return similarity;
  }
  
  // Get common words between two texts
  static getCommonWords(text1, text2) {
    const words1 = text1.split(' ').filter(word => word.length > 3);
    const words2 = text2.split(' ').filter(word => word.length > 3);
    return words1.filter(word => words2.includes(word)).length;
  }
  
  // Get user preferences based on interaction history
  static async getUserPreferences(userId) {
    try {
      // Get user's registrations
      const registrations = await Registration.find({ userId })
        .populate('eventId')
        .lean();
      
      // Get user's interactions
      const interactions = await UserInteraction.find({ userId })
        .populate('eventId')
        .lean();
      
      const preferences = {
        categories: {},
        locations: {},
        timePreferences: {},
        totalInteractions: interactions.length
      };
      
      // Analyze registrations (higher weight)
      registrations.forEach(reg => {
        if (reg.eventId) {
          const category = reg.eventId.category;
          const location = reg.eventId.location;
          
          preferences.categories[category] = (preferences.categories[category] || 0) + 3;
          preferences.locations[location] = (preferences.locations[location] || 0) + 2;
        }
      });
      
      // Analyze interactions (lower weight)
      interactions.forEach(interaction => {
        if (interaction.eventId) {
          const category = interaction.eventId.category;
          const location = interaction.eventId.location;
          const weight = interaction.action === 'register' ? 3 : 1;
          
          preferences.categories[category] = (preferences.categories[category] || 0) + weight;
          preferences.locations[location] = (preferences.locations[location] || 0) + weight;
        }
      });
      
      return preferences;
    } catch (error) {
      console.error('Error getting user preferences:', error);
      return { categories: {}, locations: {}, timePreferences: {}, totalInteractions: 0 };
    }
  }
  
  // Generate personalized recommendations
  static async getPersonalizedRecommendations(userId, excludeEventIds = [], limit = 5) {
    try {
      const preferences = await this.getUserPreferences(userId);
      
      // Get all future events
      const allEvents = await Event.find({
        _id: { $nin: excludeEventIds },
        date: { $gte: new Date() }
      }).lean();
      
      // Score each event based on user preferences
      const scoredEvents = allEvents.map(event => {
        let score = 0;
        
        // Category preference score
        const categoryScore = preferences.categories[event.category] || 0;
        score += categoryScore * 0.5;
        
        // Location preference score
        const locationScore = preferences.locations[event.location] || 0;
        score += locationScore * 0.3;
        
        // Recency bonus (newer events get slight boost)
        const daysSinceCreated = (new Date() - new Date(event.createdAt)) / (1000 * 60 * 60 * 24);
        if (daysSinceCreated <= 7) score += 1;
        
        // Random factor to add diversity
        score += Math.random() * 0.2;
        
        return { ...event, score };
      });
      
      // Sort by score and return top recommendations
      return scoredEvents
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
        
    } catch (error) {
      console.error('Error generating personalized recommendations:', error);
      return [];
    }
  }
  
  // Get content-based recommendations for a specific event
  static async getContentBasedRecommendations(eventId, excludeEventIds = [], limit = 5) {
    try {
      const targetEvent = await Event.findById(eventId).lean();
      if (!targetEvent) return [];
      
      const allEvents = await Event.find({
        _id: { $nin: [eventId, ...excludeEventIds] },
        date: { $gte: new Date() }
      }).lean();
      
      // Calculate similarity scores
      const scoredEvents = allEvents.map(event => {
        const similarity = this.calculateEventSimilarity(targetEvent, event);
        return { ...event, score: similarity };
      });
      
      // Sort by similarity and return top recommendations
      return scoredEvents
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
        
    } catch (error) {
      console.error('Error generating content-based recommendations:', error);
      return [];
    }
  }
  
  // Hybrid recommendation combining multiple approaches
  static async getHybridRecommendations(userId, eventId = null, limit = 5) {
    try {
      // Get user's registered event IDs to exclude
      const registrations = await Registration.find({ userId }).lean();
      const excludeEventIds = registrations.map(reg => reg.eventId);
      
      let recommendations = [];
      
      if (eventId) {
        // Content-based recommendations for specific event
        const contentRecs = await this.getContentBasedRecommendations(eventId, excludeEventIds, Math.ceil(limit * 0.7));
        recommendations = [...contentRecs];
      }
      
      // Fill remaining slots with personalized recommendations
      const remainingSlots = limit - recommendations.length;
      if (remainingSlots > 0) {
        const personalizedRecs = await this.getPersonalizedRecommendations(
          userId, 
          [...excludeEventIds, ...recommendations.map(r => r._id)], 
          remainingSlots
        );
        recommendations = [...recommendations, ...personalizedRecs];
      }
      
      // If still not enough, add popular events
      if (recommendations.length < limit) {
        const popularEvents = await Event.find({
          _id: { $nin: [...excludeEventIds, ...recommendations.map(r => r._id)] },
          date: { $gte: new Date() }
        })
        .sort({ createdAt: -1 })
        .limit(limit - recommendations.length)
        .lean();
        
        recommendations = [...recommendations, ...popularEvents];
      }
      
      return recommendations.slice(0, limit);
      
    } catch (error) {
      console.error('Error generating hybrid recommendations:', error);
      return [];
    }
  }
}

module.exports = RecommendationService;