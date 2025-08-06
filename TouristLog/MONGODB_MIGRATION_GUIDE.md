# MongoDB Atlas Migration Guide

This guide explains how to migrate the Tourist Log Book application from the current in-memory/PostgreSQL storage to MongoDB Atlas.

## Prerequisites

1. **MongoDB Atlas Account**: Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. **Node.js MongoDB Driver**: We'll need to install the MongoDB driver
3. **Environment Variables**: You'll need to set up connection credentials

## Step 1: Create MongoDB Atlas Cluster

1. **Sign up for MongoDB Atlas** at https://cloud.mongodb.com/
2. **Create a new cluster**:
   - Choose the free tier (M0)
   - Select your preferred cloud provider and region
   - Name your cluster (e.g., "tourist-logbook")

3. **Configure Database Access**:
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Create a username and password (save these for later)
   - Set privileges to "Read and write to any database"

4. **Configure Network Access**:
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - For development, you can add `0.0.0.0/0` (allows access from anywhere)
   - For production, add only your specific IP addresses

5. **Get Connection String**:
   - Go to "Clusters" and click "Connect"
   - Choose "Connect your application"
   - Copy the connection string (it looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)

## Step 2: Install MongoDB Dependencies

Run this command in your project:

```bash
npm install mongodb mongoose @types/mongoose
```

## Step 3: Update Environment Variables

Add these to your `.env` file (create one if it doesn't exist):

```env
MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/tourist-logbook?retryWrites=true&w=majority
NODE_ENV=development
```

Replace:
- `your-username` with your MongoDB Atlas username
- `your-password` with your MongoDB Atlas password
- `your-cluster` with your cluster name

## Step 4: Create MongoDB Schema

Create a new file `server/mongodb.ts`:

```typescript
import mongoose from 'mongoose';

// Tourist Schema
const touristSchema = new mongoose.Schema({
  controlNumber: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

export const Tourist = mongoose.model('Tourist', touristSchema);

// Database connection
export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI environment variable is not set');
    }
    
    await mongoose.connect(uri);
    console.log('Connected to MongoDB Atlas');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};
```

## Step 5: Create MongoDB Storage Implementation

Create a new file `server/mongodb-storage.ts`:

```typescript
import { Tourist } from './mongodb';
import { type Tourist as TouristType, type InsertTourist, type AdminSettings } from '@shared/schema';

export class MongoStorage {
  private adminSettings: AdminSettings = { password: "admin123" };

  async getTourists(): Promise<TouristType[]> {
    const tourists = await Tourist.find().sort({ timestamp: -1 });
    return tourists.map(tourist => ({
      id: tourist._id.toString(),
      controlNumber: tourist.controlNumber,
      name: tourist.name,
      phone: tourist.phone,
      email: tourist.email,
      timestamp: tourist.timestamp
    }));
  }

  async getTouristById(id: string): Promise<TouristType | undefined> {
    const tourist = await Tourist.findById(id);
    if (!tourist) return undefined;
    
    return {
      id: tourist._id.toString(),
      controlNumber: tourist.controlNumber,
      name: tourist.name,
      phone: tourist.phone,
      email: tourist.email,
      timestamp: tourist.timestamp
    };
  }

  async createTourist(insertTourist: InsertTourist): Promise<TouristType> {
    const controlNumber = this.generateControlNumber();
    
    const tourist = new Tourist({
      ...insertTourist,
      controlNumber
    });
    
    const savedTourist = await tourist.save();
    
    return {
      id: savedTourist._id.toString(),
      controlNumber: savedTourist.controlNumber,
      name: savedTourist.name,
      phone: savedTourist.phone,
      email: savedTourist.email,
      timestamp: savedTourist.timestamp
    };
  }

  async deleteTourist(id: string): Promise<boolean> {
    const result = await Tourist.findByIdAndDelete(id);
    return result !== null;
  }

  async getTouristsByDate(date: string): Promise<TouristType[]> {
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);
    
    const tourists = await Tourist.find({
      timestamp: {
        $gte: startDate,
        $lt: endDate
      }
    }).sort({ timestamp: -1 });
    
    return tourists.map(tourist => ({
      id: tourist._id.toString(),
      controlNumber: tourist.controlNumber,
      name: tourist.name,
      phone: tourist.phone,
      email: tourist.email,
      timestamp: tourist.timestamp
    }));
  }

  async searchTourists(query: string): Promise<TouristType[]> {
    const tourists = await Tourist.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { controlNumber: { $regex: query, $options: 'i' } }
      ]
    }).sort({ timestamp: -1 });
    
    return tourists.map(tourist => ({
      id: tourist._id.toString(),
      controlNumber: tourist.controlNumber,
      name: tourist.name,
      phone: tourist.phone,
      email: tourist.email,
      timestamp: tourist.timestamp
    }));
  }

  async getAdminSettings(): Promise<AdminSettings> {
    return this.adminSettings;
  }

  private generateControlNumber(): string {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `TL${year}${month}${day}-${randomNum}`;
  }
}
```

## Step 6: Update Server Index

Update `server/index.ts` to use MongoDB:

```typescript
import express from "express";
import { connectDB } from "./mongodb";
import { MongoStorage } from "./mongodb-storage";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic } from "./vite";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Connect to MongoDB
connectDB();

// Replace the storage import
// Instead of: import { storage } from "./storage";
// Use: export const storage = new MongoStorage();

async function init() {
  const server = await registerRoutes(app);
  
  app.use(express.static("dist"));
  setupVite(app, server);
  serveStatic(app);

  const PORT = 5000;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

init().catch(console.error);
```

## Step 7: Update Routes File

Update `server/routes.ts` to use the MongoDB storage:

```typescript
// At the top of the file, replace:
// import { storage } from "./storage";
// With:
import { MongoStorage } from "./mongodb-storage";
const storage = new MongoStorage();
```

## Step 8: Testing the Migration

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the application**:
   ```bash
   npm run dev
   ```

3. **Test the functionality**:
   - Try adding a new tourist entry
   - Check if data persists after restarting the server
   - Test the admin panel sorting and searching
   - Verify PDF export works

## Step 9: Data Migration (Optional)

If you have existing data to migrate:

1. **Export existing data** using the current export feature
2. **Create a migration script** to import data to MongoDB
3. **Run the migration** before switching to MongoDB storage

## Production Deployment Considerations

1. **Environment Variables**: Set up proper environment variables in your production environment
2. **Database Security**: Use more restrictive network access rules
3. **Connection Pooling**: MongoDB driver handles this automatically
4. **Indexes**: Consider adding indexes for better performance:
   ```javascript
   // In MongoDB Atlas, create these indexes:
   // Index on controlNumber: { controlNumber: 1 }
   // Index on timestamp: { timestamp: -1 }
   // Text index for search: { name: "text", email: "text", phone: "text" }
   ```

## Troubleshooting

**Connection Issues**:
- Verify your connection string is correct
- Check if your IP address is whitelisted
- Ensure username/password are correct

**Performance Issues**:
- Add database indexes for frequently queried fields
- Consider pagination for large datasets

**Data Loss Prevention**:
- Enable automated backups in MongoDB Atlas
- Regularly test your backup restoration process

## Benefits of MongoDB Atlas

1. **Scalability**: Easily scale as your data grows
2. **Reliability**: Built-in replication and backups
3. **Security**: Enterprise-grade security features
4. **Monitoring**: Built-in monitoring and alerting
5. **Global Distribution**: Deploy data close to your users

This migration will give you a robust, scalable database solution that can grow with your tourist log book application.