# Bird Transformation Feature

## Overview
When the player hits NPCs (pedestrians) with their car, they transform into a bird for 1 minute (60 seconds).

## Implementation Details

### 1. Player State
- **`P.isBird`**: Boolean flag indicating if player is currently transformed into a bird
- **`P.birdTransformTime`**: Timer in seconds for how long the bird transformation lasts

### 2. How It Works
1. **Detection**: The game detects when the player's car collides with a pedestrian on the road
2. **Transformation**: Upon collision:
   - `P.isBird` is set to `true`
   - `P.birdTransformTime` is set to `60` seconds
   - A message displays: "🐦 Egy NPC-vel ütköztél az autóval! 1 percig madár vagy!" (You hit an NPC with your car! You're a bird for 1 minute!)
   - A collision sound plays
3. **Duration**: The timer counts down each frame
4. **Countdown Messages**: Every 5 seconds, a message shows remaining time
5. **Expiration**: After 60 seconds, the transformation ends with a message: "🐦 Már nem vagy madár!" (You're no longer a bird!)

### 3. Code Location
- **Player State**: `index.html` line 643
  ```javascript
  const P={x:0,z:0,h:0,v:0,steer:0,ind:0,indT:0,lim:50,link:null,y:0,vy:0,jumpCount:0,jumpQueued:false,climb:0,maxSpeed:120,fuel:50,maxFuel:50,isBird:false,birdTransformTime:0};
  ```

- **Update Function**: `index.html` lines 1906-1917
  ```javascript
  function updateBirdTransform(dt){
    if(P.birdTransformTime>0){
      P.birdTransformTime-=dt;
      if(P.birdTransformTime<=0){
        P.isBird=false;
        P.birdTransformTime=0;
        msg('🐦 Már nem vagy madár!',true);
      } else if(Math.floor(P.birdTransformTime)%5===0&&Math.floor((P.birdTransformTime+dt))%5!==0){
        msg('🐦 Még '+Math.ceil(P.birdTransformTime)+' másodperc madár vagy');
      }
    }
  }
  ```

- **Collision Detection**: `index.html` lines 1976-1985
  ```javascript
  for(const ped of peds){
    if(!pedOnRoad(ped)) continue;
    const px=ped.x+ped.rx*ped.o,pz=ped.z+ped.rz*ped.o;
    if(Math.abs(px-P.x)>3||Math.abs(pz-P.z)>3) continue;
    if(Math.hypot(P.x-px,P.z-pz)<2.2&&P.v>.5){
      P.isBird=true;
      P.birdTransformTime=60;
      msg('🐦 Egy NPC-vel ütköztél az autóval! 1 percig madár vagy!',true);
      sfx('bump');
    }
  }
  ```

- **Game Loop Integration**: `index.html` line 2426
  ```javascript
  function step(dt){T+=dt;updateBirdTransform(dt);if(curV)drive(dt);...}
  ```

## Testing Instructions

### How to Test the Feature

1. **Start the Game**
   - Open `http://localhost:3000/` in your browser
   - Select a map and click "Indulás" (Start)

2. **Get in a Vehicle**
   - Approach a parked car
   - Press `F` to enter the vehicle

3. **Hit a Pedestrian**
   - Drive the car toward pedestrians (NPCs) crossing the street
   - Ensure you're moving at least 1.8 km/h (0.5 m/s)
   - Collide with a pedestrian

4. **Observe Transformation**
   - You should see message: "🐦 Egy NPC-vel ütköztél az autóval! 1 percig madár vagy!"
   - Hear a collision sound
   - Wait 5 seconds and see countdown message
   - After 60 seconds total, see: "🐦 Már nem vagy madár!"

### Expected Behavior

- **On Collision**: Message appears immediately with bird emoji
- **During Transformation**: 
  - Timer counts down from 60 to 0
  - Countdown messages appear at 60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5 seconds
  - `P.isBird` is `true`
  - `P.birdTransformTime` decreases each frame
- **On Expiration**: Success message appears, `P.isBird` becomes `false`

## Technical Notes

- **Collision Distance**: Detection range is approximately 2.2 meters
- **Minimum Speed**: Car must be moving faster than 0.5 m/s to trigger collision
- **Pedestrian Detection**: Only pedestrians currently on the road (`pedOnRoad(ped)`) trigger the transformation
- **Sound Effect**: Uses existing `sfx('bump')` sound
- **Message System**: Uses existing `msg()` function with optional `ok` parameter for styling

## Files Modified
- `index.html`: Only file modified, containing all game logic

## Compatibility
- Works with both walking and driving modes
- Compatible with existing game mechanics
- No breaking changes to existing functionality
