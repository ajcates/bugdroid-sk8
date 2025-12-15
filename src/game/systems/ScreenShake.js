// ScreenShake system for juicy camera effects

class ScreenShake {
  constructor(container) {
    this.container = container;
    this.shakeAmount = 0;
    this.shakeDuration = 0;
    this.shakeDecay = 0.9;
    this.originalX = 0;
    this.originalY = 0;
  }

  shake(intensity, duration = 10) {
    this.shakeAmount = intensity;
    this.shakeDuration = duration;
    this.originalX = this.container.x;
    this.originalY = this.container.y;
  }

  update(delta) {
    if (this.shakeDuration > 0) {
      // Random shake offset
      const offsetX = (Math.random() - 0.5) * this.shakeAmount;
      const offsetY = (Math.random() - 0.5) * this.shakeAmount;

      this.container.x = this.originalX + offsetX;
      this.container.y = this.originalY + offsetY;

      // Decay shake
      this.shakeDuration -= delta;
      this.shakeAmount *= this.shakeDecay;

      if (this.shakeDuration <= 0) {
        // Reset to original position
        this.container.x = this.originalX;
        this.container.y = this.originalY;
        this.shakeAmount = 0;
      }
    }
  }

  reset() {
    this.container.x = this.originalX;
    this.container.y = this.originalY;
    this.shakeAmount = 0;
    this.shakeDuration = 0;
  }
}
