import Zone from '../model/Zone.js';


/**
 * Find the zone containing the given point.
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<Object|null>} - The zone document or null if not found.
 */
export const findZone = async (lat, lon) => {
  // GeoJSON Point: [longitude, latitude]
  const point = {
    type: 'Point',
    coordinates: [lon, lat]
  };

  // Find zones that intersect with the point
  // Sort by priority (descending) to handle overlaps
  const zones = await Zone.find({
    geometry: {
      $geoIntersects: {
        $geometry: point
      }
    }
  })
  .sort({ priority: -1 })
  .limit(1);

  return zones.length > 0 ? zones[0] : null;
};
