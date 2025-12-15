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
}
