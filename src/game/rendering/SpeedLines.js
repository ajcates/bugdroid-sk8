// Speed lines effect for high-speed gameplay

class SpeedLines {
  constructor(screenWidth, screenHeight) {
    this.container = new PIXI.Container();
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.lines = [];
    this.lineCount = 20;
    this.active = false;

    this.createLines();
  }

  createLines() {
    for (let i = 0; i < this.lineCount; i++) {
      const graphics = new PIXI.Graphics();
      graphics.alpha = 0;
      this.container.addChild(graphics);

      this.lines.push({
        graphics: graphics,
        x: 0,
        y: 0,
        length: 0,
        speed: 0,
        alpha: 0,
      });
    }
  }

  update(delta, scrollSpeed) {
    // Activate speed lines when going fast
    const speedThreshold = 6;
    this.active = scrollSpeed > speedThreshold;

    this.lines.forEach((line, index) => {
      if (this.active) {
        // Reset line if off screen
        if (line.x < -200) {
          line.x = this.screenWidth + Math.random() * 200;
          line.y = Math.random() * this.screenHeight;
          line.length = 30 + Math.random() * 100;
          line.speed = 10 + Math.random() * 15;
          line.alpha = 0.3 + Math.random() * 0.5;
        }

        // Move line
        line.x -= line.speed * delta;

        // Draw line
        line.graphics.clear();
        line.graphics.moveTo(line.x, line.y);
        line.graphics.lineTo(line.x + line.length, line.y);
        line.graphics.stroke({ width: 2, color: 0xffffff, alpha: line.alpha });
      } else {
        // Fade out when not active
        line.graphics.alpha *= 0.9;
      }
    });

    // Initialize lines when first activated
    if (this.active && this.lines[0].x === 0) {
      this.lines.forEach((line, index) => {
        line.x = this.screenWidth + Math.random() * this.screenWidth;
        line.y = Math.random() * this.screenHeight;
        line.length = 30 + Math.random() * 100;
        line.speed = 10 + Math.random() * 15;
        line.alpha = 0.3 + Math.random() * 0.5;
      });
    }
  }

  resize(screenWidth, screenHeight) {
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
  }

  reset() {
    this.lines.forEach(line => {
      line.x = 0;
      line.graphics.clear();
      line.graphics.alpha = 0;
    });
    this.active = false;
  }
}
