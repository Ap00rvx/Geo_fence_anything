import Event from '../model/Event.js';
import { findZone } from './zoneService.js';
import { getVehicleState, updateVehicleState } from './stateService.js';


export const processLocationUpdate = async ({ vehicle_id, lat, lon, ts }) => {
  const timestamp = ts ? new Date(ts) : new Date();

  const currentState = await getVehicleState(vehicle_id);

  if (currentState && currentState.last_ts) {
    const lastTs = new Date(currentState.last_ts);
    if (timestamp <= lastTs) {
      return { status: 'ignored_old_event', event_type: 'none' };
    }
  }

  const zoneDoc = await findZone(lat, lon);
  const newZoneId = zoneDoc ? zoneDoc.zone_id : null;
  const prevZoneId = currentState ? currentState.zone_id : null;

  let eventType = 'none';

  const pZone = prevZoneId || null;
  const nZone = newZoneId || null;

  if (pZone === nZone) {
    eventType = 'none'; 
  } else if (!pZone && nZone) {
    eventType = 'enter';
  } else if (pZone && !nZone) {
    eventType = 'exit';
  } else if (pZone && nZone && pZone !== nZone) {
    eventType = 'move'; 
  }

  // 5. Append history to MongoDB
  const event = new Event({
    vehicle_id,
    ts: timestamp,
    lat,
    lon,
    prev_zone: pZone,
    curr_zone: nZone,
    event_type: eventType,
    meta: zoneDoc ? { zone_name: zoneDoc.name } : {}
  });

  await event.save();

 
  await updateVehicleState(vehicle_id, {
    zone_id: nZone || '', 
    last_ts: timestamp,
    lat,
    lon
  });

  return {
    status: 'ok',
    event_type: eventType,
    prev_zone: pZone,
    curr_zone: nZone
  };
};
