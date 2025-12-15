// ParallaxBackground system - Material 3 Style

class ParallaxBackground {
  constructor(screenWidth, screenHeight) {
    this.container = new PIXI.Container();
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.layers = [];
    this.currentThemeIndex = 0;
    this.nextThemeIndex = 1;
    this.transitionProgress = 0;

    this.createLayers();
  }

  createLayers() {
    const groundY = this.screenHeight - CONFIG.GROUND_HEIGHT;

    // Layer 1: Far mountains (slowest) - Large rolling shapes
    this.layers.push({
      container: this.createMountainLayer(groundY),
      speed: 0.1, 
      baseColor: 0x9370db,
    });

    // Layer 2: Mid hills (medium) - Softer hills
    this.layers.push({
      container: this.createHillLayer(groundY),
      speed: 0.3,
      baseColor: 0x8b7355,
    });

    // Layer 3: Near scenery (fastest) - Abstract landscape elements
    this.layers.push({
      container: this.createNearLayer(groundY),
      speed: 0.6,
      baseColor: 0x228b22,
    });

    // Add all layers to container
    this.layers.forEach(layer => {
      this.container.addChild(layer.container);
    });
  }

  createMountainLayer(groundY) {
    const layer = new PIXI.Container();
    const patternWidth = 2000; // Wider pattern for large mountains

    for (let copy = 0; copy < 2; copy++) {
      const graphics = new PIXI.Graphics();
      const offsetX = copy * patternWidth;

      graphics.beginFill(0xffffff);
      graphics.moveTo(offsetX, groundY);

      // Draw smooth rolling mountains using curves
      let x = offsetX;
      // Start point
      graphics.lineTo(x, groundY);
      
      // Control points for bezier curves
      // Mountain 1
      graphics.bezierCurveTo(
        x + 300, groundY - 300, // CP1
        x + 600, groundY - 300, // CP2
        x + 900, groundY - 50   // End
      );
      
      // Valley/Mountain 2
      graphics.bezierCurveTo(
        x + 1200, groundY - 200, 
        x + 1600, groundY - 400, 
        x + 2000, groundY
      );

      graphics.lineTo(x + patternWidth, groundY);
      graphics.endFill();

      layer.addChild(graphics);
    }

    layer.patternWidth = patternWidth;
    return layer;
  }

  createHillLayer(groundY) {
    const layer = new PIXI.Container();
    const patternWidth = 1200;

    for (let copy = 0; copy < 2; copy++) {
      const graphics = new PIXI.Graphics();
      const offsetX = copy * patternWidth;

      graphics.beginFill(0xffffff);
      graphics.moveTo(offsetX, groundY);
      
      // Draw varied rounded hills
      const numHills = 5;
      const hillWidth = patternWidth / numHills;
      
      for (let i = 0; i < numHills; i++) {
          const startX = offsetX + i * hillWidth;
          const endX = startX + hillWidth;
          const peakHeight = 80 + (i * 30) % 60;
          
          // Quadratic curve for simple rounded hill
          graphics.quadraticCurveTo(
              startX + hillWidth / 2, groundY - peakHeight * 2, // Control point high above
              endX, groundY // End point
          );
      }
      
      graphics.lineTo(offsetX + patternWidth, groundY);
      graphics.endFill();

      layer.addChild(graphics);
    }

    layer.patternWidth = patternWidth;
    return layer;
  }

  createNearLayer(groundY) {
    const layer = new PIXI.Container();
    const patternWidth = 1200;

    for (let copy = 0; copy < 2; copy++) {
      const graphics = new PIXI.Graphics();
      const offsetX = copy * patternWidth;

      // Draw abstract M3 shapes (super-ellipses/circles)
      const numShapes = 8;
      const spacing = patternWidth / numShapes;
      
      for (let i = 0; i < numShapes; i++) {
        const x = offsetX + i * spacing + 50;
        const size = 30 + (i * 13) % 40;
        
        // Draw varied shapes anchored at groundY
        // Some circles, some rounded rects
        graphics.beginFill(0xffffff);
        if (i % 2 === 0) {
            graphics.drawCircle(x, groundY - size * 0.4, size);
        } else {
            graphics.drawRoundedRect(x - size, groundY - size * 1.5, size * 2, size * 1.5, size/2);
        }
        graphics.endFill();
      }

      layer.addChild(graphics);
    }

    layer.patternWidth = patternWidth;
    return layer;
  }

