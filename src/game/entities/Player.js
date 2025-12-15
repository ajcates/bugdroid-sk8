// Player entity class (Android Mascot - Geometric Reconstruction)

class Player {
  constructor(x, y) {
    const { Graphics } = PIXI;

    this.container = new PIXI.Container();

    // Layers
    this.shadowGraphics = new Graphics();
    this.container.addChild(this.shadowGraphics);

    this.boardGraphics = new Graphics();
    this.container.addChild(this.boardGraphics);

    this.mascotGraphics = new Graphics();
    this.container.addChild(this.mascotGraphics);

    // Position
    this.x = x;
    this.y = y;
    this.groundY = y + CONFIG.PLAYER_SIZE / 2; 
    this.container.x = x;
    this.container.y = y;

    // Physics
    this.velocityX = 0;
    this.velocityY = 0;
    this.isGrounded = false;
    this.jumpCount = 0;

    // Animation
    this.state = 'idle';
    this.animationTimer = 0;
    this.rotation = 0;
    
    // Config
    this.scale = 0.8; 

    // Draw static elements once if possible, but we redraw for animation
    this.draw();
  }

  draw() {
    const rawSize = CONFIG.PLAYER_SIZE;
    const size = rawSize * this.scale;
    const color = 0x3DDC84; // Solid Android Green

    this.shadowGraphics.clear();
    this.boardGraphics.clear();
    this.mascotGraphics.clear();

    // --- 1. SKATEBOARD ---
    // Specs
    const boardW = size * 2.5;
    const boardH = 6;
    const wheelRad = 5;
    
    // Positioning
    // Ground is at this.groundY (global) -> local Y is this.groundY - this.y
    const groundLocalY = size/2 / this.scale; // Approximate base
    const wheelY = groundLocalY - wheelRad;
    const deckY = wheelY - wheelRad - boardH;
    
    // Draw Wheels
    const wheelOffset = boardW * 0.3;
    this.boardGraphics.circle(-wheelOffset, wheelY, wheelRad);
    this.boardGraphics.circle(wheelOffset, wheelY, wheelRad);
    this.boardGraphics.fill(0xD5E8CF);
    
    // Wheel Spokes
    if (this.isGrounded) {
        const spin = (this.animationTimer * 0.2) % (Math.PI * 2);
        this.boardGraphics.circle(-wheelOffset + Math.cos(spin)*2, wheelY + Math.sin(spin)*2, 1.5);
        this.boardGraphics.circle(wheelOffset + Math.cos(spin)*2, wheelY + Math.sin(spin)*2, 1.5);
        this.boardGraphics.fill(0x101E10);
    }

    // Draw Deck
    this.boardGraphics.roundRect(-boardW/2, deckY, boardW, boardH, 3);
    this.boardGraphics.fill(0x2B2D30);
    
    // Shadow
    this.shadowGraphics.ellipse(0, groundLocalY, boardW * 0.6, 6);
    this.shadowGraphics.fill({ color: 0x000000, alpha: 0.3 });


    // --- 2. ANDROID MASCOT ---
    // Geometric Construction
    const u = size / 8; 
    const bodyW = 10 * u;
    const bodyRad = bodyW / 2; // 5u
    const bodyH = 9 * u;
    const gap = 0.5 * u;
    const legW = 2 * u;
    const legH = 3 * u;
    const armW = 2 * u;
    const armH = 7 * u;
    
    // Animation Bob
    const bob = Math.sin(this.animationTimer * 0.15) * 2;
    const yOffset = this.isGrounded ? bob : -5;
    
    const footY = deckY;
    const legTopY = footY - legH + yOffset;
    const bodyBottomY = legTopY;
    const bodyTopY = bodyBottomY - bodyH;
    const headBaseY = bodyTopY - gap;
    
    // LEGS
    const legXOffset = bodyRad * 0.5; // Centers of legs
    
    // Left Leg
    this.mascotGraphics.roundRect(-legXOffset - legW/2, legTopY, legW, legH + (footY - legTopY), legW/2);
    // Right Leg
    this.mascotGraphics.roundRect(legXOffset - legW/2, legTopY, legW, legH + (footY - legTopY), legW/2);
    this.mascotGraphics.fill(color);
    
    // BODY (Manual Path for U-Shape)
    // Top-Left (-bodyRad, bodyTopY)
    // Top-Right (bodyRad, bodyTopY)
    // Bottom-Right (bodyRad, bodyBottomY) -> Rounded
    // Bottom-Left (-bodyRad, bodyBottomY) -> Rounded
    
    const cornerRad = 2 * u; // Radius for bottom corners
    
    this.mascotGraphics.beginPath();
    this.mascotGraphics.moveTo(-bodyRad, bodyTopY);
    this.mascotGraphics.lineTo(bodyRad, bodyTopY); // Top Edge
    this.mascotGraphics.lineTo(bodyRad, bodyBottomY - cornerRad); // Right Edge
    this.mascotGraphics.quadraticCurveTo(bodyRad, bodyBottomY, bodyRad - cornerRad, bodyBottomY); // Bottom Right Corner
    this.mascotGraphics.lineTo(-bodyRad + cornerRad, bodyBottomY); // Bottom Edge
    this.mascotGraphics.quadraticCurveTo(-bodyRad, bodyBottomY, -bodyRad, bodyBottomY - cornerRad); // Bottom Left Corner
    this.mascotGraphics.lineTo(-bodyRad, bodyTopY); // Left Edge
    this.mascotGraphics.fill(color);
    
    // HEAD
    // Perfect Semicircle.
    this.mascotGraphics.beginPath();
    this.mascotGraphics.arc(0, headBaseY, bodyRad, Math.PI, 0); // PI to 0 draws top arc
    this.mascotGraphics.lineTo(-bodyRad, headBaseY); // Close loop
    this.mascotGraphics.fill(color);
    
    // EYES
    // White circles.
    const eyeY = headBaseY - bodyRad * 0.6;
    const eyeX = bodyRad * 0.45; // Wide set
    const eyeRad = 0.8 * u;
    
    this.mascotGraphics.circle(-eyeX, eyeY, eyeRad);
    this.mascotGraphics.circle(eyeX, eyeY, eyeRad);
    this.mascotGraphics.fill(0xFFFFFF);
    
    // ANTENNAS
    // Lines from top of head.
    const antLen = 3 * u;
    const antBaseY = headBaseY - bodyRad * 0.85; // Near top
    const antBaseX = bodyRad * 0.4; 
    const antAngle = 0.5; // Radians
    
    // Left
    this.mascotGraphics.moveTo(-antBaseX, antBaseY);
    this.mascotGraphics.lineTo(-antBaseX - Math.sin(antAngle)*antLen, antBaseY - Math.cos(antAngle)*antLen);
    this.mascotGraphics.stroke({ width: 0.8 * u, color: color, cap: 'round' });
    
    // Right
    this.mascotGraphics.moveTo(antBaseX, antBaseY);
    this.mascotGraphics.lineTo(antBaseX + Math.sin(antAngle)*antLen, antBaseY - Math.cos(antAngle)*antLen);
    this.mascotGraphics.stroke({ width: 0.8 * u, color: color, cap: 'round' });
    
    // ARMS
    // Floating pills.
    const armX = bodyRad + armW/2 + 0.5*u;
    const shoulderY = bodyTopY + 1*u;
    
    this.mascotGraphics.roundRect(-armX - armW/2, shoulderY, armW, armH, armW/2);
    this.mascotGraphics.roundRect(armX - armW/2, shoulderY, armW, armH, armW/2);
    this.mascotGraphics.fill(color);
  }

  update(delta) {
    this.animationTimer += delta;
    
    if (!this.isGrounded) {
      this.state = 'jumping'; 
    } else {
      this.state = 'running';
    }

    if (this.state === 'jumping') {
      this.rotation = -0.3; 
    } else if (this.state === 'falling') {
      this.rotation = 0.1; 
    } else {
      this.rotation = 0;
    }

    this.container.rotation = this.rotation;
    this.container.y = this.y;
    this.draw();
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
    this.isGrounded = true;
    this.jumpCount = 0;
    this.velocityY = 0;

    if (wasAirborne && this.onLand) {
      this.onLand(this.x, this.y + CONFIG.PLAYER_SIZE / 2);
    }
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.groundY = y + CONFIG.PLAYER_SIZE / 2; 
    this.container.x = x;
    this.container.y = y;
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
