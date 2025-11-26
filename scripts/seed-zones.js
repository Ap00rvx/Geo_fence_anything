import mongoose from 'mongoose';
import { connectMongo, disconnectMongo } from '../db/mongo.js';
import Zone from '../model/Zone.js';

const seedZones = async () => {
  await connectMongo();

  const zones = [
    {
      zone_id: 'downtown',
      name: 'Downtown',
      priority: 10,
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [77.590, 12.970],
          [77.600, 12.970],
          [77.600, 12.980],
          [77.590, 12.980],
          [77.590, 12.970] // Closed ring
        ]]
      },
      metadata: { type: 'urban' }
    },
    {
      zone_id: 'airport',
      name: 'International Airport',
      priority: 5,
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [77.700, 13.190],
          [77.710, 13.190],
          [77.710, 13.200],
          [77.700, 13.200],
          [77.700, 13.190]
        ]]
      },
      metadata: { type: 'transport' }
    }
  ];

  try {
    await Zone.deleteMany({});
    console.log('Cleared existing zones');

    await Zone.insertMany(zones);
    console.log('Seeded zones successfully');

    // Explicitly create the index to be sure
    await Zone.collection.createIndex({ geometry: '2dsphere' });
    console.log('Created 2dsphere index on geometry');

  } catch (err) {
    console.error('Error seeding zones:', err);
  } finally {
    await disconnectMongo();
  }
};

seedZones();
