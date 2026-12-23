(function(root){
  'use strict';

  const FOLLOWERS = {
    POLANDBALL: 'polandball',
    CAT: 'cat'
  };

  const FOLLOWER_TYPES = Object.values(FOLLOWERS);

  class Follower {
    constructor(vehicleIndex, type) {
      this.vehicleIndex = vehicleIndex;
      this.type = type;
      this.distance = 3; // 3 meters behind
      this.x = 0;
      this.z = 0;
      this.h = 0;
    }

    update(vehicleX, vehicleZ, vehicleH) {
      // Keep the follower 3m behind the vehicle
      this.x = vehicleX - Math.sin(vehicleH) * this.distance;
      this.z = vehicleZ + Math.cos(vehicleH) * this.distance;
      this.h = vehicleH;
    }

    getEmoji() {
      return this.type === FOLLOWERS.POLANDBALL ? '🇵🇱' : '🐱';
    }

    getDisplayName() {
      return this.type === FOLLOWERS.POLANDBALL ? 'Polandball' : 'Cat';
    }
  }

  class CarRobberySystem {
    constructor() {
      this.stolenVehicles = [];
      this.followers = [];
    }

    addFollowerToVehicle(vehicleIndex) {
      const type = FOLLOWER_TYPES[Math.floor(Math.random() * FOLLOWER_TYPES.length)];
      const follower = new Follower(vehicleIndex, type);
      this.followers.push(follower);
      return follower;
    }

    getFollowerForVehicle(vehicleIndex) {
      return this.followers.find(f => f.vehicleIndex === vehicleIndex);
    }

    recordVehicleTheft(vehicleObj) {
      const theft = {
        vehicleObj,
        vehicleIndex: this.stolenVehicles.length,
        timestamp: Date.now(),
        follower: this.addFollowerToVehicle(this.stolenVehicles.length)
      };
      this.stolenVehicles.push(theft);
      return theft;
    }

    update(curVehicle) {
      if (!curVehicle) return;

      this.followers.forEach(follower => {
        if (follower.vehicleIndex <= this.stolenVehicles.length - 1) {
          const theft = this.stolenVehicles[follower.vehicleIndex];
          if (theft && theft.vehicleObj) {
            follower.update(
              theft.vehicleObj.x,
              theft.vehicleObj.z,
              theft.vehicleObj.h
            );
          }
        }
      });
    }

    getFollowerCount() {
      return this.followers.length;
    }

    getFollowersList() {
      return this.stolenVehicles.map((theft, idx) => {
        const follower = theft.follower;
        return `${follower.getEmoji()} ${follower.getDisplayName()} (${idx + 1})`;
      }).join(', ');
    }

    getStolenVehicleCount() {
      return this.stolenVehicles.length;
    }

    getFollowerPositions() {
      return this.followers.map(f => ({
        x: f.x,
        z: f.z,
        h: f.h,
        emoji: f.getEmoji(),
        type: f.type
      }));
    }
  }

  root.CarRobberySystem = CarRobberySystem;
  root.FOLLOWERS = FOLLOWERS;

})(window);
