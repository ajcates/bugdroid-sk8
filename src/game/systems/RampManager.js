// RampManager system for spawning and managing ramps

class RampManager {
  constructor(worldContainer, groundY) {
    this.worldContainer = worldContainer;
    this.groundY = groundY;
    this.ramps = [];
    this.pool = [];
    this.nextSpawnX = 500; // First ramp spawn position (sooner than obstacles)
    this.poolSize = 10;

    // Initialize object pool
    this.initPool();
  }

  initPool() {
    for (let i = 0; i < this.poolSize; i++) {
      const ramp = new Ramp();
      this.worldContainer.addChild(ramp.container);
      this.pool.push(ramp);
    }
  }

  getFromPool() {
    // Get inactive ramp from pool
    for (let ramp of this.pool) {
      if (!ramp.active) {
        return ramp;
      }
    }

    // If no inactive ramps, create a new one
    const ramp = new Ramp();
    this.worldContainer.addChild(ramp.container);
    this.pool.push(ramp);
    return ramp;
  }

  spawn(cameraX) {
    const spawnX = -cameraX + CONFIG.OBSTACLE_SPAWN_X;

    // Check if it's time to spawn
    if (spawnX < this.nextSpawnX) {
      return null;
    }

    // Get ramp from pool
    const ramp = this.getFromPool();

    // Initialize ramp
    ramp.init(spawnX, this.groundY);
    ramp.container.visible = true;
    this.ramps.push(ramp);

    // Calculate next spawn position (ramps spawn less frequently than obstacles)
    const distance = 500 + Math.random() * 300; // Between 500-800 units apart (more frequent)
    this.nextSpawnX = spawnX + distance;

    // Return the spawn position and range to avoid obstacle conflicts
    return {
      spawnX: spawnX,
      width: ramp.width,
      clearanceZone: 300 // Extra space around ramp to keep clear
    };
  }

  update(delta, cameraX, scrollSpeed) {
    // Spawn new ramps
    this.spawn(cameraX);

    // Update and cleanup ramps
    for (let i = this.ramps.length - 1; i >= 0; i--) {
      const ramp = this.ramps[i];

      // Check if ramp is off screen
      if (ramp.isOffScreen(cameraX)) {
        ramp.reset();
        this.ramps.splice(i, 1);
      }
    }
  }

  getActiveRamps() {
    return this.ramps;
  }

  // Check if a position conflicts with any active ramps
  isPositionClearOfRamps(x, clearance = 300) {
    for (let ramp of this.ramps) {
      const rampStart = ramp.x - clearance;
      const rampEnd = ramp.x + ramp.width + clearance;
      if (x >= rampStart && x <= rampEnd) {
        return false;
      }
    }
    return true;
  }

  reset() {
    // Reset all ramps
    for (let ramp of this.ramps) {
      ramp.reset();
    }
    this.ramps = [];
    this.nextSpawnX = 500;
  }
}
