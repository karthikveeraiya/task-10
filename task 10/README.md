# Week 10: Database Integration with MongoDB

## 📚 Theory Concepts

### Database Fundamentals and Types
- **Relational Databases**: Structured data with tables, rows, and relationships (MySQL, PostgreSQL)
- **NoSQL Databases**: Flexible schema, document-based storage (MongoDB, Cassandra)
- **Database Choice**: Selecting the right database for your application needs
- **ACID Properties**: Atomicity, Consistency, Isolation, Durability

### MongoDB and NoSQL Databases
- **Document Model**: JSON-like documents stored in collections
- **Dynamic Schema**: Flexible structure that can evolve over time
- **Horizontal Scaling**: Easy distribution across multiple servers
- **Rich Queries**: Powerful query language with aggregation framework
- **Indexing**: Performance optimization through strategic indexing

### Mongoose ODM for MongoDB
- **Object Data Modeling**: Translates between objects in code and documents in MongoDB
- **Schema Definition**: Defines document structure and validation rules
- **Middleware**: Pre and post hooks for document processing
- **Population**: Automatic joining of referenced documents
- **Validation**: Built-in and custom validation rules

### Database Relationships and Schema Design
- **Embedded Documents**: Nesting related data in single documents
- **References**: Linking documents through ObjectIds
- **One-to-One**: Single document references
- **One-to-Many**: Arrays of references or embedded documents
- **Many-to-Many**: Complex relationship modeling

### CRUD Operations with Databases
- **Create**: Inserting new documents with validation
- **Read**: Querying with filters, sorting, and pagination
- **Update**: Modifying existing documents with atomic operations
- **Delete**: Removing documents with cascade considerations
- **Bulk Operations**: Efficient batch processing

### Data Validation and Sanitization
- **Schema Validation**: Mongoose built-in validation
- **Custom Validators**: Business logic validation rules
- **Input Sanitization**: Preventing injection attacks
- **Type Checking**: Ensuring data type consistency
- **Error Handling**: Graceful validation error responses

## 🛠️ Hands-On Practice

1. Set up MongoDB database (local or cloud)
2. Connect Express.js application to MongoDB
3. Create database models and schemas
4. Implement full CRUD operations with database
5. Add data validation to your models
6. Practice with database queries and aggregation

## 🎯 Project

Enhance your blog API with MongoDB database integration, adding user authentication and comment system.

## 💡 Tips & Resources

- Search YouTube: 'MongoDB with Node.js tutorial'
- Learn database design principles
- Practice with different types of database relationships
- Focus on data security and validation
- Build error handling for database operations

## Project Structure

```
task 10/
├── config/
│   └── database.js              # MongoDB connection configuration
├── controllers/
│   ├── authController.js        # Authentication logic
│   └── blogController.js        # Blog operations with database
├── middleware/
│   └── auth.js                  # Authentication middleware
├── models/
│   ├── User.js                  # User schema and model
│   └── Post.js                  # Post schema with comments
├── routes/
│   ├── authRoutes.js            # Authentication routes
│   └── blogRoutes.js            # Blog API routes
├── .env                         # Environment variables
├── server.js                    # Main application entry point
├── package.json                 # Dependencies and scripts
└── README.md                    # This file
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas cloud)
- npm (comes with Node.js)
- Postman or similar API testing tool

### Installation

1. **Navigate to the project directory:**
   ```bash
   cd task-10-mongodb-blog-api
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/blog-api
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   PORT=5000
   NODE_ENV=development
   ```

4. **Start MongoDB:**
   - Local: `mongod` (if installed locally)
   - Cloud: Ensure MongoDB Atlas connection string is correct

5. **Start the development server:**
   ```bash
   npm run dev
   ```
   Or for production:
   ```bash
   npm start
   ```

6. **The API will be available at:**
   - Base URL: `http://localhost:5000`
   - Health Check: `http://localhost:5000/health`

## Database Schema

### User Model
```javascript
{
  username: String,        // Unique, required
  email: String,          // Unique, required, validated
  password: String,       // Hashed, required
  firstName: String,      // Optional
  lastName: String,       // Optional
  bio: String,            // Optional, max 500 chars
  avatar: String,         // Optional URL
  role: String,           // 'user' or 'admin'
  isActive: Boolean,      // Account status
  lastLogin: Date,        // Last login timestamp
  createdAt: Date,        // Auto-generated
  updatedAt: Date         // Auto-generated
}
```

