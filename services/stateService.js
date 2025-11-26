import redis from '../db/redis.js';

const KEY_PREFIX = 'vehicle:';
const KEY_SUFFIX = ':state';

/**
 * Get the current state of a vehicle from Redis.
 * @param {string} vehicleId 
 * @returns {Promise<Object|null>}
 */
export const getVehicleState = async (vehicleId) => {
  const key = `${KEY_PREFIX}${vehicleId}${KEY_SUFFIX}`;
  const state = await redis.hgetall(key);
  
  // Upstash/Redis returns null or empty object if key doesn't exist
  if (!state || Object.keys(state).length === 0) {
    return null;
  }
  return state;
};

/**
 * Update the vehicle state in Redis.
 * @param {string} vehicleId 
 * @param {Object} newState - { zone_id, last_ts, lat, lon }
 */
export const updateVehicleState = async (vehicleId, newState) => {
  const key = `${KEY_PREFIX}${vehicleId}${KEY_SUFFIX}`;
  
  // We store everything as strings/numbers. 
  // Ensure last_ts is ISO string if it's a Date object
  const payload = {
    ...newState,
    last_ts: newState.last_ts instanceof Date ? newState.last_ts.toISOString() : newState.last_ts
  };

  await redis.hset(key, payload);
};
