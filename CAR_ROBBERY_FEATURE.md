# 🚗 Car Robbery System - Feature Documentation

## Overview
The Car Robbery System allows players in the Gtabb game to steal vehicles and accumulate followers (polandball 🇵🇱 or cat 🐱) that follow 3 meters behind each stolen vehicle. This is a free-form mechanic with no specific end goal - players can simply enjoy collecting followers as they rob more cars.

## How It Works

### Core Mechanics
1. **Stealing Vehicles**: When you press `F` to enter any parked vehicle, that vehicle is recorded as "stolen"
2. **Random Followers**: Each stolen vehicle receives a random follower (either Polandball or Cat)
3. **Following Behavior**: Followers stay exactly 3 meters behind the vehicle in a consistent position
4. **Accumulation**: Each new vehicle you steal adds another follower to your collection
5. **Display**: All followers are shown on the minimap with a red dot indicator

### Visual Feedback
- **Console Message**: When you enter a vehicle, you'll see: `🚗 Beszálltál. F: kiszállás. Követők: X (follower list)`
- **Minimap**: Followers appear as red dots on the minimap (smaller than parked vehicles)
- **Follower List**: The message shows all follower names and their emojis

## Implementation Details

### Files
- `car-robbery.js` - Main module containing the CarRobberySystem class
- `index.html` - Modified to integrate the system with the game
- `car-robbery.test.js` - Unit tests for the system
- `test-robbery.html` - Browser-based integration tests

### Key Classes

#### CarRobberySystem
Main class that manages all vehicle thefts and followers.

**Methods:**
- `recordVehicleTheft(vehicleObj)` - Register a stolen vehicle and create a follower
- `update(curVehicle)` - Update all follower positions each frame
- `getFollowerCount()` - Get number of active followers
- `getStolenVehicleCount()` - Get number of stolen vehicles
- `getFollowersList()` - Get formatted string of all followers
- `getFollowerPositions()` - Get array of current follower positions with their data

#### Follower
Represents a single follower entity.

**Properties:**
- `vehicleIndex` - Which stolen vehicle this follower is attached to
- `type` - Either 'polandball' or 'cat'
- `distance` - Always 3 meters behind the vehicle
- `x, z` - Current world coordinates
- `h` - Current heading/rotation

**Methods:**
- `update(vehicleX, vehicleZ, vehicleH)` - Update position based on parent vehicle
- `getEmoji()` - Return emoji representation (🇵🇱 or 🐱)
- `getDisplayName()` - Return human-readable name

## Integration Points

### In toggleCar() function
```javascript
robberySystem.recordVehicleTheft(v);
const followerCount=robberySystem.getFollowerCount();
const followersList=robberySystem.getFollowersList();
msg('🚗 Beszálltál. F: kiszállás. Követők: '+followerCount+' ('+followersList+')',true);
```
When a vehicle is entered, a theft is recorded and a message is shown.

### In step() function
```javascript
robberySystem.update(curV);
```
Each frame, follower positions are updated based on the current vehicle position.

### In drawMap() function
```javascript
g.fillStyle='#ff6b6b';for(const follower of robberySystem.getFollowerPositions()){
  if(Math.abs(follower.x-cx)<500&&Math.abs(follower.z-cz)<500){
    g.beginPath();g.arc(follower.x-cx,follower.z-cz,Math.max(1.2,2/k),0,7);g.fill();
  }
}
```
Followers are drawn on the minimap as red dots.

## Game Flow

1. Player walks around the city
2. Player approaches a parked vehicle
3. Player presses `F` to enter the vehicle
4. Vehicle theft is recorded
5. Random follower (polandball or cat) is created
6. Follower is positioned 3m behind the vehicle
7. Player receives message: "🚗 Beszálltál. F: kiszállás. Követők: 1 (🐱 Cat (1))"
8. As player drives, the follower maintains its 3m distance
9. When player steals another vehicle, a new follower is added
10. All followers appear on the minimap as red dots
11. Process repeats indefinitely

## Technical Specifications

### Follower Distance
- Fixed at exactly 3 meters behind the vehicle
- Calculated as: `follower_x = vehicle_x - sin(vehicle_heading) * 3`
- Calculated as: `follower_z = vehicle_z + cos(vehicle_heading) * 3`

### Follower Types
- **Polandball (🇵🇱)**: Randomly selected with 50% probability
- **Cat (🐱)**: Randomly selected with 50% probability
- Pure random selection on each vehicle theft

### Map Rendering
- Followers appear in red (#ff6b6b) to distinguish from parked vehicles (yellow #ffe14d)
- Radius scales with map zoom level
- Only followers within 500m are drawn

### Performance Considerations
- Lightweight O(n) updates per frame
- No physics simulation required
- Simple position calculations
- No collision detection needed

## Testing

### Unit Tests (car-robbery.test.js)
Run with: `node car-robbery.test.js`

Tests cover:
- System initialization
- Vehicle theft recording
- Multiple thefts
- Follower types randomization
- Position updates
- Display methods

All tests pass ✅

### Browser Integration Tests (test-robbery.html)
Open in browser to verify:
- Class availability in browser environment
- Module export correctness
- Integration with game code
- Display message formatting

## Future Enhancement Ideas
1. **Leaderboard**: Track most followers collected
2. **Challenges**: Steal X vehicles in Y time
3. **Special Events**: Double followers on certain days
4. **Persistent Storage**: Save follower count between sessions
5. **3D Rendering**: Render follower models in the game world (not just minimap)
6. **Interactions**: Press key to interact with followers
7. **Sounds**: Play sound effects when followers join/follow
8. **Formations**: Arrange followers in specific patterns

## Notes
- Followers don't interact with the game world - they're purely cosmetic
- No impact on mission completion or game score
- System is independent and can be enabled/disabled easily
- All follower data is stored in memory (not persistent)
- The feature works with both walking and driving mechanics

## Troubleshooting

### Followers not appearing
- Check browser console for errors
- Verify `car-robbery.js` is loaded
- Check that minimap is visible

### Incorrect follower count
- Clear browser cache and reload
- Check that vehicles are being added to the system

### Performance issues
- Monitor with browser dev tools
- Should add minimal CPU overhead
- If lag occurs, could reduce update frequency in step()

## Credits
- Feature design: Car Robbery Mechanic
- Implementation: Gtabb Game Enhancement
- Testing: Comprehensive unit and integration tests