### Post Model
```javascript
{
  title: String,          // Required, 1-200 chars
  slug: String,           // Auto-generated, unique
  content: String,        // Required
  excerpt: String,        // Auto-generated
  author: ObjectId,       // Reference to User
  category: String,       // Required enum
  tags: [String],         // Array of tags
  status: String,         // 'draft', 'published', 'archived'
  isPublished: Boolean,   // Publication status
  publishedAt: Date,      // Publication timestamp
  views: Number,          // View counter
  likes: [ObjectId],      // User references
  readingTime: Number,    // Estimated reading time
  seoTitle: String,       // SEO title
  seoDescription: String, // SEO description
  comments: [{            // Embedded comments
    content: String,
    author: ObjectId,
    likes: [ObjectId],
    createdAt: Date
  }],
  createdAt: Date,        // Auto-generated
  updatedAt: Date         // Auto-generated
}
```

## API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "identifier": "john@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith",
  "bio": "Full-stack developer"
}
```

### Blog Posts

#### Get All Posts
```http
GET /api/blog/posts?page=1&limit=10&category=technology&sort=publishedAt&order=desc
```

**Query Parameters:**
- `page` (number): Page number for pagination
- `limit` (number): Posts per page (max 50)
- `category` (string): Filter by category
- `author` (string): Filter by author ID
- `status` (string): Filter by status (admin only)
- `sort` (string): Sort field
- `order` (string): Sort order 'asc' or 'desc'

#### Get Single Post
```http
GET /api/blog/posts/:id
```

#### Create Post
```http
POST /api/blog/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My Blog Post",
  "content": "Post content here...",
  "category": "technology",
  "tags": ["javascript", "nodejs"],
  "status": "published"
}
```

#### Update Post
```http
PUT /api/blog/posts/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content...",
  "tags": ["javascript", "react"]
}
```

#### Delete Post
```http
DELETE /api/blog/posts/:id
Authorization: Bearer <token>
```

### Comments

#### Add Comment
```http
POST /api/blog/posts/:id/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "This is a great post!"
}
```

#### Delete Comment
```http
DELETE /api/blog/posts/:postId/comments/:commentId
Authorization: Bearer <token>
```

### Search and Filtering

#### Search Posts
```http
GET /api/blog/posts/search/:query?page=1&limit=10
```

#### Get Posts by Tag
```http
GET /api/blog/posts/tag/:tag?page=1&limit=10
```

#### Get All Tags
```http
GET /api/blog/tags
```

#### Get Blog Statistics
```http
GET /api/blog/stats
```

## Authentication & Authorization

### JWT Token Usage
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### User Roles
- **User**: Can create, read, update, delete their own posts and comments
- **Admin**: Can manage all posts, users, and system settings

### Route Protection
- Public routes: No authentication required
- Protected routes: Valid JWT token required
- Admin routes: Admin role required

## Data Validation

### Input Validation Rules
- **Email**: Valid email format, uniqueness check
- **Password**: Minimum 6 characters, hashed storage
- **Username**: 3-30 characters, alphanumeric + underscore
- **Post Title**: 1-200 characters, required
- **Post Content**: Required, no length limit
- **Tags**: Array of strings, max 50 chars each
- **Comments**: 1-1000 characters, required

### Server-Side Validation
- Express-validator for request validation
- Mongoose schema validation
- Custom validation middleware
- Comprehensive error responses

## Database Operations

### CRUD Operations
- **Create**: `Model.create()` with validation
- **Read**: `Model.find()` with population and filtering
- **Update**: `Model.findByIdAndUpdate()` with atomic operations
- **Delete**: `Model.findByIdAndDelete()` with cascade considerations

### Advanced Queries
- **Text Search**: MongoDB text indexes for full-text search
- **Aggregation**: Complex data processing pipelines
- **Population**: Automatic document relationship resolution
- **Pagination**: Efficient large dataset handling

### Indexing Strategy
- Compound indexes for query optimization
- Text indexes for search functionality
- Unique indexes for data integrity
- Sparse indexes for optional fields

## Error Handling

### Error Types
- **Validation Errors**: Input validation failures
- **Authentication Errors**: Invalid or expired tokens
- **Authorization Errors**: Insufficient permissions
- **Database Errors**: Connection and query failures
- **Not Found Errors**: Resource doesn't exist

### Error Response Format
```json
{
  "success": false,
  "error": "Error Type",
  "message": "Human-readable message",
  "details": [...]  // Optional detailed information
}
```

## Security Features

### Authentication Security
- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Token Expiration**: Automatic token invalidation
- **Password Reset**: Secure password recovery flow

### API Security
- **Rate Limiting**: Prevent abuse with request throttling
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for XSS protection
- **Input Sanitization**: Prevent injection attacks

### Data Security
- **Password Exclusion**: Never return passwords in responses
- **Data Validation**: Comprehensive input validation
- **Error Information**: Limited error details in production

## Testing the API

### Postman Collection Setup
1. **Import API Collection:**
   - Create a new collection called "Blog API with MongoDB"
   - Add environment variables for base URL and tokens

2. **Set Environment Variables:**
   - `baseURL`: `http://localhost:5000/api`
   - `token`: JWT token from login response

