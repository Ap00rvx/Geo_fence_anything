import mongoose from 'mongoose';

const zoneSchema = new mongoose.Schema({
  zone_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  priority: { type: Number, default: 0 },
  geometry: {
    type: {
      type: String,
      enum: ['Polygon'],
      required: true
    },
    coordinates: {
      type: [[[Number]]], // Array of arrays of arrays of numbers
      required: true
    }
  },
  metadata: { type: Object }
});

// Create 2dsphere index for geospatial queries
zoneSchema.index({ geometry: '2dsphere' });

const Zone = mongoose.model('Zone', zoneSchema);

export default Zone;
