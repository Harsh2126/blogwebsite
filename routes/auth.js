const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { isAuthenticated, isNotAuthenticated } = require('../middleware/auth');

// Show login form
router.get('/login', isNotAuthenticated, (req, res) => {
    res.render('auth/login', {
        title: 'Login'
    });
});

// Handle login
router.post('/login', isNotAuthenticated, async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Find user by email
        const user = await User.findOne({ email });
        
        if (!user) {
            req.session.error_msg = 'Invalid email or password';
            return res.redirect('/auth/login');
        }
        
        // Check if user is active
        if (!user.isActive) {
            req.session.error_msg = 'Account is deactivated. Please contact administrator.';
            return res.redirect('/auth/login');
        }
        
        // Check password
        const isMatch = await user.comparePassword(password);
        
        if (!isMatch) {
            req.session.error_msg = 'Invalid email or password';
            return res.redirect('/auth/login');
        }
        
        // Update last login
        user.lastLogin = new Date();
        await user.save();
        
        // Store user in session
        req.session.user = {
            _id: user._id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            avatar: user.avatar
        };
        
        req.session.success_msg = 'Welcome back!';
        res.redirect('/');
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Server error occurred';
        res.redirect('/auth/login');
    }
});

// Show register form
router.get('/register', isNotAuthenticated, (req, res) => {
    res.render('auth/register', {
        title: 'Register'
    });
});

// Handle registration
router.post('/register', isNotAuthenticated, async (req, res) => {
    try {
        const { username, email, password, confirmPassword, firstName, lastName } = req.body;
        
        // Validation
        if (password !== confirmPassword) {
            req.session.error_msg = 'Passwords do not match';
            return res.redirect('/auth/register');
        }
        
        if (password.length < 6) {
            req.session.error_msg = 'Password must be at least 6 characters';
            return res.redirect('/auth/register');
        }
        
        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });
        
        if (existingUser) {
            req.session.error_msg = 'User with this email or username already exists';
            return res.redirect('/auth/register');
        }
        
        // Create new user
        const user = new User({
            username,
            email,
            password,
            firstName,
            lastName
        });
        
        await user.save();
        
        req.session.success_msg = 'Registration successful! Please log in.';
        res.redirect('/auth/login');
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error during registration';
        res.redirect('/auth/register');
    }
});

// Handle logout
router.get('/logout', isAuthenticated, (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error(err);
        }
        res.redirect('/');
    });
});

// Show profile
router.get('/profile', isAuthenticated, async (req, res) => {
    try {
        const user = await User.findById(req.session.user._id);
        
        if (!user) {
            req.session.error_msg = 'User not found';
            return res.redirect('/');
        }
        
        // Get user's posts
        const Post = require('../models/Post');
        const posts = await Post.find({ author: user._id })
            .sort({ createdAt: -1 })
            .limit(10);
        
        res.render('auth/profile', {
            title: 'My Profile',
            user,
            posts
        });
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error loading profile';
        res.redirect('/');
    }
});

// Show edit profile form
router.get('/profile/edit', isAuthenticated, async (req, res) => {
    try {
        const user = await User.findById(req.session.user._id);
        
        if (!user) {
            req.session.error_msg = 'User not found';
            return res.redirect('/');
        }
        
        res.render('auth/edit-profile', {
            title: 'Edit Profile',
            user
        });
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error loading profile';
        res.redirect('/auth/profile');
    }
});

// Update profile
router.put('/profile', isAuthenticated, async (req, res) => {
    try {
        const { firstName, lastName, bio, avatar, socialLinks } = req.body;
        
        const user = await User.findById(req.session.user._id);
        
        if (!user) {
            req.session.error_msg = 'User not found';
            return res.redirect('/');
        }
        
        user.firstName = firstName;
        user.lastName = lastName;
        user.bio = bio;
        user.avatar = avatar;
        user.socialLinks = {
            website: socialLinks.website || '',
            twitter: socialLinks.twitter || '',
            linkedin: socialLinks.linkedin || '',
            github: socialLinks.github || ''
        };
        
        await user.save();
        
        // Update session
        req.session.user.firstName = user.firstName;
        req.session.user.lastName = user.lastName;
        req.session.user.avatar = user.avatar;
        
        req.session.success_msg = 'Profile updated successfully!';
        res.redirect('/auth/profile');
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error updating profile';
        res.redirect('/auth/profile/edit');
    }
});

// Change password
router.put('/profile/password', isAuthenticated, async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        
        if (newPassword !== confirmPassword) {
            req.session.error_msg = 'New passwords do not match';
            return res.redirect('/auth/profile/edit');
        }
        
        if (newPassword.length < 6) {
            req.session.error_msg = 'Password must be at least 6 characters';
            return res.redirect('/auth/profile/edit');
        }
        
        const user = await User.findById(req.session.user._id);
        
        if (!user) {
            req.session.error_msg = 'User not found';
            return res.redirect('/');
        }
        
        // Verify current password
        const isMatch = await user.comparePassword(currentPassword);
        
        if (!isMatch) {
            req.session.error_msg = 'Current password is incorrect';
            return res.redirect('/auth/profile/edit');
        }
        
        // Update password
        user.password = newPassword;
        await user.save();
        
        req.session.success_msg = 'Password changed successfully!';
        res.redirect('/auth/profile');
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error changing password';
        res.redirect('/auth/profile/edit');
    }
});

module.exports = router; 