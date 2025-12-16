// Physics system for handling gravity and collisions

class Physics {
  constructor() {
    this.gravity = CONFIG.GRAVITY;
    this.terminalVelocity = CONFIG.TERMINAL_VELOCITY;
  }

  applyGravity(entity, delta) {
    // Apply gravity to velocity
    entity.velocityY += this.gravity * delta;

    // Clamp to terminal velocity
    if (entity.velocityY > this.terminalVelocity) {
      entity.velocityY = this.terminalVelocity;
    }
  }

  updatePosition(entity, delta) {
    // Update Y position based on velocity
    entity.y += entity.velocityY * delta;
  }

  checkGroundCollision(entity, groundY) {
    const bounds = entity.getBounds();

    if (bounds.bottom >= groundY) {
      // Collision with ground
      entity.y = groundY - CONFIG.PLAYER_SIZE / 2;
      entity.land();
      return true;
    } else {
      // In air
      entity.isGrounded = false;
      return false;
    }
  }

  checkObstacleCollision(entity, obstacle) {
    const playerBounds = entity.getBounds();
    const obstacleBounds = obstacle.getBounds();

    // Simple AABB collision detection
    return (
      playerBounds.left < obstacleBounds.right &&
      playerBounds.right > obstacleBounds.left &&
      playerBounds.top < obstacleBounds.bottom &&
      playerBounds.bottom > obstacleBounds.top
    );
  }

  checkRampCollision(entity, ramp, groundY, cameraX) {
    const playerBounds = entity.getBounds();
    const rampBounds = ramp.getBounds();

    // Convert player screen X to world X
    // Player is on stage at screen position, ramp is in world container
    // World X = Screen X - cameraX (camera container is negative when scrolling right)
    const playerWorldX = entity.x - cameraX;

    // Check if player is horizontally within ramp bounds (in world coordinates)
    const playerWorldLeft = playerWorldX - CONFIG.PLAYER_SIZE / 2;
    const playerWorldRight = playerWorldX + CONFIG.PLAYER_SIZE / 2;

    if (playerWorldRight > rampBounds.left && playerWorldLeft < rampBounds.right) {
      // Calculate where on the ramp the player is (0 = bottom/left, 1 = top/right)
      const rampProgress = Math.max(0, Math.min(1, (playerWorldX - rampBounds.left) / ramp.width));

      // Calculate the Y position on the ramp slope at player's X position
      // Ramp is a triangle: bottom-left to top-right
      const rampYAtPlayerX = rampBounds.bottom - (ramp.height * rampProgress);

      // More forgiving collision - check if player is near or would hit the ramp
      const tolerance = 20; // Increased tolerance
      if (playerBounds.bottom >= rampYAtPlayerX - tolerance &&
          playerBounds.bottom <= groundY + 5) {
        // Player is on the ramp
        return {
          onRamp: true,
          rampProgress: rampProgress, // 0 to 1
          rampY: rampYAtPlayerX,
          atEdge: rampProgress > 0.7 // At the edge if > 70% up the ramp (made easier)
        };
      }
    }

    return { onRamp: false };
  }
}
