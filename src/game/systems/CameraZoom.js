// Dynamic camera zoom based on speed and events

class CameraZoom {
  constructor(container) {
    this.container = container;
    this.targetZoom = 1.0;
    this.currentZoom = 1.0;
    this.zoomSpeed = 0.05;
    this.baseZoom = 1.0;
    this.punchZoom = 0;
    this.punchDecay = 0.9;
  }

  // Set zoom based on speed
  setSpeedZoom(speed) {
    // Zoom out slightly when going fast
    const speedFactor = Math.min(speed / 10, 1.0);
    this.baseZoom = 1.0 - speedFactor * 0.1; // Max 10% zoom out
  }

  // Quick zoom punch effect
  punch(amount) {
    this.punchZoom = amount;
  }

  update(delta) {
    // Apply punch zoom decay
    if (Math.abs(this.punchZoom) > 0.001) {
      this.punchZoom *= this.punchDecay;
    } else {
      this.punchZoom = 0;
    }

    // Calculate target zoom
    this.targetZoom = this.baseZoom + this.punchZoom;

    // Smoothly interpolate to target
    const diff = this.targetZoom - this.currentZoom;
    this.currentZoom += diff * this.zoomSpeed * delta;

    // Apply zoom to container
    this.container.scale.x = this.currentZoom;
    this.container.scale.y = this.currentZoom;
  }

  reset() {
    this.targetZoom = 1.0;
    this.currentZoom = 1.0;
    this.baseZoom = 1.0;
    this.punchZoom = 0;
    this.container.scale.x = 1.0;
    this.container.scale.y = 1.0;
  }
}
