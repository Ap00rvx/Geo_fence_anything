import express from 'express';
import cors from 'cors';
import { connectMongo } from './db/mongo.js';
import { PORT } from './config/config.js';
import locationRoutes from './routes/locationRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import zoneRoutes from './routes/zoneRoutes.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/locations', locationRoutes);
app.use('/vehicles', vehicleRoutes);
app.use('/zones', zoneRoutes);


// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Start server
const start = async () => {
  try {
    await connectMongo();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
