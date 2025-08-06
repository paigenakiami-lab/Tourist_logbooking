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
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/tourist-logbook';
    
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
    
    // Import and switch to MongoDB storage after successful connection
    const { storage } = await import('./storage-manager');
    (storage as any).switchToMongo();
    
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.log('Falling back to in-memory storage');
    return false;
  }
};