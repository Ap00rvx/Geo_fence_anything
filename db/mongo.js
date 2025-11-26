import mongoose from 'mongoose';
import { MONGO_URI } from '../config/config.js';

export const connectMongo = async () => {
  try {
    await mongoose.connect(MONGO_URI, {
      dbName: 'geofence', // Explicitly set DB name
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

export const disconnectMongo = async () => {
  await mongoose.disconnect();
  console.log('MongoDB disconnected');
};

