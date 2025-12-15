// Screen flash effect for impacts and events

class ScreenFlash {
  constructor(screenWidth, screenHeight) {
    const { Graphics } = PIXI;

    this.graphics = new Graphics();
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.alpha = 0;
    this.color = 0xffffff;
    this.fadeSpeed = 0.1;

    // Draw full screen overlay
    this.graphics.rect(0, 0, screenWidth, screenHeight);
    this.graphics.fill(0xffffff);
    this.graphics.alpha = 0;
  }

  flash(color = 0xffffff, intensity = 1.0, fadeSpeed = 0.1) {
    this.color = color;
    this.alpha = intensity;
    this.fadeSpeed = fadeSpeed;
    this.graphics.alpha = intensity;

    // Redraw with new color
    this.graphics.clear();
    this.graphics.rect(0, 0, this.screenWidth, this.screenHeight);
    this.graphics.fill(color);
  }

  update(delta) {
    if (this.alpha > 0) {
      this.alpha -= this.fadeSpeed * delta;
      if (this.alpha < 0) this.alpha = 0;
      this.graphics.alpha = this.alpha;
    }
  }

  resize(screenWidth, screenHeight) {
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.graphics.clear();
    this.graphics.rect(0, 0, screenWidth, screenHeight);
    this.graphics.fill(this.color);
    this.graphics.alpha = this.alpha;
  }

  reset() {
    this.alpha = 0;
    this.graphics.alpha = 0;
  }
}