  update(delta, scrollSpeed, distance) {
    // Scroll each layer at different speeds
    this.layers.forEach(layer => {
      const moveSpeed = scrollSpeed * layer.speed * delta;
      layer.container.x -= moveSpeed;

      // Loop seamlessly when pattern repeats
      const patternWidth = layer.container.patternWidth;
      if (layer.container.x <= -patternWidth) {
        layer.container.x += patternWidth;
      }
    });

    // Update color transitions
    this.updateColors(distance);
  }

  updateColors(distance) {
    // Calculate theme and transition
    const themeIndex = Math.floor(distance / CONFIG.THEME_CHANGE_DISTANCE) % CONFIG.COLOR_THEMES.length;
    const distanceIntoTheme = distance % CONFIG.THEME_CHANGE_DISTANCE;
    const transitionStart = CONFIG.THEME_CHANGE_DISTANCE - 200;

    // Update current theme index
    if (themeIndex !== this.currentThemeIndex) {
      this.currentThemeIndex = themeIndex;
      this.nextThemeIndex = (themeIndex + 1) % CONFIG.COLOR_THEMES.length;
    }

    // Calculate transition progress
    if (distanceIntoTheme >= transitionStart) {
      this.transitionProgress = (distanceIntoTheme - transitionStart) / (CONFIG.THEME_CHANGE_DISTANCE - transitionStart);
    } else {
      this.transitionProgress = 0;
    }

    // Apply tints to layers
    const currentTheme = CONFIG.COLOR_THEMES[this.currentThemeIndex];
    const nextTheme = CONFIG.COLOR_THEMES[this.nextThemeIndex];

    // Interpolate colors
    const farColor = this.lerpColor(currentTheme.far, nextTheme.far, this.transitionProgress);
    const midColor = this.lerpColor(currentTheme.mid, nextTheme.mid, this.transitionProgress);
    const nearColor = this.lerpColor(currentTheme.near, nextTheme.near, this.transitionProgress);

    // Apply tints (layers are drawn in white, tint changes color)
    this.layers[0].container.tint = farColor;
    this.layers[1].container.tint = midColor;
    this.layers[2].container.tint = nearColor;
  }

  lerpColor(color1, color2, t) {
    const r1 = (color1 >> 16) & 0xff;
    const g1 = (color1 >> 8) & 0xff;
    const b1 = color1 & 0xff;

    const r2 = (color2 >> 16) & 0xff;
    const g2 = (color2 >> 8) & 0xff;
    const b2 = color2 & 0xff;

    const r = Math.floor(r1 + (r2 - r1) * t);
    const g = Math.floor(g1 + (g2 - g1) * t);
    const b = Math.floor(b1 + (b2 - b1) * t);

    return (r << 16) | (g << 8) | b;
  }

  getBackgroundColor() {
    const currentTheme = CONFIG.COLOR_THEMES[this.currentThemeIndex];
    const nextTheme = CONFIG.COLOR_THEMES[this.nextThemeIndex];
    return this.lerpColor(currentTheme.sky, nextTheme.sky, this.transitionProgress);
  }

  getGroundColor() {
    const currentTheme = CONFIG.COLOR_THEMES[this.currentThemeIndex];
    const nextTheme = CONFIG.COLOR_THEMES[this.nextThemeIndex];
    return this.lerpColor(currentTheme.ground, nextTheme.ground, this.transitionProgress);
  }

  resize(screenWidth, screenHeight) {
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;

    // Recreate layers with new dimensions
    this.layers.forEach(layer => {
      this.container.removeChild(layer.container);
    });
    this.layers = [];
    this.createLayers();
  }

  reset() {
    this.currentThemeIndex = 0;
    this.nextThemeIndex = 1;
    this.transitionProgress = 0;

    // Reset layer positions
    this.layers.forEach(layer => {
      layer.container.x = 0;
    });

    // Reset colors
    this.updateColors(0);
  }
}