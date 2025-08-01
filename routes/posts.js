const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { isAuthenticated, isAuthor, isPostOwner } = require('../middleware/auth');

// Get all posts (public)
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 12;
        const skip = (page - 1) * limit;
        const category = req.query.category;
        const sort = req.query.sort || 'newest';
        
        let query = { status: 'published' };
        let sortOption = {};
        
        // Category filter
        if (category) {
            query.category = category;
        }
        
        // Sort options
        switch (sort) {
            case 'oldest':
                sortOption = { createdAt: 1 };
                break;
            case 'mostViewed':
                sortOption = { views: -1 };
                break;
            case 'mostLiked':
                sortOption = { 'likes.length': -1 };
                break;
            default:
                sortOption = { createdAt: -1 };
        }
        
        const posts = await Post.find(query)
            .populate('author', 'firstName lastName username avatar')
            .sort(sortOption)
            .skip(skip)
            .limit(limit);
        
        const totalPosts = await Post.countDocuments(query);
        const totalPages = Math.ceil(totalPosts / limit);
        
        // Get categories for filter
        const categories = await Post.distinct('category', { status: 'published' });
        
        res.render('posts/index', {
            title: 'All Posts',
            posts: posts || [],
            categories: categories || [],
            currentCategory: category,
            currentSort: sort,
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

// Get single post by slug
router.get('/:slug', async (req, res) => {
    try {
        const post = await Post.findOne({ 
            slug: req.params.slug,
            status: 'published'
        }).populate('author', 'firstName lastName username bio avatar socialLinks');
        
        if (!post) {
            return res.status(404).render('404', { title: 'Post Not Found' });
        }
        
        // Increment view count
        post.views += 1;
        await post.save();
        
        // Get related posts
        const relatedPosts = await Post.find({
            status: 'published',
            _id: { $ne: post._id },
            $or: [
                { tags: { $in: post.tags } },
                { category: post.category }
            ]
        })
        .populate('author', 'firstName lastName username')
        .limit(3);
        
        // Get post comments with user info
        const Post = require('../models/Post');
        const User = require('../models/User');
        
        const commentsWithUsers = await Promise.all(
            post.comments.map(async (comment) => {
                const user = await User.findById(comment.user).select('firstName lastName username avatar');
                return {
                    ...comment.toObject(),
                    user: user
                };
            })
        );
        
        res.render('posts/show', {
            title: post.title,
            post,
            relatedPosts,
            comments: commentsWithUsers
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', {
            title: 'Error',
            error: { message: 'Server error occurred' }
        });
    }
});

// Show create post form (protected)
router.get('/create/new', isAuthenticated, isAuthor, (req, res) => {
    res.render('posts/create', {
        title: 'Create New Post',
        categories: ['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Education', 'Entertainment']
    });
});

// Create new post (protected)
router.post('/', isAuthenticated, isAuthor, async (req, res) => {
    try {
        const { title, content, tags, status, featuredImage, category, excerpt } = req.body;
        
        const post = new Post({
            title,
            content,
            tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
            status: status || 'draft',
            featuredImage,
            category,
            excerpt,
            author: req.session.user._id
        });
        
        await post.save();
        
        req.session.success_msg = 'Post created successfully!';
        res.redirect(`/posts/${post.slug}`);
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error creating post';
        res.redirect('/posts/create/new');
    }
});

// Show edit post form (protected)
router.get('/:id/edit', isAuthenticated, isPostOwner, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            req.session.error_msg = 'Post not found';
            return res.redirect('/posts');
        }
        
        res.render('posts/edit', {
            title: 'Edit Post',
            post,
            categories: ['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Education', 'Entertainment']
        });
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error loading post';
        res.redirect('/posts');
    }
});

// Update post (protected)
router.put('/:id', isAuthenticated, isPostOwner, async (req, res) => {
    try {
        const { title, content, tags, status, featuredImage, category, excerpt } = req.body;
        
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            req.session.error_msg = 'Post not found';
            return res.redirect('/posts');
        }
        
        post.title = title;
        post.content = content;
        post.tags = tags ? tags.split(',').map(tag => tag.trim()) : [];
        post.status = status;
        post.featuredImage = featuredImage;
        post.category = category;
        post.excerpt = excerpt;
        
        await post.save();
        
        req.session.success_msg = 'Post updated successfully!';
        res.redirect(`/posts/${post.slug}`);
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error updating post';
        res.redirect(`/posts/${req.params.id}/edit`);
    }
});

// Delete post (protected)
router.delete('/:id', isAuthenticated, isPostOwner, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            req.session.error_msg = 'Post not found';
            return res.redirect('/posts');
        }
        
        await Post.findByIdAndDelete(req.params.id);
        
        req.session.success_msg = 'Post deleted successfully!';
        res.redirect('/posts');
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error deleting post';
        res.redirect('/posts');
    }
});

// Like/Unlike post
router.post('/:id/like', isAuthenticated, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        const userId = req.session.user._id;
        const likeIndex = post.likes.indexOf(userId);
        
        if (likeIndex > -1) {
            // Unlike
            post.likes.splice(likeIndex, 1);
        } else {
            // Like
            post.likes.push(userId);
        }
        
        await post.save();
        
        res.json({ 
            likes: post.likes.length,
            isLiked: likeIndex === -1
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Add comment to post
router.post('/:id/comment', isAuthenticated, async (req, res) => {
    try {
        const { content } = req.body;
        
        if (!content || content.trim().length === 0) {
            req.session.error_msg = 'Comment cannot be empty';
            return res.redirect(`/posts/${req.params.id}`);
        }
        
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            req.session.error_msg = 'Post not found';
            return res.redirect('/posts');
        }
        
        post.comments.push({
            user: req.session.user._id,
            content: content.trim()
        });
        
        await post.save();
        
        req.session.success_msg = 'Comment added successfully!';
        res.redirect(`/posts/${post.slug}`);
    } catch (error) {
        console.error(error);
        req.session.error_msg = 'Error adding comment';
        res.redirect(`/posts/${req.params.id}`);
    }
});

// Delete comment
router.delete('/:postId/comment/:commentId', isAuthenticated, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);
        
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        const comment = post.comments.id(req.params.commentId);
        
        if (!comment) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        
        // Check if user owns the comment or is admin
        if (comment.user.toString() !== req.session.user._id.toString() && req.session.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized' });
        }
        
        comment.remove();
        await post.save();
        
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Share post
router.post('/:id/share', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        // Increment share count (you can add a shares field to the Post model)
        // For now, we'll just return success
        res.json({ 
            success: true,
            shareUrl: `${req.protocol}://${req.get('host')}/posts/${post.slug}`
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router; 