import { getVehicleState } from '../services/stateService.js';

export const getVehicleZone = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({ error: 'Vehicle ID is required' });
    }

    const state = await getVehicleState(id);

    if (!state) {
      return res.status(404).json({ error: 'Vehicle not found or no data available' });
    }

    // Format response to match requirements
    // { "vehicle_id":"veh123", "zone_id":"downtown", "last_ts":"...", "lat":..., "lon":... }
    const response = {
      vehicle_id: id,
      zone_id: state.zone_id || null,
      last_ts: state.last_ts,
      lat: parseFloat(state.lat),
      lon: parseFloat(state.lon)
    };

    res.status(200).json(response);

  } catch (error) {
    console.error('Error fetching vehicle state:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
