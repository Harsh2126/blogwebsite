const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');

// Test route
router.get('/test', (req, res) => {
    res.render('index', {
        title: 'Test Page',
        posts: [],
        featuredPosts: [],
        popularTags: [],
        currentPage: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
        nextPage: 1,
        prevPage: 1
    });
});

// Homepage
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 6;
        const skip = (page - 1) * limit;
        
        // Get published posts with author information
        const posts = await Post.find({ status: 'published' })
            .populate('author', 'firstName lastName username avatar')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        
        // Get total count for pagination
        const totalPosts = await Post.countDocuments({ status: 'published' });
        const totalPages = Math.ceil(totalPosts / limit);
        
        // Get featured posts (most viewed)
        const featuredPosts = await Post.find({ status: 'published' })
            .populate('author', 'firstName lastName username')
            .sort({ views: -1 })
            .limit(3);
        
        // Get popular tags
        const popularTags = await Post.aggregate([
            { $match: { status: 'published' } },
            { $unwind: '$tags' },
            { $group: { _id: '$tags', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);
        
        res.render('index', {
            title: 'Blog Website - Home',
            posts,
            featuredPosts,
            popularTags,
            currentPage: page,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page + 1,
            prevPage: page - 1
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', {
            title: 'Error',
            error: { message: 'Server error occurred' }
        });
    }
});

// Write page
router.get('/write', (req, res) => {
    res.render('write', {
        title: 'Start Writing - BlogHub'
    });
});

// About page
router.get('/about', async (req, res) => {
    try {
        const authors = await User.find({ 
            role: { $in: ['author', 'admin'] },
            isActive: true 
        }).select('firstName lastName bio avatar socialLinks');
        
        res.render('about', {
            title: 'About Us',
            authors
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', {
            title: 'Error',
            error: { message: 'Server error occurred' }
        });
    }
});

// Contact page
router.get('/contact', (req, res) => {
    res.render('contact', {
        title: 'Contact Us'
    });
});

// Search functionality
router.get('/search', async (req, res) => {
    try {
        const { q, tag } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;
        
        let query = { status: 'published' };
        
        if (q) {
            query.$text = { $search: q };
        }
        
        if (tag) {
            query.tags = tag;
        }
        
        const posts = await Post.find(query)
            .populate('author', 'firstName lastName username')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        
        const totalPosts = await Post.countDocuments(query);
        const totalPages = Math.ceil(totalPosts / limit);
        
        res.render('search', {
            title: 'Search Results',
            posts,
            query: q || tag,
            currentPage: page,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page + 1,
            prevPage: page - 1
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', {
            title: 'Error',
            error: { message: 'Server error occurred' }
        });
    }
});

module.exports = router; 