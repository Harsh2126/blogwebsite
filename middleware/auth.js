const User = require('../models/User');

// Check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    req.session.error_msg = 'Please log in to access this page';
    res.redirect('/auth/login');
};

// Check if user is not authenticated (for login/register pages)
const isNotAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        return next();
    }
    res.redirect('/');
};

// Check if user has specific role
const hasRole = (roles) => {
    return (req, res, next) => {
        if (!req.session.user) {
            req.session.error_msg = 'Please log in to access this page';
            return res.redirect('/auth/login');
        }
        
        if (roles.includes(req.session.user.role)) {
            return next();
        }
        
        req.session.error_msg = 'You do not have permission to access this page';
        res.redirect('/');
    };
};

// Check if user is admin
const isAdmin = hasRole(['admin']);

// Check if user is author or admin
const isAuthor = hasRole(['author', 'admin']);

// Check if user owns the post or is admin
const isPostOwner = async (req, res, next) => {
    try {
        const Post = require('../models/Post');
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            req.session.error_msg = 'Post not found';
            return res.redirect('/posts');
        }
        
        if (req.session.user.role === 'admin' || 
            post.author.toString() === req.session.user._id.toString()) {
            return next();
        }
        
        req.session.error_msg = 'You do not have permission to edit this post';
        res.redirect('/posts');
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Server error';
        res.redirect('/posts');
    }
};

module.exports = {
    isAuthenticated,
    isNotAuthenticated,
    hasRole,
    isAdmin,
    isAuthor,
    isPostOwner
}; 