const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Post = require('../models/Post');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

// Admin dashboard
router.get('/', isAuthenticated, isAdmin, async (req, res) => {
    try {
        // Get statistics
        const totalUsers = await User.countDocuments();
        const totalPosts = await Post.countDocuments();
        const publishedPosts = await Post.countDocuments({ status: 'published' });
        const draftPosts = await Post.countDocuments({ status: 'draft' });
        
        // Get recent posts
        const recentPosts = await Post.find()
            .populate('author', 'firstName lastName username')
            .sort({ createdAt: -1 })
            .limit(5);
        
        // Get recent users
        const recentUsers = await User.find()
            .sort({ createdAt: -1 })
            .limit(5);
        
        // Get top viewed posts
        const topPosts = await Post.find({ status: 'published' })
            .populate('author', 'firstName lastName username')
            .sort({ views: -1 })
            .limit(5);
        
        res.render('admin/dashboard', {
            title: 'Admin Dashboard',
            stats: {
                totalUsers,
                totalPosts,
                publishedPosts,
                draftPosts
            },
            recentPosts,
            recentUsers,
            topPosts
        });
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error loading dashboard';
        res.redirect('/');
    }
});

// Manage users
router.get('/users', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 20;
        const skip = (page - 1) * limit;
        
        const users = await User.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        
        const totalUsers = await User.countDocuments();
        const totalPages = Math.ceil(totalUsers / limit);
        
        res.render('admin/users', {
            title: 'Manage Users',
            users,
            currentPage: page,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page + 1,
            prevPage: page - 1
        });
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error loading users';
        res.redirect('/admin');
    }
});

// Update user role
router.put('/users/:id/role', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const { role } = req.body;
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        user.role = role;
        await user.save();
        
        res.json({ success: true, role: user.role });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Toggle user status
router.put('/users/:id/status', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        user.isActive = !user.isActive;
        await user.save();
        
        res.json({ success: true, isActive: user.isActive });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Manage posts
router.get('/posts', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 20;
        const skip = (page - 1) * limit;
        
        const posts = await Post.find()
            .populate('author', 'firstName lastName username')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        
        const totalPosts = await Post.countDocuments();
        const totalPages = Math.ceil(totalPosts / limit);
        
        res.render('admin/posts', {
            title: 'Manage Posts',
            posts,
            currentPage: page,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page + 1,
            prevPage: page - 1
        });
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error loading posts';
        res.redirect('/admin');
    }
});

// Update post status
router.put('/posts/:id/status', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        post.status = status;
        await post.save();
        
        res.json({ success: true, status: post.status });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete post (admin)
router.delete('/posts/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            req.session.error_msg = 'Post not found';
            return res.redirect('/admin/posts');
        }
        
        await Post.findByIdAndDelete(req.params.id);
        
        req.session.success_msg = 'Post deleted successfully!';
        res.redirect('/admin/posts');
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error deleting post';
        res.redirect('/admin/posts');
    }
});

// Site settings
router.get('/settings', isAuthenticated, isAdmin, (req, res) => {
    res.render('admin/settings', {
        title: 'Site Settings'
    });
});

// Update site settings
router.put('/settings', isAuthenticated, isAdmin, async (req, res) => {
    try {
        // Here you would typically save settings to a database
        // For now, we'll just redirect with a success message
        req.session.success_msg = 'Settings updated successfully!';
        res.redirect('/admin/settings');
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error updating settings';
        res.redirect('/admin/settings');
    }
});

module.exports = router; 