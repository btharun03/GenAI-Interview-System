# MongoDB Setup Guide

## Option 1: Local MongoDB (Current Default)
```bash
# Install MongoDB locally
# Windows: Download from https://www.mongodb.com/try/download/community
# Start MongoDB service
mongod --dbpath "C:\data\db"
```

## Option 2: MongoDB Atlas (Cloud)
1. Create account at https://cloud.mongodb.com
2. Create a new cluster
3. Get connection string
4. Update .env file:

```env
# Replace with your Atlas connection string
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/interview-practice?retryWrites=true&w=majority
```

## Current Configuration
- **Default**: Local MongoDB (localhost:27017)
- **Fallback**: Automatic fallback to local if Atlas fails
- **Database Name**: interview-practice

## Collections Created
- `sessions` - User interview sessions
- `scores` - Interview scores and feedback
- `questions` - Generated question packs

## Connection Status
Check `/api/health` endpoint for database status.