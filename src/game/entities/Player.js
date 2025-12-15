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

    // This local reference to global groundY is used for shadow calculations
    // We assume the ground is flat at this global Y
    this.globalGroundY = this.groundY;

    // 3. Create Graphics Objects
    const { Graphics } = PIXI;

    this.shadowGraphics = new Graphics();
    this.boardGraphics = new Graphics();
    this.mascotGraphics = new Graphics();

    // Shadow is attached to the player container, but we offset it manually
    this.container.addChild(this.shadowGraphics);
    this.container.addChild(this.boardGraphics);
    this.container.addChild(this.mascotGraphics);

    // Initial Draw
    this.draw();
  }

  update(delta) {
    this.animationTimer += delta;

    // State Logic
    if (!this.isGrounded) {
      if (this.velocityY < 0) this.state = 'jumping';
      else this.state = 'falling';
    } else {
      this.state = 'running';
    }

    // Rotation Logic
    if (this.state === 'jumping') {
      this.rotation = -0.2;
    } else if (this.state === 'falling') {
      this.rotation = 0.1;
    } else {
      this.rotation = this.rotation * 0.8;
    }
    this.container.rotation = this.rotation;

    // Sync position
    this.container.x = this.x;
    this.container.y = this.y;

    // Redraw
    this.draw();
  }

  draw() {
    const { Graphics } = PIXI;
    const rawSize = CONFIG.PLAYER_SIZE;
    const size = rawSize * this.scale;
    const color = 0x3DDC84; // Android Green

    this.shadowGraphics.clear();
    this.boardGraphics.clear();
    this.mascotGraphics.clear();

    // --- MEASUREMENTS ---
    const u = size / 10;
    const boardW = size * 2.5;
    const boardH = 6;
    const wheelRad = 5;
    
    // Local Y coordinates
    // Physics bounds bottom is roughly +20 (CONFIG.PLAYER_SIZE/2)
    // We want wheels to touch the ground.
    const physicsBottomY = 20;
    const wheelY = physicsBottomY - wheelRad;
    const deckY = wheelY - 6;

    // --- 1. SHADOW (Dynamic) ---
    // Shadow should stay at the global ground level relative to the player
    // Player Y moves up when jumping.
    // The ground is at this.globalGroundY.
    // Shadow Local Y = (Global Ground Y - Current Global Y)
    // Note: this.y is global Y.
    // Wait, physics handles collisions based on CONFIG.PLAYER_SIZE/2.
    // Ground is at `ground.getTopY()`.
    // this.groundY was initialized as `y + size/2`.
    // Let's assume the ground is always at `this.globalGroundY`.

    let heightFromGround = 0;
    // We can infer height from current Y vs initial Y or global ground Y.
    // If we passed `ground.getTopY()` we could use that.
    // But `this.groundY` is stored.
    // Let's rely on `this.groundY` being the ground level.

    const relativeGroundY = this.globalGroundY - this.y;
    // However, if we scroll or move ground? Ground is flat in this game.

    // Calculate Shadow Properties
    // height > 0 means we are in air (if y < groundY).
    // Note: y is smaller when higher.
    const height = Math.max(0, relativeGroundY - physicsBottomY); // Approximate height above ground

    // As height increases, shadow gets smaller and fainter
    // Adjusted for better visibility: slower fade, higher base alpha
    const shadowScale = 1 / (1 + height * 0.005);
    const shadowAlpha = 0.5 * shadowScale;

    this.shadowGraphics.ellipse(0, relativeGroundY, boardW * 0.6 * shadowScale, 6 * shadowScale);
    this.shadowGraphics.fill({ color: 0x000000, alpha: shadowAlpha });

    // --- 2. SKATEBOARD (Enhanced) ---

    // Trucks (Axles)
    const truckW = boardW * 0.5;
    const truckH = 4;
    const truckY = deckY + boardH; // Below deck
    this.boardGraphics.roundRect(-truckW/2 - boardW*0.2, truckY - 2, truckW/2, truckH, 1);
    this.boardGraphics.roundRect(truckW/2 + boardW*0.2 - truckW/2, truckY - 2, truckW/2, truckH, 1);
    this.boardGraphics.fill(0xAAAAAA); // Silver

    // Wheels
    const wheelOffset = boardW * 0.3;
    const wheelColor = 0xD5E8CF;

    // Draw Wheels (Darker/More detailed)
    this.boardGraphics.circle(-wheelOffset, wheelY, wheelRad);
    this.boardGraphics.circle(wheelOffset, wheelY, wheelRad);
    this.boardGraphics.fill(wheelColor);

    // Rims/Hubs
    this.boardGraphics.circle(-wheelOffset, wheelY, wheelRad * 0.4);
    this.boardGraphics.circle(wheelOffset, wheelY, wheelRad * 0.4);
    this.boardGraphics.fill(0x555555);

    // Spokes (Spinning)
    if (this.isGrounded) {
       const spin = (this.animationTimer * 0.3) % (Math.PI * 2);
       this.boardGraphics.circle(-wheelOffset + Math.cos(spin)*2, wheelY + Math.sin(spin)*2, 1.5);
       this.boardGraphics.circle(wheelOffset + Math.cos(spin)*2, wheelY + Math.sin(spin)*2, 1.5);
       this.boardGraphics.fill(0xFFFFFF);
    }

    // Deck
    this.boardGraphics.roundRect(-boardW/2, deckY, boardW, boardH, 3);
    this.boardGraphics.fill(0x2B2D30);

    // Grip Tape (Darker top)
    this.boardGraphics.roundRect(-boardW/2 + 2, deckY, boardW - 4, 2, 1);
    this.boardGraphics.fill(0x111111);

    // --- 3. ANDROID MASCOT (Seam Fix) ---
    const bob = this.isGrounded ? Math.sin(this.animationTimer * 0.2) * 2 : 0;
    
    // Dimensions
    const bodyWidth = 8 * u;
    const bodyHeight = 7 * u;
    const headRadius = bodyWidth / 2;
    const limbWidth = 2 * u;
    const limbHeight = 4.5 * u;
    const gap = 0.5 * u;
    const eyeRadius = 0.4 * u;
    const antennaLength = 2.5 * u;

    // Anchor
    const feetY = deckY + bob;
    // Overlap Fix: Move leg top UP slightly (decrease Y)
    const legOverlap = 2 * u; // Significant overlap into body
    const legTopY = feetY - limbHeight;
    const bodyBottomY = legTopY + legOverlap; // Body starts lower than leg top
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

    this.mascotGraphics.moveTo(-antBaseX, antBaseY);
    this.mascotGraphics.lineTo(
        -antBaseX - Math.sin(antAngle) * antennaLength,
        antBaseY - Math.cos(antAngle) * antennaLength
    );
    this.mascotGraphics.moveTo(antBaseX, antBaseY);
    this.mascotGraphics.lineTo(
        antBaseX + Math.sin(antAngle) * antennaLength,
        antBaseY - Math.cos(antAngle) * antennaLength
    );
    this.mascotGraphics.stroke({ width: 0.6 * u, color: color, cap: 'round' });

    // -- ARMS --
    const armXOffset = bodyWidth/2 + limbWidth/2 + 0.2*u;
    const armY = bodyTopY + u;

    this.mascotGraphics.beginFill(color);
    this.mascotGraphics.drawRoundedRect(-armXOffset - limbWidth/2, armY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.drawRoundedRect(armXOffset - limbWidth/2, armY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.endFill();
  }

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
    const isHardLanding = this.velocityY > 2.0;

    this.isGrounded = true;
    this.jumpCount = 0;
    this.velocityY = 0;
    this.rotation = 0;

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
    this.globalGroundY = this.groundY; // Update ground reference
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
