// ParticleSystem for visual effects

class Particle {
  constructor() {
    const { Graphics } = PIXI;

    this.graphics = new Graphics();
    this.active = false;
    this.x = 0;
    this.y = 0;
    this.velocityX = 0;
    this.velocityY = 0;
    this.life = 0;
    this.maxLife = 0;
    this.size = 0;
    this.color = 0xffffff;
  }

  init(x, y, velocityX, velocityY, life, size, color) {
    this.x = x;
    this.y = y;
    this.velocityX = velocityX;
    this.velocityY = velocityY;
    this.life = life;
    this.maxLife = life;
    this.size = size;
    this.color = color;
    this.active = true;
    this.graphics.visible = true;
    this.draw();
  }

  draw() {
    this.graphics.clear();
    this.graphics.circle(0, 0, this.size);
    this.graphics.fill(this.color);
  }

  update(delta) {
    if (!this.active) return;

    // Update position
    this.x += this.velocityX * delta;
    this.y += this.velocityY * delta;

    // Apply gravity
    this.velocityY += 0.3 * delta;

    // Update life
    this.life -= delta;

    // Fade out
    const alpha = this.life / this.maxLife;
    this.graphics.alpha = alpha;

    // Update graphics position
    this.graphics.x = this.x;
    this.graphics.y = this.y;

    // Deactivate if life is over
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

class ParticleSystem {
  constructor() {
    this.container = new PIXI.Container();
    this.pool = [];
    this.particles = [];

    // Initialize particle pool
    for (let i = 0; i < CONFIG.PARTICLE_POOL_SIZE; i++) {
      const particle = new Particle();
      this.container.addChild(particle.graphics);
      this.pool.push(particle);
    }
  }

  getFromPool() {
    // Get inactive particle from pool
    for (let particle of this.pool) {
      if (!particle.active) {
        return particle;
      }
    }

    // If no inactive particles, create a new one
    const particle = new Particle();
    this.container.addChild(particle.graphics);
    this.pool.push(particle);
    return particle;
  }

  emit(x, y, count, config = {}) {
    const {
      velocityXMin = -2,
      velocityXMax = 2,
      velocityYMin = -5,
      velocityYMax = -2,
      life = 30,
      size = 4,
      color = 0xffffff,
    } = config;

    for (let i = 0; i < count; i++) {
      const particle = this.getFromPool();

      const vx = velocityXMin + Math.random() * (velocityXMax - velocityXMin);
      const vy = velocityYMin + Math.random() * (velocityYMax - velocityYMin);

      particle.init(x, y, vx, vy, life, size, color);
      this.particles.push(particle);
    }
  }

  // Jump dust effect
  emitJumpDust(x, y) {
    this.emit(x, y, 5, {
      velocityXMin: -3,
      velocityXMax: 3,
      velocityYMin: -4,
      velocityYMax: -1,
      life: 20,
      size: 6,
      color: 0xcccccc,
    });
  }

  // Landing impact effect
  emitLandingImpact(x, y) {
    this.emit(x, y, 8, {
      velocityXMin: -4,
      velocityXMax: 4,
      velocityYMin: -6,
      velocityYMax: -2,
      life: 25,
      size: 5,
      color: 0x00ff88,
    });
  }

  // Trail effect while jumping
  emitTrail(x, y) {
    this.emit(x, y, 1, {
      velocityXMin: -1,
      velocityXMax: 1,
      velocityYMin: 0,
      velocityYMax: 2,
      life: 15,
      size: 3,
      color: 0x00ffff,
    });
  }

  // Explosion effect on collision
  emitExplosion(x, y) {
    this.emit(x, y, 30, {
      velocityXMin: -10,
      velocityXMax: 10,
      velocityYMin: -10,
      velocityYMax: -2,
      life: 40,
      size: 8,
      color: 0xff0000,
    });

    // Add some white flash particles
    this.emit(x, y, 15, {
      velocityXMin: -8,
      velocityXMax: 8,
      velocityYMin: -8,
      velocityYMax: -1,
      life: 30,
      size: 6,
      color: 0xffffff,
    });

    // Add orange sparks
    this.emit(x, y, 20, {
      velocityXMin: -12,
      velocityXMax: 12,
      velocityYMin: -12,
      velocityYMax: 0,
      life: 35,
      size: 4,
      color: 0xff8800,
    });
  }

  // Sparkle effect when running
  emitSparkle(x, y) {
    this.emit(x, y, 2, {
      velocityXMin: -2,
      velocityXMax: 2,
      velocityYMin: -3,
      velocityYMax: 1,
      life: 20,
      size: 4,
      color: 0xffff00,
    });
  }

  // Double jump boost effect
  emitDoubleJumpBoost(x, y) {
    this.emit(x, y, 12, {
      velocityXMin: -5,
      velocityXMax: 5,
      velocityYMin: 2,
      velocityYMax: 6,
      life: 25,
      size: 6,
      color: 0x00ffff,
    });
  }

  // Confetti celebration effect
  emitConfetti(x, y) {
    // Rainbow confetti bursting outward
    const colors = [0xff0000, 0xff8800, 0xffff00, 0x00ff00, 0x00ffff, 0x0088ff, 0xff00ff];

    for (let i = 0; i < 50; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      this.emit(x, y, 1, {
        velocityXMin: -15,
        velocityXMax: 15,
        velocityYMin: -20,
        velocityYMax: -10,
        life: 60,
        size: 5 + Math.random() * 3,
        color: color,
      });
    }
  }

  // Whoosh effect when passing obstacles
  emitWhoosh(x, y) {
    this.emit(x, y, 8, {
      velocityXMin: 2,
      velocityXMax: 6,
      velocityYMin: -3,
      velocityYMax: 3,
      life: 15,
      size: 4,
      color: 0xffffff,
    });
  }

  // Near miss effect
  emitNearMiss(x, y) {
    // Yellow warning particles
    this.emit(x, y, 15, {
      velocityXMin: -8,
      velocityXMax: 8,
      velocityYMin: -8,
      velocityYMax: 8,
      life: 20,
      size: 5,
      color: 0xffff00,
    });

    // White flash particles
    this.emit(x, y, 10, {
      velocityXMin: -6,
      velocityXMax: 6,
      velocityYMin: -6,
      velocityYMax: 6,
      life: 15,
      size: 3,
      color: 0xffffff,
    });
  }

  // Combo effect
  emitCombo(x, y, comboLevel) {
    const count = 10 + comboLevel * 5;
    const colors = [0x00ffff, 0xff00ff, 0xffff00];
    const color = colors[Math.min(comboLevel - 1, colors.length - 1)];

    this.emit(x, y, count, {
      velocityXMin: -8,
      velocityXMax: 8,
      velocityYMin: -10,
      velocityYMax: -5,
      life: 30,
      size: 6,
      color: color,
    });
  }

  update(delta) {
    // Update all particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(delta);

      // Remove inactive particles
      if (!particle.active) {
        this.particles.splice(i, 1);
      }
    }
  }

  reset() {
    // Reset all particles
    for (let particle of this.particles) {
      particle.reset();
    }
    this.particles = [];
  }
}