3. **Test Authentication Flow:**
   - Register a new user
   - Login to get JWT token
   - Set token in environment
   - Test protected routes

### Sample API Calls

**Register User:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

**Create Post:**
```bash
curl -X POST http://localhost:5000/api/blog/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "My First Post",
    "content": "This is the content of my blog post.",
    "category": "technology",
    "tags": ["mongodb", "nodejs"],
    "status": "published"
  }'
```

## Database Management

### MongoDB Setup

**Local Installation:**
```bash
# Install MongoDB Community Edition
# Start MongoDB service
brew services start mongodb/brew/mongodb-community  # macOS
sudo systemctl start mongod  # Linux
```

**MongoDB Atlas (Cloud):**
1. Create account at mongodb.com/atlas
2. Create cluster and database
3. Get connection string
4. Update MONGODB_URI in .env file

### Database Seeding

```bash
npm run seed  # Run database seeding script
```

### Backup and Restore

```bash
# Backup
mongodump --db blog-api --out backup

# Restore
mongorestore --db blog-api backup/blog-api
```

## Performance Optimization

### Database Optimization
- **Indexing**: Strategic indexes for query performance
- **Aggregation**: Efficient data processing pipelines
- **Population**: Selective field population
- **Pagination**: Limit and skip for large datasets

### API Optimization
- **Caching**: Response caching strategies
- **Compression**: Gzip response compression
- **Rate Limiting**: Prevent abuse and ensure fair usage
- **Connection Pooling**: Efficient database connections

### Monitoring
- **Health Checks**: `/health` endpoint for monitoring
- **Logging**: Comprehensive request/response logging
- **Error Tracking**: Centralized error monitoring
- **Performance Metrics**: Response time tracking

## Deployment

### Environment Setup
```bash
# Production environment variables
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/blog-api-prod
JWT_SECRET=your-production-jwt-secret
PORT=5000
```

### Process Management
```bash
# Using PM2 for production
npm install -g pm2
pm2 start server.js --name "blog-api"
pm2 startup
pm2 save
```

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## Future Enhancements

### Advanced Features
- [ ] File upload for images and attachments
- [ ] Email notifications for comments and updates
- [ ] Social media integration
- [ ] Advanced search with filters
- [ ] Post scheduling and drafts
- [ ] User roles and permissions
- [ ] API rate limiting per user
- [ ] Content moderation system

### Technical Improvements
- [ ] Redis caching layer
- [ ] GraphQL API alongside REST
- [ ] Real-time notifications with WebSockets
- [ ] Advanced analytics and reporting
- [ ] Multi-language support (i18n)
- [ ] API documentation with Swagger
- [ ] Automated testing with Jest
- [ ] CI/CD pipeline setup

## API Documentation

### Interactive Documentation
Visit `http://localhost:5000/api/docs` for interactive API documentation (future feature).

### OpenAPI Specification
The API follows RESTful conventions and can be documented using OpenAPI/Swagger specifications.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions or issues:
- Check the API documentation
- Review error messages in responses
- Test with Postman or similar tools
- Check server logs for detailed error information
- Ensure MongoDB is running and accessible

## Learning Outcomes

By building this MongoDB-integrated blog API, you'll learn:

- **Database Design**: Creating efficient schemas and relationships
- **MongoDB Operations**: CRUD operations with Mongoose ODM
- **Authentication**: JWT-based user authentication and authorization
- **Data Validation**: Comprehensive input validation and sanitization
- **API Security**: Rate limiting, CORS, and security best practices
- **Error Handling**: Robust error handling and user feedback
- **Performance**: Database indexing and query optimization
- **Scalability**: Designing for growth and maintainability
- **Real-World Development**: Production-ready API development practices

This project demonstrates professional backend development skills and provides a solid foundation for building complex, database-driven web applications!
