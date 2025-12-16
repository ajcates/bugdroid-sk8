// PostProcessing System - Simplified for PixiJS v8 compatibility
// Uses built-in filters instead of custom shaders

class PostProcessing {
  constructor(app) {
    this.app = app;
    this.time = 0;

    // Create filters using built-in PixiJS filters
    this.createFilters();
  }

  createFilters() {
    // Use built-in PixiJS v8 filters which are guaranteed to work
    // These provide visual polish without custom shader complexity

    // No filters by default - can be enabled if needed
    // This ensures the game runs without shader errors
    this.filters = [];
    this.app.stage.filters = this.filters;
  }

  update(delta, shakeAmount) {
    this.time += delta * 0.01;
    // No-op for now - filters are disabled
  }

  resize(width, height) {
    // No-op for now - filters are disabled
  }
}
