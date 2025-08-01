const express = require('express');
const router = express.Router();
const Newsletter = require('../models/Newsletter');

// Subscribe to newsletter
router.post('/subscribe', async (req, res) => {
    try {
        const { email, firstName } = req.body;
        
        // Check if already subscribed
        const existingSubscriber = await Newsletter.findOne({ email });
        
        if (existingSubscriber) {
            if (existingSubscriber.isActive) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'You are already subscribed to our newsletter!' 
                });
            } else {
                // Reactivate subscription
                existingSubscriber.isActive = true;
                await existingSubscriber.save();
                return res.json({ 
                    success: true, 
                    message: 'Welcome back! Your subscription has been reactivated.' 
                });
            }
        }
        
        // Create new subscription
        const subscriber = new Newsletter({
            email,
            firstName
        });
        
        await subscriber.save();
        
        res.json({ 
            success: true, 
            message: 'Thank you for subscribing to our newsletter!' 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false, 
            message: 'Error subscribing to newsletter' 
        });
    }
});

// Unsubscribe from newsletter
router.post('/unsubscribe', async (req, res) => {
    try {
        const { email } = req.body;
        
        const subscriber = await Newsletter.findOne({ email });
        
        if (!subscriber) {
            return res.status(404).json({ 
                success: false, 
                message: 'Email not found in our subscription list.' 
            });
        }
        
        subscriber.isActive = false;
        await subscriber.save();
        
        res.json({ 
            success: true, 
            message: 'You have been successfully unsubscribed from our newsletter.' 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false, 
            message: 'Error unsubscribing from newsletter' 
        });
    }
});

// Get subscriber count (admin only)
router.get('/stats', async (req, res) => {
    try {
        const totalSubscribers = await Newsletter.countDocuments({ isActive: true });
        const newSubscribersThisMonth = await Newsletter.countDocuments({
            isActive: true,
            subscribedAt: {
                $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
        });
        
        res.json({
            success: true,
            stats: {
                totalSubscribers,
                newSubscribersThisMonth
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching newsletter stats' 
        });
    }
});

module.exports = router; 