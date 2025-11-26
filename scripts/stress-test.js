import { setTimeout } from 'timers/promises';

const API_URL = 'http://localhost:3000/locations';
const NUM_VEHICLES = 50; // Number of concurrent vehicles
const STEPS = 20;        // Number of location updates per vehicle
const DELAY_MS = 200;    // Delay between updates for a single vehicle

// Downtown Zone Bounds: Lon [77.590, 77.600], Lat [12.970, 12.980]
// We will move from West (Outside) to East (Inside)
const START_LON = 77.580;
const END_LON = 77.595;
const LAT = 12.975;

const runStressTest = async () => {
  console.log(`Starting stress test with ${NUM_VEHICLES} vehicles, ${STEPS} steps each...`);
  const startTime = Date.now();
  
  const vehiclePromises = Array.from({ length: NUM_VEHICLES }, (_, i) => simulateVehicle(`stress-car-${i}`));

  const results = await Promise.all(vehiclePromises);
  
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  
  const totalRequests = NUM_VEHICLES * STEPS;
  const totalErrors = results.reduce((acc, r) => acc + r.errors, 0);
  const totalEvents = results.reduce((acc, r) => acc + r.events, 0);

  console.log('\n--- Stress Test Complete ---');
  console.log(`Duration: ${duration.toFixed(2)}s`);
  console.log(`Total Requests: ${totalRequests}`);
  console.log(`Throughput: ${(totalRequests / duration).toFixed(2)} req/s`);
  console.log(`Errors: ${totalErrors}`);
  console.log(`Significant Events (enter/exit): ${totalEvents}`);
};

const simulateVehicle = async (vehicleId) => {
  let errors = 0;
  let events = 0;

  for (let i = 0; i < STEPS; i++) {
    // Interpolate position
    const progress = i / (STEPS - 1);
    const currentLon = START_LON + (END_LON - START_LON) * progress;
    
    const payload = {
      vehicle_id: vehicleId,
      lat: LAT,
      lon: currentLon,
      ts: new Date().toISOString()
    };

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        errors++;
        console.error(`[${vehicleId}] Error: ${res.status}`);
      } else {
        const data = await res.json();
        if (data.event_type !== 'none' && data.event_type !== 'move') {
          events++;
          console.log(`[${vehicleId}] Event: ${data.event_type} at step ${i}`);
        }
      }
    } catch (err) {
      errors++;
      console.error(`[${vehicleId}] Request failed: ${err.message}`);
    }

    // Random jitter to avoid perfect synchronization
    await setTimeout(DELAY_MS + Math.random() * 50);
  }

  return { errors, events };
};

runStressTest();
