// ObstacleManager system for spawning and managing obstacles

class ObstacleManager {
  constructor(worldContainer, groundY) {
    this.worldContainer = worldContainer;
    this.groundY = groundY;
    this.obstacles = [];
    this.pool = [];
    this.nextSpawnX = CONFIG.OBSTACLE_SPAWN_X;
    this.poolSize = 20;
    this.rampManager = null; // Will be set after RampManager is created

    // Initialize object pool
    this.initPool();
  }

  setRampManager(rampManager) {
    this.rampManager = rampManager;
  }

  initPool() {
    for (let i = 0; i < this.poolSize; i++) {
      const obstacle = new Obstacle();
      this.worldContainer.addChild(obstacle.container);
      this.pool.push(obstacle);
    }
  }

  getFromPool() {
    // Get inactive obstacle from pool
    for (let obstacle of this.pool) {
      if (!obstacle.active) {
        return obstacle;
      }
    }

    // If no inactive obstacles, create a new one
    const obstacle = new Obstacle();
    this.worldContainer.addChild(obstacle.container);
    this.pool.push(obstacle);
    return obstacle;
  }

  spawn(cameraX) {
    const spawnX = -cameraX + CONFIG.OBSTACLE_SPAWN_X;

    // Check if it's time to spawn
    if (spawnX < this.nextSpawnX) {
      return;
    }

    // Check if this position conflicts with any ramps
    if (this.rampManager && !this.rampManager.isPositionClearOfRamps(spawnX, 300)) {
      // Skip this spawn position and try again later
      this.nextSpawnX = spawnX + 100;
      return;
    }

    // Get obstacle from pool
    const obstacle = this.getFromPool();

    // Choose random obstacle type (weighted)
    const rand = Math.random();
    let type;
    if (rand < 0.7) {
      type = 'ground'; // 70% ground obstacles
    } else if (rand < 0.85) {
      type = 'air'; // 15% air obstacles
    } else {
      type = 'gap'; // 15% gap obstacles
    }

    // Initialize obstacle
    obstacle.init(spawnX, this.groundY, type);
    obstacle.container.visible = true;
    this.obstacles.push(obstacle);

    // Calculate next spawn position
    const distance = CONFIG.OBSTACLE_MIN_DISTANCE +
                    Math.random() * (CONFIG.OBSTACLE_MAX_DISTANCE - CONFIG.OBSTACLE_MIN_DISTANCE);
    this.nextSpawnX = spawnX + distance;
  }

  update(delta, cameraX, scrollSpeed) {
    // Spawn new obstacles
    this.spawn(cameraX);

    // Update and cleanup obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];

      // Check if obstacle is off screen
      if (obstacle.isOffScreen(cameraX)) {
        obstacle.reset();
        this.obstacles.splice(i, 1);
      }
    }
  }

  getActiveObstacles() {
    return this.obstacles;
  }

  reset() {
    // Reset all obstacles
    for (let obstacle of this.obstacles) {
      obstacle.reset();
    }
    this.obstacles = [];
    this.nextSpawnX = CONFIG.OBSTACLE_SPAWN_X;
  }
}
