const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const UserInteraction = require('../models/UserInteraction');
const RecommendationService = require('../services/recommendationService');

// Track user interactions for ML training
router.post('/track', protect, async (req, res) => {
    try {
        const { action, eventId, timestamp } = req.body;

        const interaction = new UserInteraction({
            userId: req.user.id,
            eventId,
            action,
            timestamp: timestamp || new Date()
        });

        await interaction.save();
        res.json({ message: 'Interaction tracked successfully' });
    } catch (error) {
        console.error('Track interaction error:', error);
        res.status(500).json({ message: 'Failed to track interaction' });
    }
});

// Get event recommendations based on user history (Enhanced with ML)
router.get('/events', protect, async (req, res) => {
    try {
        const { eventId, limit = 3 } = req.query;
        const userId = req.user.id;

        // Use enhanced ML recommendation service
        const recommendations = await RecommendationService.getHybridRecommendations(
            userId,
            eventId,
            parseInt(limit)
        );

        res.json({ recommendations });
    } catch (error) {
        console.error('Get recommendations error:', error);
        res.status(500).json({ message: 'Failed to get recommendations' });
    }
});

// Get similar events based on event features
router.get('/similar/:eventId', async (req, res) => {
    try {
        const { eventId } = req.params;
        const { limit = 3 } = req.query;

        const currentEvent = await Event.findById(eventId);
        if (!currentEvent) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Find similar events based on category and location
        const similarEvents = await Event.find({
            _id: { $ne: eventId },
            $or: [
                { category: currentEvent.category },
                { location: currentEvent.location }
            ],
            date: { $gte: new Date() }
        })
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        res.json({ recommendations: similarEvents });
    } catch (error) {
        console.error('Get similar events error:', error);
        res.status(500).json({ message: 'Failed to get similar events' });
    }
});

module.exports = router;