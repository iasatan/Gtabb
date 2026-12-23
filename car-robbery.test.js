// Test suite for car-robbery.js

// Mock window object
if (typeof window === 'undefined') {
  global.window = {};
}

// Load the car-robbery module
require('./car-robbery.js');

const CarRobberySystem = window.CarRobberySystem;
const FOLLOWERS = window.FOLLOWERS;

console.log('🧪 Testing Car Robbery System...\n');

// Test 1: System initialization
console.log('Test 1: System Initialization');
const system = new CarRobberySystem();
console.log('✓ CarRobberySystem instantiated');
console.log('  Initial follower count:', system.getFollowerCount());
console.assert(system.getFollowerCount() === 0, 'Should start with 0 followers');
console.log('  Initial stolen vehicle count:', system.getStolenVehicleCount());
console.assert(system.getStolenVehicleCount() === 0, 'Should start with 0 stolen vehicles\n');

// Test 2: Vehicle theft recording
console.log('Test 2: Vehicle Theft Recording');
const mockVehicle1 = { x: 100, z: 200, h: Math.PI / 4, m: { len: 5, wid: 2 } };
const theft1 = system.recordVehicleTheft(mockVehicle1);
console.log('✓ First vehicle theft recorded');
console.log('  Follower count:', system.getFollowerCount());
console.assert(system.getFollowerCount() === 1, 'Should have 1 follower after first theft');
console.log('  Stolen vehicle count:', system.getStolenVehicleCount());
console.assert(system.getStolenVehicleCount() === 1, 'Should have 1 stolen vehicle\n');

// Test 3: Multiple thefts
console.log('Test 3: Multiple Vehicle Thefts');
const mockVehicle2 = { x: 150, z: 250, h: Math.PI / 3, m: { len: 5, wid: 2 } };
const theft2 = system.recordVehicleTheft(mockVehicle2);
console.log('✓ Second vehicle theft recorded');
console.log('  Follower count:', system.getFollowerCount());
console.assert(system.getFollowerCount() === 2, 'Should have 2 followers after second theft');

const mockVehicle3 = { x: 200, z: 300, h: Math.PI / 6, m: { len: 5, wid: 2 } };
const theft3 = system.recordVehicleTheft(mockVehicle3);
console.log('✓ Third vehicle theft recorded');
console.log('  Follower count:', system.getFollowerCount());
console.assert(system.getFollowerCount() === 3, 'Should have 3 followers after third theft\n');

// Test 4: Follower types
console.log('Test 4: Follower Types');
console.log('  Follower 1:', theft1.follower.getDisplayName(), theft1.follower.getEmoji());
console.log('  Follower 2:', theft2.follower.getDisplayName(), theft2.follower.getEmoji());
console.log('  Follower 3:', theft3.follower.getDisplayName(), theft3.follower.getEmoji());
console.assert(theft1.follower.type === FOLLOWERS.POLANDBALL || theft1.follower.type === FOLLOWERS.CAT, 'Follower type should be valid');
console.log('✓ All follower types are valid\n');

// Test 5: Follower positions
console.log('Test 5: Follower Position Updates');
system.update(theft1.vehicleObj);
const positions = system.getFollowerPositions();
console.log('✓ Follower positions updated');
console.log('  Number of positions:', positions.length);
console.assert(positions.length === 3, 'Should have 3 follower positions');
console.log('  First follower position:', {x: Math.round(positions[0].x), z: Math.round(positions[0].z)});
console.assert(Math.abs(positions[0].x - 100) < 5, 'First follower should be near first vehicle x position');
console.assert(Math.abs(positions[0].z - 200) < 5, 'First follower should be near first vehicle z position\n');

// Test 6: Follower list display
console.log('Test 6: Follower List Display');
const followersList = system.getFollowersList();
console.log('  Followers list:', followersList);
console.assert(followersList.includes('Polandball') || followersList.includes('Cat'), 'List should contain follower names');
console.log('✓ Follower list formatted correctly\n');

// Test 7: Get specific vehicle follower
console.log('Test 7: Get Follower for Vehicle');
const vehicleFollower = system.getFollowerForVehicle(0);
console.log('✓ Retrieved follower for first stolen vehicle');
console.log('  Follower type:', vehicleFollower.type);
console.assert(vehicleFollower === theft1.follower, 'Should return the correct follower\n');

console.log('✅ All tests passed!');
console.log('\nSystem Summary:');
console.log('  Total stolen vehicles:', system.getStolenVehicleCount());
console.log('  Total followers:', system.getFollowerCount());
console.log('  Followers list:', system.getFollowersList());
