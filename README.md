# BlogHub - A Modern Blog Website

A full-featured blog website built with Express.js, MongoDB, and EJS templating engine. Features user authentication, role-based access control, post management, and a modern responsive design.

## 🚀 Features

### Core Features
- **User Authentication & Authorization**
  - User registration and login
  - Role-based access control (User, Author, Admin)
  - Session management with MongoDB store
  - Password hashing with bcrypt

- **Blog Post Management**
  - Create, edit, and delete posts
  - Rich text content with Markdown support
  - Post status (draft/published)
  - Featured images and tags
  - SEO-friendly URLs with slugs

- **Interactive Features**
  - Like/unlike posts
  - Comment system
  - Post views tracking
  - Search functionality
  - Tag-based filtering

- **Admin Panel**
  - User management
  - Post moderation
  - Site statistics
  - Role management

### Technical Features
- **Modern UI/UX**
  - Responsive Bootstrap 5 design
  - Custom CSS with CSS variables
  - Font Awesome icons
  - Smooth animations and transitions

- **Security**
  - Input validation and sanitization
  - XSS protection with DOMPurify
  - CSRF protection
  - Secure session management

- **Performance**
  - MongoDB indexing
  - Pagination
  - Optimized queries
  - Static file serving

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blog-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/blog-website
   SESSION_SECRET=your-super-secret-session-key-change-this-in-production
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system:
   ```bash
   # On Windows
   net start MongoDB
   
   # On macOS/Linux
   sudo systemctl start mongod
   ```

5. **Run the application**
   ```bash
   # Development mode with nodemon
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## 📁 Project Structure

```
blog-website/
├── config/                 # Configuration files
├── middleware/             # Custom middleware
│   └── auth.js            # Authentication middleware
├── models/                 # Database models
│   ├── Post.js            # Post model
│   └── User.js            # User model
├── public/                 # Static files
│   ├── css/
│   │   └── style.css      # Custom styles
│   ├── js/
│   │   └── main.js        # Client-side JavaScript
│   └── images/            # Image assets
├── routes/                 # Route handlers
│   ├── index.js           # Main routes
│   ├── posts.js           # Post routes
│   ├── auth.js            # Authentication routes
│   └── admin.js           # Admin routes
├── views/                  # EJS templates
│   ├── layout.ejs         # Main layout
│   ├── index.ejs          # Homepage
│   ├── auth/              # Authentication views
│   ├── posts/             # Post views
│   └── admin/             # Admin views
├── server.js              # Main application file
├── package.json           # Dependencies and scripts
└── README.md             # Project documentation
```

## 🔧 Configuration

### Database Configuration
The application uses MongoDB as the database. Make sure to:
1. Install MongoDB on your system
2. Create a database named `blog-website` (or update the MONGODB_URI)
3. Ensure MongoDB is running before starting the application

### Environment Variables
- `NODE_ENV`: Application environment (development/production)
- `PORT`: Server port (default: 3000)
- `MONGODB_URI`: MongoDB connection string
- `SESSION_SECRET`: Secret key for session encryption

## 👥 User Roles

### User (Default)
- View published posts
- Like/unlike posts
- Add comments
- Edit profile

### Author
- All User permissions
- Create and edit posts
- Manage own posts

### Admin
- All Author permissions
- Manage all users
- Moderate all posts
- Access admin panel
- View site statistics

## 🎨 Customization

### Styling
- Modify `public/css/style.css` for custom styles
- Update CSS variables in `:root` for theme colors
- Add custom Bootstrap overrides

### Templates
- Edit EJS templates in the `views/` directory
- Modify `views/layout.ejs` for global layout changes
- Add new view files for additional pages

### Functionality
- Add new routes in the `routes/` directory
- Create new models in the `models/` directory
- Extend middleware in the `middleware/` directory

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
1. Set `NODE_ENV=production`
2. Use a strong `SESSION_SECRET`
3. Configure MongoDB Atlas or production MongoDB
4. Use PM2 or similar process manager
5. Set up reverse proxy (Nginx/Apache)

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/blog-website
SESSION_SECRET=your-very-long-and-secure-session-secret
```

## 🔒 Security Considerations

- Change default session secret
- Use HTTPS in production
- Implement rate limiting
- Set up proper CORS configuration
- Regular security updates
- Input validation and sanitization
- SQL injection prevention (MongoDB is NoSQL, but still important)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues:
1. Check the console for error messages
2. Verify MongoDB is running
3. Ensure all dependencies are installed
4. Check environment variables are set correctly

## 🎯 Roadmap

- [ ] Email notifications
- [ ] Social media sharing
- [ ] RSS feeds
- [ ] API endpoints
- [ ] Mobile app
- [ ] Advanced search filters
- [ ] Post categories
- [ ] Newsletter subscription
- [ ] Analytics integration
- [ ] Multi-language support 