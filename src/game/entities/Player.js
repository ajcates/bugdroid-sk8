// Player entity class (Android Mascot - Geometric Reconstruction)
// "From Scratch" Implementation for cleaner architecture and visuals

class Player {
  constructor(x, y) {
    // 1. Setup Container
    this.container = new PIXI.Container();
    this.x = x;
    this.y = y;
    this.container.x = x;
    this.container.y = y;

    // 2. Physics & State
    this.velocityY = 0;
    this.isGrounded = false;
    this.jumpCount = 0;
    this.state = 'idle'; // idle, running, jumping, falling
    this.animationTimer = 0;
    this.rotation = 0;
    
    // Configuration
    this.scale = 0.8;
    this.baseY = y; // Reference for "ground" if needed, but physics handles Y
    this.groundY = y + CONFIG.PLAYER_SIZE / 2; // For initial setup

    // 3. Create Graphics Objects
    // We separate them to allow independent movement/animation if needed,
    // but keep them in one container.
    const { Graphics } = PIXI;

    this.shadowGraphics = new Graphics();
    this.boardGraphics = new Graphics();
    this.mascotGraphics = new Graphics();

    this.container.addChild(this.shadowGraphics);
    this.container.addChild(this.boardGraphics);
    this.container.addChild(this.mascotGraphics);

    // Initial Draw
    this.draw();
  }

  /**
   * Main update loop
   * @param {number} delta - Time delta
   */
  update(delta) {
    this.animationTimer += delta;

    // State Logic
    if (!this.isGrounded) {
      if (this.velocityY < 0) this.state = 'jumping';
      else this.state = 'falling';
    } else {
      this.state = 'running';
    }

    // Rotation Logic (Tilt while jumping)
    if (this.state === 'jumping') {
      this.rotation = -0.2; // Tilt up
    } else if (this.state === 'falling') {
      this.rotation = 0.1; // Tilt down slightly
    } else {
      // Smoothly return to 0
      this.rotation = this.rotation * 0.8;
    }
    this.container.rotation = this.rotation;

    // Sync position
    this.container.x = this.x;
    this.container.y = this.y;

    // Redraw for animation
    this.draw();
  }

