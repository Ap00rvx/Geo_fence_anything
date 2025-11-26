import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  vehicle_id: { type: String, required: true, index: true },
  ts: { type: Date, required: true },
  lat: { type: Number, required: true },
  lon: { type: Number, required: true },
  prev_zone: { type: String, default: null },
  curr_zone: { type: String, default: null },
  event_type: { 
    type: String, 
    enum: ['enter', 'exit', 'move', 'none'], 
    required: true 
  },
  meta: { type: Object },
  created_at: { type: Date, default: Date.now }
});

// Index for querying by vehicle and time
eventSchema.index({ vehicle_id: 1, ts: -1 });

const Event = mongoose.model('Event', eventSchema);

export default Event;
