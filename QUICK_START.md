# 🚗 Car Robbery Feature - Quick Start Guide

## What This Does
When you steal a car in the game, a random follower (Polandball 🇵🇱 or Cat 🐱) appears and follows 3 meters behind you. Each additional car you steal adds another follower!

## How to Use
1. **Start the game** at http://localhost:8000
2. **Walk to a parked car** (yellow dot on the minimap)
3. **Press F to steal the car**
4. **See the message**: "🚗 Beszálltál. F: kiszállás. Követők: 1 (🐱 Cat (1))"
5. **Drive around** - your follower will stay 3m behind!
6. **Steal more cars** to accumulate more followers

## What You'll See
- **Minimap**: Followers appear as red dots (different from yellow parked cars)
- **Console**: Message shows follower emoji and name
- **In-game**: Followers position is calculated based on vehicle heading

## Example Journey
```
1st car stolen  → 1 follower (might be 🇵🇱 Polandball)
2nd car stolen  → 2 followers (🐱 Cat joins)
3rd car stolen  → 3 followers (🇵🇱 Polandball again)
5th car stolen  → 5 followers total following you!
```

## Features
✅ Random follower selection (Polandball or Cat)
✅ Accurate 3-meter distance calculation
✅ Real-time position updates
✅ Minimap visualization
✅ No end condition - collect as many as you want!
✅ Completely transparent - no impact on missions

## Technical Details
- **System File**: `car-robbery.js` (88 lines)
- **Integration**: Modified 3 functions in `index.html`
- **Tests**: All passing ✅
- **Performance**: Minimal CPU overhead

## Files Added
- `car-robbery.js` - Main system (88 lines)
- `car-robbery.test.js` - Unit tests (100% pass rate)
- `test-robbery.html` - Browser tests
- `CAR_ROBBERY_FEATURE.md` - Full documentation

## Code Integration Points

### 1. Script Loading (index.html)
```html
<script src="car-robbery.js"></script>
```

### 2. System Initialization (index.html)
```javascript
const robberySystem=new CarRobberySystem();
```

### 3. Vehicle Theft Recording (toggleCar function)
```javascript
robberySystem.recordVehicleTheft(v);
const followerCount=robberySystem.getFollowerCount();
const followersList=robberySystem.getFollowersList();
msg('🚗 Beszálltál. F: kiszállás. Követők: '+followerCount+' ('+followersList+')',true);
```

### 4. Frame Update (step function)
```javascript
robberySystem.update(curV);
```

### 5. Minimap Rendering (drawMap function)
```javascript
g.fillStyle='#ff6b6b';
for(const follower of robberySystem.getFollowerPositions()){
  if(Math.abs(follower.x-cx)<500&&Math.abs(follower.z-cz)<500){
    g.beginPath();
    g.arc(follower.x-cx,follower.z-cz,Math.max(1.2,2/k),0,7);
    g.fill();
  }
}
```

## Testing
Run tests with:
```bash
node car-robbery.test.js
```

Output:
```
✅ All 7 tests passed!
```

## Customization Ideas
Want to modify the system? Here's what you can change:

```javascript
// In Follower class:
this.distance = 3;  // Change follower distance (in meters)

// In CarRobberySystem:
FOLLOWER_TYPES = ['polandball', 'cat', 'dog']  // Add more types

// In drawMap function:
g.fillStyle='#ff6b6b';  // Change minimap color
Math.max(1.2, 2/k)      // Change dot size
```

## Gameplay Tips
- The more cars you steal, the more followers you have!
- Followers appear as red dots on your minimap
- Followers don't affect game missions or score
- Perfect for sandbox exploration and experimentation
- No performance penalty, even with many followers

## Known Limitations
- Followers are purely visual (no interaction)
- Not saved between game sessions (in-memory only)
- No 3D models in game world (minimap only for now)
- Random selection (can't choose follower type)

## Future Enhancements
Could add:
- 3D followers visible in the game world
- Persistent follower count saved to local storage
- Challenges/achievements for collecting followers
- Customizable follower appearance
- Sound effects when followers join
- Leaderboard of most followers collected

---

**Enjoy collecting your followers! 🚗👥**
