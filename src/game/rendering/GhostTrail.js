// Ghost trail afterimages behind player

class GhostImage {
  constructor() {
    const { Graphics } = PIXI;

    this.graphics = new Graphics();
    this.active = false;
    this.life = 0;
    this.maxLife = 20;
    this.x = 0;
    this.y = 0;
    this.rotation = 0;
    this.scaleX = 1;
    this.scaleY = 1;
  }

  init(x, y, rotation, scaleX, scaleY, color) {
    this.x = x;
    this.y = y;
    this.rotation = rotation;
    this.scaleX = scaleX;
    this.scaleY = scaleY;
    this.life = this.maxLife;
    this.active = true;
    this.graphics.visible = true;

    // Draw ghost shape (Matches Player Geometric Reconstruction)
    this.graphics.clear();
    const rawSize = CONFIG.PLAYER_SIZE;
    const size = rawSize * 0.8; // Match Player scale
    
    // Proportions
    const u = size / 8;
    const bodyW = 10 * u;
    const bodyRad = bodyW / 2;
    const bodyH = 9 * u;
    const gap = 0.5 * u;
    const legW = 2 * u;
    const legH = 3 * u;
    const armW = 2 * u;
    const armH = 7 * u;
    
    // Offsets
    // In Ghost, we draw relative to (0,0) being the player position.
    // In Player, position is centered horizontally, feet near groundY.
    // Player draws bodyBottom at legTopY.
    // We'll simplify and center the mass roughly.
    
    const bodyY = -bodyH / 2; // Roughly center body on ghost anchor
    const headBaseY = bodyY - gap;
    const legTopY = bodyY + bodyH;
    
    // Body (Manual U-shape path to avoid compatibility issues)
    this.graphics.beginPath();
    this.graphics.moveTo(-bodyRad, bodyY);
    this.graphics.lineTo(bodyRad, bodyY);
    this.graphics.lineTo(bodyRad, bodyY + bodyH - bodyRad/2); // Straight down
    // Bottom right corner
    this.graphics.quadraticCurveTo(bodyRad, bodyY + bodyH, bodyRad/2, bodyY + bodyH);
    // Bottom edge
    this.graphics.lineTo(-bodyRad/2, bodyY + bodyH);
    // Bottom left corner
    this.graphics.quadraticCurveTo(-bodyRad, bodyY + bodyH, -bodyRad, bodyY + bodyH - bodyRad/2);
    this.graphics.lineTo(-bodyRad, bodyY);
    this.graphics.fill(color);
    
    // Head
    this.graphics.beginPath();
    this.graphics.arc(0, headBaseY, bodyRad, Math.PI, 0);
    this.graphics.lineTo(-bodyRad, headBaseY);
    this.graphics.fill(color);
    
    // Arms
    const armX = bodyRad + armW/2 + 0.5*u;
    const shoulderY = bodyY + 1*u;
    this.graphics.roundRect(-armX - armW/2, shoulderY, armW, armH, armW/2);
    this.graphics.roundRect(armX - armW/2, shoulderY, armW, armH, armW/2);
    this.graphics.fill(color);
    
    // Skateboard (Simple line)
    this.graphics.roundRect(-size * 1.2, legTopY + legH + 2, size * 2.4, 4, 2);
    this.graphics.fill(color);

    // Position and transform
    this.graphics.x = x;
    this.graphics.y = y;
    this.graphics.rotation = rotation;
    this.graphics.scale.x = scaleX;
    this.graphics.scale.y = scaleY;
  }

  update(delta) {
    if (!this.active) return;

    this.life -= delta;

    // Fade out based on life
    const alpha = Math.max(0, this.life / this.maxLife) * 0.5;
    this.graphics.alpha = alpha;

    if (this.life <= 0) {
      this.active = false;
      this.graphics.visible = false;
    }
  }

  reset() {
    this.active = false;
    this.graphics.visible = false;
  }
}

class GhostTrail {
  constructor() {
    this.container = new PIXI.Container();
    this.pool = [];
    this.ghosts = [];
    this.spawnTimer = 0;
    this.spawnInterval = 3; // Spawn a ghost every 3 frames

    // Initialize ghost pool
    for (let i = 0; i < 20; i++) {
      const ghost = new GhostImage();
      this.container.addChild(ghost.graphics);
      this.pool.push(ghost);
    }
  }

  getFromPool() {
    for (let ghost of this.pool) {
      if (!ghost.active) {
        return ghost;
      }
    }

    // Create new if needed
    const ghost = new GhostImage();
    this.container.addChild(ghost.graphics);
    this.pool.push(ghost);
    return ghost;
  }

  spawn(x, y, rotation, scaleX, scaleY, color = 0x00ffff) {
    const ghost = this.getFromPool();
    ghost.init(x, y, rotation, scaleX, scaleY, color);
    this.ghosts.push(ghost);
  }

  update(delta, player) {
    // Spawn ghosts periodically when player is moving fast or in air
    this.spawnTimer += delta;
    if (this.spawnTimer >= this.spawnInterval && (!player.isGrounded || Math.random() < 0.3)) {
      this.spawn(
        player.x,
        player.y,
        player.rotation,
        player.container.scale.x,
        player.container.scale.y,
        player.isGrounded ? 0x00ff88 : 0x00ffff
      );
      this.spawnTimer = 0;
    }

    // Update all ghosts
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const ghost = this.ghosts[i];
      ghost.update(delta);

      if (!ghost.active) {
        this.ghosts.splice(i, 1);
      }
    }
  }

  reset() {
    for (let ghost of this.ghosts) {
      ghost.reset();
    }
    this.ghosts = [];
    this.spawnTimer = 0;
  }
}
