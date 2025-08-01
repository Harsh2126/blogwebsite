const mongoose = require('mongoose');

const NewsletterSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Please provide an email address'],
        unique: true,
        lowercase: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },
    firstName: {
        type: String,
        trim: true,
        maxlength: [50, 'First name cannot be more than 50 characters']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    subscribedAt: {
        type: Date,
        default: Date.now
    },
    lastEmailSent: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for email queries
NewsletterSchema.index({ email: 1 });
NewsletterSchema.index({ isActive: 1 });

module.exports = mongoose.model('Newsletter', NewsletterSchema); 