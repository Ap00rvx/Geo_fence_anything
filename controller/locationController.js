import { processLocationUpdate } from '../services/processor.js';

export const addLocation = async (req, res) => {
  try {
    const { vehicle_id, lat, lon, ts } = req.body;

    // Basic validation
    if (!vehicle_id || lat === undefined || lon === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: vehicle_id, lat, lon' 
      });
    }

    const result = await processLocationUpdate({ vehicle_id, lat, lon, ts });

    // If the event was ignored because it's old, we still return 200 but with status info
    // or 200 OK as per requirements "always returns 200 unless validation error"
    res.status(200).json(result);

  } catch (error) {
    console.error('Error processing location:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
