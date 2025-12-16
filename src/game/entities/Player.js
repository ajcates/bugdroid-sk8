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

    // Ramp & Trick State
    this.onRamp = false;
    this.rampProgress = 0;
    this.atRampEdge = false;
    this.rampBoostActive = false;
    this.rampBoostTimer = 0;
    this.doingTrick = false;
    this.trickRotation = 0;
    this.trickTimer = 0;

    // Configuration
    this.scale = 0.96; // 20% bigger than original 0.8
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

    // Update ramp boost timer
    if (this.rampBoostActive) {
      this.rampBoostTimer -= 1; // Decrement by 1 frame (not delta, to be consistent)
      if (this.rampBoostTimer <= 0) {
        this.rampBoostActive = false;
        this.rampBoostTimer = 0;
      }
    }

    // Update trick animation
    if (this.doingTrick) {
      this.trickTimer += delta;
      this.trickRotation += 0.25 * delta; // Faster spin speed for impressive trick

      // End trick after one full rotation
      if (this.trickRotation >= Math.PI * 2) {
        this.doingTrick = false;
        this.trickRotation = 0;
        this.trickTimer = 0;
      }
    }

    // State Logic
    if (!this.isGrounded) {
      if (this.velocityY < 0) this.state = 'jumping';
      else this.state = 'falling';
    } else {
      this.state = 'running';
    }

    // Rotation Logic
    if (this.doingTrick) {
      // Full 360 spin during trick
      this.rotation = this.trickRotation;
    } else if (this.onRamp && this.isGrounded) {
      // Tilt with ramp slope (ramp goes from 0 to -60 degrees)
      this.rotation = -this.rampProgress * 0.5; // Gradual tilt up the ramp
    } else if (this.state === 'jumping') {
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
    const boardH = 5;
    const wheelRad = 5;

    // Positioning
    // Physics bounds bottom is roughly +20 (CONFIG.PLAYER_SIZE/2)
    // We want wheels to touch the ground.
    const physicsBottomY = 20;
    const wheelY = physicsBottomY - wheelRad; // Wheels at Y=15 (center)
    const truckH = 3;
    // Position trucks so their bottom sits on wheel top
    const truckY = wheelY - wheelRad - truckH; // Truck top at Y=7, bottom at Y=10 (wheel top)
    const deckY = truckY; // Deck bottom sits on truck top

    // --- 1. SHADOW (Dynamic) ---
    const relativeGroundY = this.globalGroundY - this.y;
    const height = Math.max(0, relativeGroundY - physicsBottomY);
    const shadowScale = 1 / (1 + height * 0.005);
    const shadowAlpha = 0.5 * shadowScale;

    this.shadowGraphics.ellipse(0, relativeGroundY, boardW * 0.6 * shadowScale, 6 * shadowScale);
    this.shadowGraphics.fill({ color: 0x000000, alpha: shadowAlpha });

    // --- 2. SKATEBOARD (Enhanced with Tail and Nose) ---
    const wheelOffset = boardW * 0.28; // Slightly closer together
    const wheelColor = 0xD5E8CF;

    // Trucks (Axles) - Draw FIRST (under wheels), half as wide
    const truckW = boardW * 0.2; // Half the previous width
    this.boardGraphics.roundRect(-truckW/2 - wheelOffset, truckY, truckW, truckH, 1);
    this.boardGraphics.roundRect(-truckW/2 + wheelOffset, truckY, truckW, truckH, 1);
    this.boardGraphics.fill(0xAAAAAA); // Silver

    // Draw Wheels (on top of trucks)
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

    // Deck with Tail and Nose
    const noseLength = boardW * 0.15; // Length of nose curve
    const tailLength = boardW * 0.15; // Length of tail curve
    const kickHeight = 8; // How high the tail/nose kick up
    const deckMainW = boardW - noseLength - tailLength; // Middle flat part

    // Draw deck as a path with curves (kicks UP, not down)
    this.boardGraphics.moveTo(-boardW/2, deckY - kickHeight); // Start at tail tip (UP)

    // Tail curve (back) - curves down to flat deck
    this.boardGraphics.quadraticCurveTo(
      -boardW/2 + tailLength * 0.5, deckY, // Control point
      -boardW/2 + tailLength, deckY // End at flat deck
    );

    // Flat middle section (bottom)
    this.boardGraphics.lineTo(boardW/2 - noseLength, deckY);

    // Nose curve (front) - curves up from flat deck
    this.boardGraphics.quadraticCurveTo(
      boardW/2 - noseLength * 0.5, deckY, // Control point
      boardW/2, deckY - kickHeight // End at nose tip (UP)
    );

    // Top edge - nose
    this.boardGraphics.lineTo(boardW/2, deckY - kickHeight - boardH);
    this.boardGraphics.quadraticCurveTo(
      boardW/2 - noseLength * 0.5, deckY - boardH,
      boardW/2 - noseLength, deckY - boardH
    );

    // Top edge - flat middle
    this.boardGraphics.lineTo(-boardW/2 + tailLength, deckY - boardH);

    // Top edge - tail
    this.boardGraphics.quadraticCurveTo(
      -boardW/2 + tailLength * 0.5, deckY - boardH,
      -boardW/2, deckY - kickHeight - boardH
    );

    this.boardGraphics.closePath();
    this.boardGraphics.fill(0x2B2D30);

    // Grip Tape on top (simplified - just a stripe)
    this.boardGraphics.moveTo(-boardW/2 + tailLength, deckY - boardH);
    this.boardGraphics.lineTo(boardW/2 - noseLength, deckY - boardH);
    this.boardGraphics.stroke({ width: 2, color: 0x111111 });

    // --- 3. ANDROID MASCOT (Seam Fix) ---
    const bob = this.isGrounded ? Math.sin(this.animationTimer * 0.2) * 2 : 0;
    
    // Dimensions
    const bodyWidth = 8 * u;
    const bodyHeight = 7 * u;
    const headRadius = bodyWidth / 2;
    const limbWidth = 2 * u;
    const limbHeight = 4.5 * u;
    const neckGap = 0.8 * u; // Visible gap beneath head (2/3rds of original 1.2)
    const eyeRadius = 0.4 * u;
    const antennaLength = 2.5 * u;

    // Anchor - mascot stands on TOP of deck
    const feetY = deckY - boardH + bob;
    // Overlap Fix: Move leg top UP slightly (decrease Y)
    const legOverlap = 2 * u; // Significant overlap into body
    const legTopY = feetY - limbHeight;
    const bodyBottomY = legTopY + legOverlap; // Body starts lower than leg top
    const bodyTopY = bodyBottomY - bodyHeight;

    // Head movement for realistic skateboarding
    let headOffsetY = 0;
    let headOffsetX = 0;

    if (this.isGrounded) {
      // Subtle head bob when running
      headOffsetY = Math.sin(this.animationTimer * 0.2) * 0.5;
    } else {
      // Head movement based on velocity
      if (this.velocityY < 0) {
        // Jumping up - head tilts back slightly
        headOffsetY = -1;
        headOffsetX = -0.5;
      } else if (this.velocityY > 0) {
        // Falling down - head tilts forward slightly
        headOffsetY = 0.5;
        headOffsetX = 0.5;
      }
    }

    const headBaseY = bodyTopY - neckGap + headOffsetY; // Head separated from body by neckGap with movement

    // -- LEGS --
    const legXOffset = bodyWidth / 4;

    // Left Leg
    this.mascotGraphics.roundRect(-legXOffset - limbWidth/2, legTopY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.fill(color);

    // Right Leg
    this.mascotGraphics.roundRect(legXOffset - limbWidth/2, legTopY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.fill(color);

    // -- BODY -- (square top corners, rounded bottom corners)
    const cornerRadius = u;

    // Start at top-left corner (square)
    this.mascotGraphics.moveTo(-bodyWidth/2, bodyTopY);
    // Top edge
    this.mascotGraphics.lineTo(bodyWidth/2, bodyTopY);
    // Right edge down to corner
    this.mascotGraphics.lineTo(bodyWidth/2, bodyTopY + bodyHeight - cornerRadius);
    // Bottom-right rounded corner
    this.mascotGraphics.arcTo(bodyWidth/2, bodyTopY + bodyHeight, bodyWidth/2 - cornerRadius, bodyTopY + bodyHeight, cornerRadius);
    // Bottom edge
    this.mascotGraphics.lineTo(-bodyWidth/2 + cornerRadius, bodyTopY + bodyHeight);
    // Bottom-left rounded corner
    this.mascotGraphics.arcTo(-bodyWidth/2, bodyTopY + bodyHeight, -bodyWidth/2, bodyTopY + bodyHeight - cornerRadius, cornerRadius);
    // Left edge back to top
    this.mascotGraphics.lineTo(-bodyWidth/2, bodyTopY);
    this.mascotGraphics.fill(color);

    // -- HEAD -- (with movement offset)
    this.mascotGraphics.arc(headOffsetX, headBaseY, headRadius, Math.PI, 0);
    this.mascotGraphics.lineTo(-headRadius + headOffsetX, headBaseY);
    this.mascotGraphics.fill(color);

    // -- EYES --
    const eyeY = headBaseY - headRadius * 0.6;
    const eyeX = headRadius * 0.45;

    // Left Eye
    this.mascotGraphics.circle(-eyeX + headOffsetX, eyeY, eyeRadius);
    this.mascotGraphics.fill(0xFFFFFF);

    // Right Eye
    this.mascotGraphics.circle(eyeX + headOffsetX, eyeY, eyeRadius);
    this.mascotGraphics.fill(0xFFFFFF);

    // -- ANTENNAS --
    const antBaseY = headBaseY - headRadius * 0.85;
    const antBaseX = headRadius * 0.4;
    const antAngle = 30 * (Math.PI / 180);

    this.mascotGraphics.moveTo(-antBaseX + headOffsetX, antBaseY);
    this.mascotGraphics.lineTo(
        -antBaseX - Math.sin(antAngle) * antennaLength + headOffsetX,
        antBaseY - Math.cos(antAngle) * antennaLength
    );
    this.mascotGraphics.moveTo(antBaseX + headOffsetX, antBaseY);
    this.mascotGraphics.lineTo(
        antBaseX + Math.sin(antAngle) * antennaLength + headOffsetX,
        antBaseY - Math.cos(antAngle) * antennaLength
    );
    this.mascotGraphics.stroke({ width: 0.6 * u, color: color, cap: 'round' });

    // -- ARMS --
    const armXOffset = bodyWidth/2 + limbWidth/2 + 0.2*u;
    const armY = bodyTopY + u;

    // Left Arm
    this.mascotGraphics.roundRect(-armXOffset - limbWidth/2, armY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.fill(color);

    // Right Arm
    this.mascotGraphics.roundRect(armXOffset - limbWidth/2, armY, limbWidth, limbHeight, limbWidth/2);
    this.mascotGraphics.fill(color);
  }

  jump(force, fromRampEdge = false) {
    this.velocityY = force;
    const wasDoubleJump = this.jumpCount > 0;
    this.jumpCount++;

    // Apply ramp boost if jumping from ramp edge
    if (fromRampEdge && !wasDoubleJump) {
      this.velocityY *= 1.4; // 40% extra air (increased for more time)
      this.rampBoostActive = true;
      this.rampBoostTimer = 60; // Boost lasts 60 frames (1 second at 60fps) - plenty of time!
      if (this.onRampBoost) {
        this.onRampBoost(this.x, this.y);
      }
    }

    // Start trick if double jumping during ramp boost OR just after launching from ramp
    if (wasDoubleJump && (this.rampBoostActive || this.rampBoostTimer > 0)) {
      this.doingTrick = true;
      this.trickRotation = 0;
      this.trickTimer = 0;
      // Keep boost active during trick
      this.rampBoostActive = true;
      this.rampBoostTimer = Math.max(this.rampBoostTimer, 30); // Ensure boost lasts through trick
      if (this.onTrick) {
        this.onTrick(this.x, this.y);
      }
    }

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
    const wasTrick = this.doingTrick;

    this.isGrounded = true;
    this.jumpCount = 0;
    this.velocityY = 0;
    this.rotation = 0;

    // End trick on landing
    if (wasTrick) {
      this.doingTrick = false;
      this.trickRotation = 0;
      this.trickTimer = 0;
    }

    if (wasAirborne && isHardLanding && this.onLand) {
      this.onLand(this.x, this.y + CONFIG.PLAYER_SIZE / 2);
    }
  }

  setRampState(onRamp, rampProgress = 0) {
    this.onRamp = onRamp;
    this.rampProgress = rampProgress;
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

