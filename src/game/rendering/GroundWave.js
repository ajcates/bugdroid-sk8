// Ground wave effect on player landing

class Wave {
  constructor() {
    const { Graphics } = PIXI;

    this.graphics = new Graphics();
    this.active = false;
    this.x = 0;
    this.y = 0;
    this.radius = 0;
    this.maxRadius = 200;
    this.speed = 10;
    this.alpha = 1.0;
    this.color = 0x00ffff;
  }

  init(x, y, color = 0x00ffff) {
    this.x = x;
    this.y = y;
    this.radius = 0;
    this.alpha = 1.0;
    this.color = color;
    this.active = true;
    this.graphics.visible = true;
  }

  update(delta) {
    if (!this.active) return;

    // Expand wave
    this.radius += this.speed * delta;

    // Fade out
    this.alpha = 1.0 - (this.radius / this.maxRadius);

    // Draw wave
    this.graphics.clear();
    this.graphics.circle(this.x, this.y, this.radius);
    this.graphics.stroke({ width: 3, color: this.color, alpha: this.alpha });

    // Deactivate when fully expanded
    if (this.radius >= this.maxRadius) {
      this.active = false;
      this.graphics.visible = false;
    }
  }

  reset() {
    this.active = false;
    this.graphics.visible = false;
  }
}

class GroundWave {
  constructor() {
    this.container = new PIXI.Container();
    this.pool = [];
    this.waves = [];

    // Initialize wave pool
    for (let i = 0; i < 10; i++) {
      const wave = new Wave();
      this.container.addChild(wave.graphics);
      this.pool.push(wave);
    }
  }

  getFromPool() {
    for (let wave of this.pool) {
      if (!wave.active) {
        return wave;
      }
    }

    // Create new if needed
    const wave = new Wave();
    this.container.addChild(wave.graphics);
    this.pool.push(wave);
    return wave;
  }

  emit(x, y, color = 0x00ffff) {
    const wave = this.getFromPool();
    wave.init(x, y, color);
    this.waves.push(wave);
  }

  update(delta) {
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const wave = this.waves[i];
      wave.update(delta);

      if (!wave.active) {
        this.waves.splice(i, 1);
      }
    }
  }

  reset() {
    for (let wave of this.waves) {
      wave.reset();
    }
    this.waves = [];
  }
}
