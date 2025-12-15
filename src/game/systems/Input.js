// Input system for handling touch and keyboard input

class Input {
  constructor(onJump) {
    this.onJump = onJump;
    this.setupListeners();
  }

  setupListeners() {
    // Touch events for mobile
    document.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.handleJump();
    }, { passive: false });

    // Keyboard events for desktop testing
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        this.handleJump();
      }
    });

    // Mouse click for desktop testing
    document.addEventListener('mousedown', (e) => {
      this.handleJump();
    });
  }

  handleJump() {
    if (this.onJump) {
      this.onJump();
    }
  }
}
