// Ground entity class with Material 3 Grid Effect

class Ground {
  constructor(screenWidth, screenHeight) {
    const { Graphics } = PIXI;

    this.container = new PIXI.Container();
    this.graphics = new Graphics();
    this.container.addChild(this.graphics);

    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.height = CONFIG.GROUND_HEIGHT;
    this.y = screenHeight - this.height; // Horizon line
    this.currentColor = CONFIG.GROUND_COLOR;
    
    // Grid offset
    this.cameraX = 0;

    this.draw();
  }

  update(delta, cameraX) {
    this.cameraX = cameraX;
    this.draw(this.currentColor);
  }

  draw(color = null) {
    if (color) {
      this.currentColor = color;
    }

    this.graphics.clear();
    
    // Define 3D areas
    const pathHeight = 80;
    const pathTopY = this.y - pathHeight;
    const horizonY = this.y;
    
    // M3 Surface Colors
    const surface = 0x111318; // Surface
    const surfaceContainer = 0x1F2125; // Surface Container (slightly lighter)
    const outline = 0x8E918F; // Outline variant
    const primary = 0x98F8A7; // Primary (Light Green)
    
    // 1. Draw "Cliff" (Side Face) - Dark surface
    this.graphics.rect(0, horizonY, this.screenWidth, this.screenHeight - horizonY);
    this.graphics.fill(surface);
    
    // 2. Draw "Path" (Top Surface) - Slightly lighter surface
    this.graphics.rect(0, pathTopY, this.screenWidth, pathHeight);
    this.graphics.fill(surfaceContainer);
    
    // 3. Draw Grid on Path
    const gridColor = 0x444746; // Surface Variant
    const gridHighlight = 0x3DDC84; // Android Green accent
    const alpha = 0.3;
    
    const spacing = 100;
    const offsetX = this.cameraX % spacing; 
    
    // Vertical Lines
    for (let i = 0; i < this.screenWidth / spacing + 2; i++) {
        let x = i * spacing + offsetX;
        
        if (x < 0) x += this.screenWidth + spacing; 
        if (x > this.screenWidth) x -= this.screenWidth + spacing;
        
        this.graphics.moveTo(x, pathTopY);
        this.graphics.lineTo(x, horizonY);
        this.graphics.stroke({ width: 1, color: gridColor, alpha: alpha });
        
        // Continuation on cliff (fainter)
        this.graphics.lineTo(x, this.screenHeight);
        this.graphics.stroke({ width: 1, color: gridColor, alpha: alpha * 0.5 });
    }
    
    // Horizontal Lines (Perspective)
    // Path Top Edge
    this.graphics.moveTo(0, pathTopY);
    this.graphics.lineTo(this.screenWidth, pathTopY);
    this.graphics.stroke({ width: 1, color: gridColor, alpha: alpha });
    
    // Horizon Line (Key divider)
    this.graphics.moveTo(0, horizonY);
    this.graphics.lineTo(this.screenWidth, horizonY);
    this.graphics.stroke({ width: 2, color: gridHighlight, alpha: 0.6 }); // Accent color line
    
    // Intermediate lines
    const midPath = pathTopY + pathHeight / 2;
    this.graphics.moveTo(0, midPath);
    this.graphics.lineTo(this.screenWidth, midPath);
    this.graphics.stroke({ width: 1, color: gridColor, alpha: alpha });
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

  getTopY() {
    return this.y;
  }

  resize(screenWidth, screenHeight) {
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.y = screenHeight - this.height;
    this.draw();
  }
}