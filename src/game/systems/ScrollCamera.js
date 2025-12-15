// ScrollCamera system for horizontal scrolling

class ScrollCamera {
  constructor() {
    this.speed = CONFIG.SCROLL_SPEED;
    this.distance = 0; // Total distance traveled
    this.worldContainer = new PIXI.Container();
  }

  update(delta) {
    // Gradually increase speed
    if (this.speed < CONFIG.MAX_SCROLL_SPEED) {
      this.speed += CONFIG.SCROLL_ACCELERATION * delta;
    }

    // Move world container to the left (creates scrolling effect)
    this.worldContainer.x -= this.speed * delta;

    // Track total distance
    this.distance += this.speed * delta;
  }

  getSpeed() {
    return this.speed;
  }

  getDistance() {
    return Math.floor(this.distance);
  }

  getContainer() {
    return this.worldContainer;
  }

  reset() {
    this.speed = CONFIG.SCROLL_SPEED;
    this.distance = 0;
    this.worldContainer.x = 0;
  }
}