  /**
   * Draws the Skateboard and Android Mascot
   */
  draw() {
    const { Graphics } = PIXI;
    const rawSize = CONFIG.PLAYER_SIZE;
    const size = rawSize * this.scale;
    const color = 0x3DDC84; // Android Green

    // Clear previous frame
    this.shadowGraphics.clear();
    this.boardGraphics.clear();
    this.mascotGraphics.clear();

    // --- MEASUREMENTS ---
    // Unit size for mascot
    const u = size / 10;

    // Board specs
    const boardW = size * 2.5;
    const boardH = 6;
    const wheelRad = 5;
    
    // Vertical positioning relative to Container (0,0 is Player center-ish)
    // We want the feet/board to be at the bottom of the bounding box.
    // CONFIG.PLAYER_SIZE is 40.
    // Let's assume (0,0) is the center of the physics body.
    // So the bottom is at +size/2.
    // BUT physics anchor is center.
    // Let's anchor the drawing so the wheels touch "ground".
    // "ground" in local space is +size/2 (unscaled? no, physics uses CONFIG.PLAYER_SIZE).

    // NOTE: Physics uses `CONFIG.PLAYER_SIZE` (40) for bounds.
    // If this.scale is 0.8, visual size is 32.
    // We should center the visual within the 40px physics box.
    // Physics box: Top: -20, Bottom: +20.

    const groundY = 20; // Local Y for ground contact
    const wheelY = groundY - wheelRad;
    const deckY = wheelY - 6;

    // --- 1. SHADOW ---
    this.shadowGraphics.ellipse(0, groundY, boardW * 0.6, 6);
    this.shadowGraphics.fill({ color: 0x000000, alpha: 0.3 });

    // --- 2. SKATEBOARD ---
    // Wheels
    const wheelOffset = boardW * 0.3;
    
    // Draw Wheels
    this.boardGraphics.circle(-wheelOffset, wheelY, wheelRad);
    this.boardGraphics.circle(wheelOffset, wheelY, wheelRad);
    this.boardGraphics.fill(0xD5E8CF);

    // Spokes (Spinning)
    if (this.isGrounded) {
       const spin = (this.animationTimer * 0.3) % (Math.PI * 2);
       this.boardGraphics.circle(-wheelOffset + Math.cos(spin)*2, wheelY + Math.sin(spin)*2, 1.5);
       this.boardGraphics.circle(wheelOffset + Math.cos(spin)*2, wheelY + Math.sin(spin)*2, 1.5);
       this.boardGraphics.fill(0x101E10);
    }

    // Deck
    this.boardGraphics.roundRect(-boardW/2, deckY, boardW, boardH, 3);
    this.boardGraphics.fill(0x2B2D30);

    // --- 3. ANDROID MASCOT ---
    // Bobbing animation
    const bob = this.isGrounded ? Math.sin(this.animationTimer * 0.2) * 2 : 0;
    
    // Mascot Dimensions
    const bodyWidth = 8 * u;
    const bodyHeight = 7 * u;
    const headRadius = bodyWidth / 2;
    const limbWidth = 2 * u;
    const limbHeight = 4.5 * u;
    const gap = 0.5 * u;
    const eyeRadius = 0.4 * u;
    const antennaLength = 2.5 * u;

    // Anchor: Feet on Deck
    const feetY = deckY + bob;
    const legTopY = feetY - limbHeight;
    const bodyBottomY = legTopY; // Body sits on legs (roughly)
    const bodyTopY = bodyBottomY - bodyHeight;
    const headBaseY = bodyTopY - gap;

    // -- LEGS --
    const legXOffset = bodyWidth / 4;
    
    this.mascotGraphics.beginFill(color);
    // Left Leg
    this.mascotGraphics.drawRoundedRect(-legXOffset - limbWidth/2, legTopY, limbWidth, limbHeight, limbWidth/2);
    // Right Leg
    this.mascotGraphics.drawRoundedRect(legXOffset - limbWidth/2, legTopY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.endFill();

    // -- BODY --
    this.mascotGraphics.beginFill(color);
    // Rounded bottom corners
    this.mascotGraphics.drawRoundedRect(-bodyWidth/2, bodyTopY, bodyWidth, bodyHeight, u);
    this.mascotGraphics.endFill();

    // -- HEAD --
    this.mascotGraphics.beginFill(color);
    // Semicircle: Arc from PI to 0
    this.mascotGraphics.arc(0, headBaseY, headRadius, Math.PI, 0);
    this.mascotGraphics.lineTo(-headRadius, headBaseY);
    this.mascotGraphics.endFill();

    // -- EYES --
    const eyeY = headBaseY - headRadius * 0.6;
    const eyeX = headRadius * 0.45;
    
    this.mascotGraphics.beginFill(0xFFFFFF);
    this.mascotGraphics.drawCircle(-eyeX, eyeY, eyeRadius);
    this.mascotGraphics.drawCircle(eyeX, eyeY, eyeRadius);
    this.mascotGraphics.endFill();

    // -- ANTENNAS --
    const antBaseY = headBaseY - headRadius * 0.85;
    const antBaseX = headRadius * 0.4;
    const antAngle = 30 * (Math.PI / 180);

    // Left
    this.mascotGraphics.moveTo(-antBaseX, antBaseY);
    this.mascotGraphics.lineTo(
        -antBaseX - Math.sin(antAngle) * antennaLength,
        antBaseY - Math.cos(antAngle) * antennaLength
    );
    // Right
    this.mascotGraphics.moveTo(antBaseX, antBaseY);
    this.mascotGraphics.lineTo(
        antBaseX + Math.sin(antAngle) * antennaLength,
        antBaseY - Math.cos(antAngle) * antennaLength
    );
    this.mascotGraphics.stroke({ width: 0.6 * u, color: color, cap: 'round' });

    // -- ARMS --
    // Animate arms slightly
    const armSwing = this.isGrounded ? Math.sin(this.animationTimer * 0.2) * 0.2 : -0.5;
    
    const armXOffset = bodyWidth/2 + limbWidth/2 + 0.2*u;
    const armY = bodyTopY + u; // Shoulder height

    // Use separate drawing for rotated arms if needed, but simple rects work for now.
    // Actually, let's just draw them static relative to body to avoid complexity,
    // or slight rotation if possible.
    // PIXI.Graphics rotation is for the whole object. For parts, we'd need sub-containers or math.
    // Let's just draw them straight for stability as requested ("from scratch" = robust).

    this.mascotGraphics.beginFill(color);
    this.mascotGraphics.drawRoundedRect(-armXOffset - limbWidth/2, armY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.drawRoundedRect(armXOffset - limbWidth/2, armY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.endFill();
  }

  // --- ACTIONS ---

  jump(force) {
    this.velocityY = force;
    const wasDoubleJump = this.jumpCount > 0;
    this.jumpCount++;

    if (wasDoubleJump && this.onDoubleJump) {
      this.onDoubleJump(this.x, this.y + CONFIG.PLAYER_SIZE / 2);
    } else if (this.onJump) {
      this.onJump(this.x, this.y + CONFIG.PLAYER_SIZE / 2);
    }
  }

  canJump() {
    return this.jumpCount < CONFIG.MAX_JUMPS;
  }

  land() {
    const wasAirborne = !this.isGrounded;

    // FIX: Only trigger landing effects if the impact velocity was significant.
    // Gravity adds ~0.6 per frame.
    // If velocityY is small (e.g., < 2), it's likely a micro-adjustment or jitter.
    const isHardLanding = this.velocityY > 2.0;

    this.isGrounded = true;
    this.jumpCount = 0;
    this.velocityY = 0; // Reset velocity immediately
    this.rotation = 0; // Reset rotation on land

    if (wasAirborne && isHardLanding && this.onLand) {
      this.onLand(this.x, this.y + CONFIG.PLAYER_SIZE / 2);
    }
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.container.x = x;
    this.container.y = y;
    this.groundY = y + CONFIG.PLAYER_SIZE / 2;
  }

  getBounds() {
    const size = CONFIG.PLAYER_SIZE;
    return {
      left: this.x - size / 2,
      right: this.x + size / 2,
      top: this.y - size / 2,
      bottom: this.y + size / 2,
    };
  }
}
