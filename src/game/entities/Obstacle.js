// Obstacle entity class with Material 3 Design

class Obstacle {
  constructor() {
    const { Graphics } = PIXI;

    this.container = new PIXI.Container();
    this.graphics = new Graphics();
    this.container.addChild(this.graphics);

    this.x = 0;
    this.y = 0;
    this.width = 0;
    this.height = 0;
    this.type = 'ground'; // ground, air, gap
    this.active = false;
  }

  init(x, groundY, type = 'ground') {
    this.x = x;
    this.type = type;
    this.active = true;
    this.container.visible = true;

    if (type === 'ground') {
      // Ground obstacle
      this.width = CONFIG.OBSTACLE_WIDTH;
      this.height = CONFIG.OBSTACLE_MIN_HEIGHT + Math.random() * (CONFIG.OBSTACLE_MAX_HEIGHT - CONFIG.OBSTACLE_MIN_HEIGHT);
      this.y = groundY - this.height;
    } else if (type === 'air') {
      // Air obstacle
      this.width = CONFIG.OBSTACLE_WIDTH;
      this.height = 40;
      this.y = groundY - 150 - Math.random() * 50;
    } else if (type === 'gap') {
      // Gap
      this.width = CONFIG.OBSTACLE_GAP_WIDTH;
      this.height = CONFIG.GROUND_HEIGHT + 20;
      this.y = groundY;
    }

    this.container.x = this.x;
    this.container.y = this.y;

    this.draw();
  }

  draw() {
    this.graphics.clear();
    
    // M3 Colors
    const primary = 0xBCEBEF; // Tertiary Container (Light Teal) - stands out
    const onPrimary = 0x001F25; // Dark text/detail color
    const secondary = 0xD5E8CF; // Secondary Container
    const outline = 0x8E918F; // Neutral Variant outline
    
    // 3D Perspective settings
    const depthX = -20;
    const depthY = -30;
    const radius = 12; // M3 Rounded corners

    if (this.type === 'ground' || this.type === 'air') {
      // For M3 look, we want flat surfaces with subtle depth, avoiding hard gradients.
      // We'll use the "Primary Container" color for the main face.
      
      const mainColor = this.type === 'ground' ? 0xFFB4AB : 0xEADDFF; // Error Container (Redish) or Primary (Lavender)
      const sideColor = this.darkenColor(mainColor, 0.8);
      const topColor = this.lightenColor(mainColor, 1.1);

      // 1. Draw Side Face (Left) - connected shape
      // To make it look "rounded", we need to connect tangent points.
      // For simplicity in Pixi Graphics, we'll draw the extruded faces as simple polys
      // but keep the front face rounded.
      
      this.graphics.poly([
          radius, 0, // Top left start (inset by radius)
          depthX + radius, depthY,
          depthX + radius, depthY + this.height,
          0, this.height // Bottom left
      ]);
      this.graphics.fill(sideColor);

      // 2. Draw Top Face
      this.graphics.poly([
          radius, 0,
          this.width - radius, 0,
          this.width - radius + depthX, depthY,
          radius + depthX, depthY
      ]);
      this.graphics.fill(topColor);

      // 3. Draw Front Face (Rounded Rect)
      this.graphics.roundRect(0, 0, this.width, this.height, radius);
      this.graphics.fill(mainColor);
      // Subtle M3 outline
      this.graphics.stroke({ width: 2, color: 0xFFFFFF, alpha: 0.2 });
      
      // M3 Icon/Pattern on face
      if (this.type === 'ground') {
          // Exclamation or Warning pattern
          this.graphics.circle(this.width/2, this.height/2 - 5, 4);
          this.graphics.fill(0x690005); // On Error Container
          
          this.graphics.rect(this.width/2 - 2, this.height/2 + 5, 4, 10);
          this.graphics.roundRect(this.width/2 - 2, this.height/2 + 5, 4, 10, 2);
          this.graphics.fill(0x690005);
      } else {
          // Air icon
          this.graphics.rect(10, this.height/2 - 2, this.width - 20, 4);
          this.graphics.fill(0x21005D); // On Primary Container
      }

    } else if (this.type === 'gap') {
      // Gap
      this.graphics.rect(0, 0, this.width, this.height);
      this.graphics.fill(0x111318); // Surface lowest
      
      // Depth lines
      this.graphics.moveTo(0, 0);
      this.graphics.lineTo(0, this.height);
      this.graphics.stroke({ width: 2, color: 0x444746 });
    }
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

  update(delta, scrollSpeed) {
    // Obstacles don't move themselves - they're in the world container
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
    // Check if obstacle is off the left side of screen
    return this.x + this.width < -cameraX - 100;
  }
}