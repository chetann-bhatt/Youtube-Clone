import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let isConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/youtube_clone';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500, // Quick timeout if no local mongo
    });
    isConnected = true;
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.warn('⚠️ MongoDB connection failed:', error.message);
    console.log('ℹ️ Running backend in Mock/In-Memory fallback mode so you can test right away!');
  }
};

export const getDBStatus = () => isConnected;
