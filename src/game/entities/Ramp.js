// Ramp entity class for jumps

class Ramp {
  constructor() {
    const { Graphics } = PIXI;

    this.container = new PIXI.Container();
    this.graphics = new Graphics();
    this.container.addChild(this.graphics);

    this.x = 0;
    this.y = 0;
    this.width = 0;
    this.height = 0;
    this.active = false;
  }

  init(x, groundY) {
    this.x = x;
    this.active = true;
    this.container.visible = true;

    // Ramp dimensions
    this.width = 120;
    this.height = 60;
    this.y = groundY - this.height;

    this.container.x = this.x;
    this.container.y = this.y;

    this.draw();
  }

  draw() {
    this.graphics.clear();

    // Ramp colors (tan/beige skateboard ramp)
    const rampColor = 0xD2B48C; // Tan
    const rampSideColor = this.darkenColor(rampColor, 0.6);
    const rampTopColor = this.lightenColor(rampColor, 1.1);
    const stripeColor = 0x8B4513; // Brown stripes

    // 3D depth
    const depthX = -15;
    const depthY = -20;

    // Draw ramp as a triangle with 3D effect
    // Side face (left)
    this.graphics.poly([
      0, this.height, // Bottom left
      depthX, this.height + depthY, // Bottom left back
      this.width + depthX, depthY, // Top right back
      this.width, 0 // Top right front
    ]);
    this.graphics.fill(rampSideColor);

    // Top face (slope surface)
    this.graphics.poly([
      0, this.height, // Bottom left front
      this.width, 0, // Top right front
      this.width + depthX, depthY, // Top right back
      depthX, this.height + depthY // Bottom left back
    ]);
    this.graphics.fill(rampTopColor);

    // Front face (main triangle)
    this.graphics.poly([
      0, this.height, // Bottom left
      this.width, 0, // Top right
      this.width, this.height // Bottom right
    ]);
    this.graphics.fill(rampColor);

    // Add brown stripes on the slope for visual interest (wood grain effect)
    const stripeCount = 4;
    for (let i = 0; i < stripeCount; i++) {
      const offset = (i + 1) / (stripeCount + 1);
      const x1 = this.width * offset * 0.5;
      const y1 = this.height - (this.height * offset);
      const x2 = this.width * 0.5 + this.width * offset * 0.5;
      const y2 = this.height - (this.height * offset);

      this.graphics.moveTo(x1, y1);
      this.graphics.lineTo(x2, y2);
      this.graphics.stroke({ width: 3, color: stripeColor, alpha: 0.4 });
    }

    // Outline (darker for definition)
    this.graphics.poly([
      0, this.height,
      this.width, 0,
      this.width, this.height
    ]);
    this.graphics.stroke({ width: 2, color: 0x8B4513, alpha: 0.5 });
  }

  darkenColor(color, factor) {
    const r = Math.floor(((color >> 16) & 0xff) * factor);
    const g = Math.floor(((color >> 8) & 0xff) * factor);
    const b = Math.floor((color & 0xff) * factor);
    return (r << 16) | (g << 8) | b;
  }

  lightenColor(color, factor) {
    const r = Math.min(255, Math.floor(((color >> 16) & 0xff) * factor));
    const g = Math.min(255, Math.floor(((color >> 8) & 0xff) * factor));
    const b = Math.min(255, Math.floor((color & 0xff) * factor));
    return (r << 16) | (g << 8) | b;
  }

  getBounds() {
    return {
      left: this.x,
      right: this.x + this.width,
      top: this.y,
      bottom: this.y + this.height,
    };
  }

  reset() {
    this.active = false;
    this.container.visible = false;
  }

  isOffScreen(cameraX) {
    // Check if ramp is off the left side of screen
    return this.x + this.width < -cameraX - 100;
  }
}
