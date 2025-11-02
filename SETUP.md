# Setup Guide - Centralized Placement Portal

This guide will help you set up and run the Centralized Placement Portal for Jaypee University.

## Prerequisites

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (local installation or MongoDB Atlas account)
- **npm** or **yarn** package manager
- **Git** (optional, for cloning)

## Installation Steps

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment variables file
# On Windows PowerShell:
Copy-Item .env.example .env

# On Linux/Mac:
cp .env.example .env

# Edit .env file with your configuration
# Required: MongoDB URI, JWT Secret, Email configuration
```

**Configure `.env` file:**

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/placement-portal
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/placement-portal

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=Jaypee Placement Portal <noreply@juit.ac.in>

# Webkiosk API Configuration
WEBKIOSK_API_URL=https://webkiosk.jiit.ac.in
WEBKIOSK_API_KEY=your-webkiosk-api-key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads/resumes
```

**Create uploads directory:**

```bash
mkdir uploads/resumes
```

**Start backend server:**

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Backend will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Create .env file (optional, for custom API URL)
# On Windows PowerShell:
echo "VITE_API_URL=http://localhost:5000/api" > .env

# On Linux/Mac:
echo "VITE_API_URL=http://localhost:5000/api" > .env
```

**Start frontend development server:**

```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

### 3. Database Setup

#### Option A: Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service
3. Update `MONGODB_URI` in backend `.env` to:
   ```
   MONGODB_URI=mongodb://localhost:27017/placement-portal
   ```

#### Option B: MongoDB Atlas (Cloud)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get connection string
4. Update `MONGODB_URI` in backend `.env` with your connection string

### 4. Create Admin User

You can create an admin user directly in MongoDB or use a registration script. For now, you can manually insert an admin user in MongoDB:

```javascript
// Connect to MongoDB and run:
db.users.insertOne({
  name: "Admin User",
  email: "admin@juit.ac.in",
  password: "$2a$12$hashedpassword", // Use bcrypt to hash password
  role: "admin",
  isEmailVerified: true,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Or modify the registration route temporarily to allow admin registration.

### 5. Email Configuration

For Gmail:
1. Enable 2-factor authentication
2. Generate an "App Password" in Google Account settings
3. Use the app password in `EMAIL_PASS` in `.env`

For other email providers, update `EMAIL_HOST` and `EMAIL_PORT` accordingly.

## Running the Application

1. **Start MongoDB** (if using local installation)

2. **Start Backend:**
   ```bash
   cd backend
   npm run dev
   ```

3. **Start Frontend** (in a new terminal):
   ```bash
   cd frontend
   npm run dev
   ```

4. **Open Browser:**
   - Navigate to `http://localhost:3000`
   - Register a new student account with a `@juit.ac.in` or `@jiit.ac.in` email
   - Check your email for verification link

## Features

### Student Features
- ✅ Sign up with college email verification
- ✅ Profile management
- ✅ Resume upload with auto-parsing
- ✅ Browse and apply to companies
- ✅ Track application status
- ✅ View academic information
- ✅ Notifications

### Admin Features
- ✅ Student management
- ✅ Company/drive management
- ✅ Application management
- ✅ Analytics dashboard
- ✅ Export reports (CSV)
- ✅ Webkiosk API integration

## Webkiosk API Integration

The Webkiosk API integration is configured in `backend/routes/webkiosk.routes.js`. 

**Note:** You'll need to:
1. Get API credentials from Jaypee Webkiosk
2. Update `WEBKIOSK_API_URL` and `WEBKIOSK_API_KEY` in `.env`
3. Implement the actual API calls based on Webkiosk API documentation
4. The current implementation is a placeholder

## Troubleshooting

### Backend Issues

- **MongoDB connection error:**
  - Check MongoDB is running
  - Verify `MONGODB_URI` in `.env` is correct
  - Check network/firewall settings

- **JWT errors:**
  - Ensure `JWT_SECRET` is set in `.env`
  - Clear browser localStorage if token issues occur

- **File upload errors:**
  - Ensure `uploads/resumes` directory exists
  - Check file size limits in `.env`

### Frontend Issues

- **API connection errors:**
  - Verify backend is running on port 5000
  - Check CORS settings in backend
  - Verify `VITE_API_URL` in frontend `.env`

- **Build errors:**
  - Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
  - Check Node.js version (should be v16+)

## Production Deployment

### Backend (Render/Heroku/Railway)

1. Set environment variables in your hosting platform
2. Deploy backend code
3. Ensure MongoDB Atlas is accessible from hosting platform
4. Configure file upload storage (S3 or similar)

### Frontend (Vercel/Netlify)

1. Build frontend: `npm run build`
2. Deploy `dist` folder
3. Set environment variable `VITE_API_URL` to production backend URL
4. Configure proxy/redirects if needed

## Project Structure

```
placement-portal/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & upload middleware
│   ├── utils/           # Helper functions
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── pages/       # React pages
│   │   ├── components/  # React components
│   │   ├── contexts/    # React contexts
│   │   └── App.tsx      # Main app component
│   └── package.json
└── README.md
```

## Support

For issues or questions:
- Check the troubleshooting section
- Review the code comments
- Contact the placement cell for Webkiosk API access

## License

MIT License - For Jaypee University use

