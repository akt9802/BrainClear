# BrainClear - Full-Stack Task & Link Management Application

BrainClear is a modern, full-stack web application designed to help users organize their important tasks and links in one place. It's an upgraded todo application with enhanced features for managing both tasks and important links.

## 🚀 Features

### Core Features

- **Task Management**: Create, edit, delete, and complete tasks with priorities, due dates, and categories
- **Link Management**: Store and organize important links with descriptions and categories
- **Room System**: Create collaborative workspaces with invite codes for team collaboration
- **User Authentication**: Secure registration and login system with JWT tokens
- **Search & Filter**: Search across tasks and links, filter by categories
- **Dark/Light Mode**: Toggle between themes for better user experience
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Advanced Features

- **Priority Levels**: High, Medium, Low priority for tasks
- **Due Date Management**: Set and track due dates with overdue indicators
- **Category Organization**: Organize tasks and links by custom categories
- **Room Collaboration**: Create public/private rooms, manage members, and share invite codes
- **Visit Tracking**: Track how often links are visited
- **Favorite Links**: Mark important links as favorites
- **Real-time Updates**: Instant updates across the application

## 🛠️ Tech Stack

### Frontend

- **React.js** - Modern UI library
- **Vite** - Fast build tool and development server
- **Axios** - HTTP client for API communication
- **Lucide React** - Beautiful icon library
- **Date-fns** - Date manipulation utilities
- **CSS3** - Custom styling with CSS variables for theming

### Backend

- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **Helmet** - Security headers
- **Morgan** - HTTP request logger
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API rate limiting for security

## 📁 Project Structure

```
BrainClear/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── auth/         # Authentication components
│   │   │   └── ...           # Other UI components
│   │   ├── contexts/         # React contexts
│   │   ├── services/         # API services
│   │   └── ...
│   ├── package.json
│   └── ...
├── Backend/                  # Node.js backend application
│   ├── models/              # Mongoose models
│   ├── routes/              # API routes
│   ├── middleware/          # Express middleware
│   ├── config.env           # Environment variables
│   ├── server.js            # Main server file
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd BrainClear
   ```

2. **Install Frontend Dependencies**

   ```bash
   cd frontend
   npm install
   ```

3. **Install Backend Dependencies**

   ```bash
   cd ../Backend
   npm install
   ```

4. **Set up Environment Variables**

   ```bash
   # In Backend/config.env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/brainclear
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRE=30d
   NODE_ENV=development
   ```

5. **Start MongoDB**

   ```bash
   # Start MongoDB service
   mongod
   ```

6. **Start the Backend Server**

   ```bash
   cd Backend
   npm start
   ```

7. **Start the Frontend Development Server**

   ```bash
   cd frontend
   npm run dev
   ```

8. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - User logout

### Task Endpoints

- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get specific task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `PATCH /api/tasks/:id/toggle` - Toggle task completion
- `GET /api/tasks/overdue` - Get overdue tasks
- `GET /api/tasks/today` - Get today's tasks

### Link Endpoints

- `GET /api/links` - Get all links
- `POST /api/links` - Create new link
- `GET /api/links/:id` - Get specific link
- `PUT /api/links/:id` - Update link
- `DELETE /api/links/:id` - Delete link
- `PATCH /api/links/:id/favorite` - Toggle favorite status
- `PATCH /api/links/:id/visit` - Increment visit count
- `GET /api/links/favorites` - Get favorite links

## 🔧 Development

### Available Scripts

**Frontend:**

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

**Backend:**

```bash
npm start            # Start production server
npm run dev          # Start development server with nodemon
```

### Code Structure

The application follows a modular component-based architecture:

- **Components**: Reusable UI components with clear separation of concerns
- **Contexts**: Global state management using React Context API
- **Services**: Centralized API communication layer
- **Models**: Database schemas and business logic
- **Middleware**: Authentication, validation, and error handling
- **Routes**: RESTful API endpoints

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Rate limiting
- Security headers with Helmet
- Protected routes and resource ownership

## 🎨 UI/UX Features

- Modern, clean interface
- Dark/Light theme toggle
- Responsive design for all devices
- Loading states and error handling
- Intuitive navigation
- Real-time feedback
- Accessibility considerations

## 🚀 Deployment

### Frontend Deployment

The frontend can be deployed to any static hosting service:

- Vercel
- Netlify
- GitHub Pages
- AWS S3

### Backend Deployment

The backend can be deployed to:

- Heroku
- DigitalOcean
- AWS EC2
- Railway

### Environment Variables for Production

```env
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRE=30d
NODE_ENV=production
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions, please:

1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

---

**BrainClear** - Organize your mind, one task and link at a time! 🧠✨
