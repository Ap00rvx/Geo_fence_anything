import assert from 'assert';

const API_URL = 'http://localhost:3000';
const VEHICLE_ID = 'integration-test-car-1';

// Coordinates based on seeded "Downtown" zone
// Downtown: Lon [77.590, 77.600], Lat [12.970, 12.980]
const OUTSIDE_POINT = { lat: 12.975, lon: 77.580 };
const INSIDE_POINT = { lat: 12.975, lon: 77.595 };
const INSIDE_POINT_MOVED = { lat: 12.976, lon: 77.595 };

const runIntegrationTest = async () => {
  console.log('--- Starting Integration Test ---\n');

  try {
    // 1. Test GET /zones
    console.log('1. Testing GET /zones...');
    const zonesRes = await fetch(`${API_URL}/zones`);
    assert.strictEqual(zonesRes.status, 200, 'GET /zones should return 200');
    const zonesData = await zonesRes.json();
    assert(Array.isArray(zonesData.zones), 'Response should contain zones array');
    assert(zonesData.totalZones >= 2, 'Should have at least 2 seeded zones');
    console.log('   ✅ GET /zones passed');

    // 2. Test POST /locations (Outside)
    console.log('\n2. Testing POST /locations (Outside)...');
    const res1 = await postLocation(OUTSIDE_POINT);
    // We don't strictly assert event_type here because it depends on previous state,
    // but we expect it to NOT be 'enter'.
    console.log(`   Response: ${res1.event_type}, Current Zone: ${res1.curr_zone}`);
    
    // Verify State
    const state1 = await getVehicleState();
    assert.strictEqual(state1.zone_id, null, 'Vehicle should be in no zone');
    console.log('   ✅ State verified (Outside)');

    // 3. Test POST /locations (Enter Zone)
    console.log('\n3. Testing POST /locations (Enter Downtown)...');
    const res2 = await postLocation(INSIDE_POINT);
    assert.strictEqual(res2.event_type, 'enter', 'Should trigger enter event');
    assert.strictEqual(res2.curr_zone, 'downtown', 'Current zone should be downtown');
    console.log('   ✅ Enter event verified');

    // Verify State
    const state2 = await getVehicleState();
    assert.strictEqual(state2.zone_id, 'downtown', 'State should reflect downtown zone');
    console.log('   ✅ State verified (Inside)');

    // 4. Test POST /locations (Move Inside Zone)
    console.log('\n4. Testing POST /locations (Move Inside)...');
    const res3 = await postLocation(INSIDE_POINT_MOVED);
    // Depending on implementation, this is 'none' or 'move'. 
    // Our processor.js: if (pZone === nZone) eventType = 'none';
    assert.strictEqual(res3.event_type, 'none', 'Should be none event for movement within zone'); 
    assert.strictEqual(res3.curr_zone, 'downtown', 'Should still be in downtown');
    console.log('   ✅ Move (none) event verified');

    // 5. Test POST /locations (Exit Zone)
    console.log('\n5. Testing POST /locations (Exit Downtown)...');
    const res4 = await postLocation(OUTSIDE_POINT);
    assert.strictEqual(res4.event_type, 'exit', 'Should trigger exit event');
    assert.strictEqual(res4.curr_zone, null, 'Current zone should be null');
    assert.strictEqual(res4.prev_zone, 'downtown', 'Previous zone should be downtown');
    console.log('   ✅ Exit event verified');

    // Verify State
    const state4 = await getVehicleState();
    assert.strictEqual(state4.zone_id, null, 'State should be null');
    console.log('   ✅ State verified (Exited)');

    console.log('\n--- Integration Test Passed Successfully! ---');

  } catch (error) {
    console.error('\n❌ Test Failed:', error.message);
    if (error.actual !== undefined) {
      console.error(`   Expected: ${error.expected}`);
      console.error(`   Actual:   ${error.actual}`);
    }
    process.exit(1);
  }
};

const postLocation = async ({ lat, lon }) => {
  const res = await fetch(`${API_URL}/locations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      vehicle_id: VEHICLE_ID,
      lat,
      lon,
      ts: new Date().toISOString()
    })
  });
  assert.strictEqual(res.status, 200, 'POST /locations should return 200');
  return res.json();
};

const getVehicleState = async () => {
  const res = await fetch(`${API_URL}/vehicles/${VEHICLE_ID}/zone`);
  assert.strictEqual(res.status, 200, 'GET /vehicles/:id/zone should return 200');
  return res.json();
};

runIntegrationTest();
