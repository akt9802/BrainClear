# BrainClear Backend API

A comprehensive Node.js/Express backend API for the BrainClear task and link management application.

## 🚀 Features

- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Task Management**: Full CRUD operations for tasks with priority, due dates, and categories
- **Link Management**: Store and organize important links with visit tracking
- **Advanced Filtering**: Search, filter, and sort tasks and links
- **Statistics & Analytics**: Dashboard with comprehensive statistics
- **Data Export**: Export user data in JSON format
- **Security**: Rate limiting, input validation, and security headers
- **Error Handling**: Comprehensive error handling and logging

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors, rate limiting
- **Logging**: morgan

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## 🔧 Installation

1. **Clone the repository and navigate to backend directory**
   ```bash
   cd Backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `config.env` and modify the values:
   ```bash
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # MongoDB Configuration
   MONGODB_URI=mongodb://localhost:27017/brainclear

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=30d

   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100

   # CORS Configuration
   CORS_ORIGIN=http://localhost:5173
   ```

4. **Start MongoDB** (if using local MongoDB)
   ```bash
   # Start MongoDB service
   mongod
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:5000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Task Endpoints

#### Get All Tasks
```http
GET /api/tasks?completed=false&category=work&priority=high&search=meeting
Authorization: Bearer <token>
```

#### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the React project",
  "priority": "high",
  "category": "work",
  "dueDate": "2024-01-15T10:00:00.000Z",
  "tags": ["react", "frontend"]
}
```

#### Update Task
```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "completed": true,
  "priority": "medium"
}
```

#### Toggle Task Completion
```http
PATCH /api/tasks/:id/toggle
Authorization: Bearer <token>
```

#### Get Task Statistics
```http
GET /api/tasks/stats
Authorization: Bearer <token>
```

### Link Endpoints

#### Get All Links
```http
GET /api/links?category=research&isFavorite=true&search=react
Authorization: Bearer <token>
```

#### Create Link
```http
POST /api/links
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "React Documentation",
  "url": "https://react.dev",
  "description": "Official React documentation",
  "category": "development",
  "isFavorite": true,
  "tags": ["react", "docs"]
}
```

#### Toggle Favorite Status
```http
PATCH /api/links/:id/favorite
Authorization: Bearer <token>
```

#### Increment Visit Count
```http
PATCH /api/links/:id/visit
Authorization: Bearer <token>
```

### User Endpoints

#### Get Dashboard Data
```http
GET /api/users/dashboard
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Smith",
  "preferences": {
    "theme": "dark",
    "notifications": true
  }
}
```

#### Export User Data
```http
GET /api/users/export
Authorization: Bearer <token>
```

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📊 Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "status": "success",
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "status": "error",
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email",
      "value": "invalid-email"
    }
  ]
}
```

## 🗄️ Database Models

### User Model
- `name`: String (required)
- `email`: String (required, unique)
- `password`: String (required, hashed)
- `avatar`: String (optional)
- `preferences`: Object (theme, notifications)
- `isActive`: Boolean
- `lastLogin`: Date

### Task Model
- `user`: ObjectId (reference to User)
- `title`: String (required)
- `description`: String (optional)
- `priority`: String (low/medium/high)
- `category`: String (optional)
- `completed`: Boolean
- `dueDate`: Date (optional)
- `tags`: Array of strings
- `notes`: Array of note objects

### Link Model
- `user`: ObjectId (reference to User)
- `title`: String (required)
- `url`: String (required, validated)
- `description`: String (optional)
- `category`: String (optional)
- `isFavorite`: Boolean
- `visitCount`: Number
- `tags`: Array of strings
- `metadata`: Object (domain, favicon, thumbnail)

## 🔒 Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Prevents abuse with configurable limits
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configurable cross-origin resource sharing
- **Security Headers**: Helmet.js for security headers
- **Error Handling**: Secure error responses without sensitive data

## 🚀 Deployment

### Environment Variables for Production
```bash
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/brainclear
JWT_SECRET=your-very-secure-jwt-secret
CORS_ORIGIN=https://yourdomain.com
```

### PM2 Deployment
```bash
npm install -g pm2
pm2 start server.js --name "brainclear-backend"
pm2 save
pm2 startup
```

## 📝 Scripts

- `npm start`: Start production server
- `npm run dev`: Start development server with nodemon
- `npm test`: Run tests (to be implemented)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.
