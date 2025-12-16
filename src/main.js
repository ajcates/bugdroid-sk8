// PixiJS is loaded from CDN and available as global PIXI object
const { Application, Graphics, Text } = PIXI;

// Game state
let player;
let ground;
let physics;
let input;
let scrollCamera;
let obstacleManager;
let rampManager;
let parallaxBackground;
let particleSystem;
let speedLines;
let screenFlash;
let cameraZoom;
let groundWave;
let uiManager;
let postProcessing; // Add PostProcessing
let gameStarted = false;
let gameOver = false;

// Game logic variables
let lastGroundColor = -1;
let lastBackgroundColor = -1;

// Initialize PixiJS Application
const app = new Application();

// Initialize the application
async function init() {
  // Initialize the app with responsive dimensions
  await app.init({
    background: CONFIG.BACKGROUND_COLOR,
    resizeTo: window,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
    antialias: true,
  });

  // Add canvas to DOM
  document.body.appendChild(app.canvas);

  // Handle window resize
  window.addEventListener('resize', onResize);

  // Prevent default touch behaviors
  document.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  // Initialize game
  setupGame();

  console.log('Game initialized!');
  console.log(`Screen size: ${app.screen.width}x${app.screen.height}`);
}

function setupGame() {
  // Create parallax background (add first so it's behind everything)
  parallaxBackground = new ParallaxBackground(app.screen.width, app.screen.height);
  app.stage.addChild(parallaxBackground.container);

  // Create scroll camera with world container
  scrollCamera = new ScrollCamera();
  app.stage.addChild(scrollCamera.getContainer());

  // Create ground (Not in world container - manages its own scrolling for infinite effect)
  ground = new Ground(app.screen.width, app.screen.height);
  app.stage.addChildAt(ground.container, 1);

  // Create obstacle manager
  obstacleManager = new ObstacleManager(scrollCamera.getContainer(), ground.getTopY());

  // Create ramp manager
  rampManager = new RampManager(scrollCamera.getContainer(), ground.getTopY());

  // Link obstacle manager with ramp manager to avoid conflicts
  obstacleManager.setRampManager(rampManager);

  // Create speed lines (behind player)
  speedLines = new SpeedLines(app.screen.width, app.screen.height);
  app.stage.addChild(speedLines.container);

  // Create ground wave effects (add to world container so they scroll)
  groundWave = new GroundWave();
  scrollCamera.getContainer().addChild(groundWave.container);

  // Create particle system (add to stage so particles stay in place)
  particleSystem = new ParticleSystem();
  app.stage.addChild(particleSystem.container);

  // Create player (not in world container - stays at fixed position)
  const startX = CONFIG.PLAYER_X_POSITION;
  const startY = ground.getTopY() - CONFIG.PLAYER_SIZE / 2;
  player = new Player(startX, startY);
  app.stage.addChild(player.container);

  // Set up particle effect callbacks
  player.onJump = (x, y) => {
    particleSystem.emitJumpDust(x, y);
  };
  player.onLand = (x, y) => {
    particleSystem.emitLandingImpact(x, y);
    groundWave.emit(x, y + CONFIG.PLAYER_SIZE / 2, 0x00ff88);
    cameraZoom.punch(-0.03); // Zoom in on landing
  };
  player.onDoubleJump = (x, y) => {
    particleSystem.emitDoubleJumpBoost(x, y);
    cameraZoom.punch(0.02);
  };
  player.onRampBoost = (x, y) => {
    // Extra particles and effects for ramp boost
    particleSystem.emitDoubleJumpBoost(x, y);
    screenFlash.flash(0xFFD700, 0.3, 0.1); // Gold flash
    cameraZoom.punch(0.04);
  };
  player.onTrick = (x, y) => {
    // Particle burst for trick
    particleSystem.emitExplosion(x, y);
    screenFlash.flash(0x00FFFF, 0.5, 0.15); // Cyan flash
    cameraZoom.punch(0.05);
  };

  // Initialize physics
  physics = new Physics();

  // Initialize screen flash (on top of everything)
  screenFlash = new ScreenFlash(app.screen.width, app.screen.height);
  app.stage.addChild(screenFlash.graphics);

  // Initialize camera zoom
  cameraZoom = new CameraZoom(app.stage);

  // Initialize UI Manager
  uiManager = new UIManager(app);

  // Initialize PostProcessing
  postProcessing = new PostProcessing(app);

  // Initialize input with jump callback
  input = new Input(() => handleInput());

  // Start game loop
  app.ticker.add((delta) => gameLoop(delta));
}

function handleInput() {
  if (gameOver) {
    // Restart game
    restartGame();
    return;
  }

  if (!gameStarted) {
    gameStarted = true;
    uiManager.startGame();
  }

  // Check if player can jump
  if (player.canJump()) {
    // Determine jump force based on jump count
    const force = player.jumpCount === 0 ? CONFIG.JUMP_FORCE : CONFIG.DOUBLE_JUMP_FORCE;

    // Check if at ramp edge (stored during ramp collision check)
    const atRampEdge = player.atRampEdge || false;
    player.jump(force, atRampEdge);
  }
}

function gameLoop(delta) {
  if (gameOver) {
    // Still update particles even when game over
    particleSystem.update(delta.deltaTime);
    uiManager.update(delta.deltaTime);
    // Update post processing even when game over
    postProcessing.update(delta.deltaTime, 0);
    return;
  }

  if (!gameStarted) {
    uiManager.update(delta.deltaTime);
    // Update post processing (idle effect)
    postProcessing.update(delta.deltaTime, 0);
    return;
  }

  // Update parallax background
  const distance = scrollCamera.getDistance();
  parallaxBackground.update(delta.deltaTime, scrollCamera.getSpeed(), distance);

  // Update background color based on theme (only if changed)
  const backgroundColor = parallaxBackground.getBackgroundColor();
  if (backgroundColor !== lastBackgroundColor) {
    app.renderer.background.color = backgroundColor;
    lastBackgroundColor = backgroundColor;
  }

  // Update ground color based on theme (only if changed)
  const groundColor = parallaxBackground.getGroundColor();
  if (groundColor !== lastGroundColor) {
    ground.draw(groundColor);
    lastGroundColor = groundColor;
  }
  
  // Update ground grid position
  ground.update(delta.deltaTime, scrollCamera.getContainer().x);

  // Update scroll camera
  scrollCamera.update(delta.deltaTime);

  // Update obstacles
  obstacleManager.update(delta.deltaTime, scrollCamera.getContainer().x, scrollCamera.getSpeed());

  // Update ramps
  rampManager.update(delta.deltaTime, scrollCamera.getContainer().x, scrollCamera.getSpeed());

  // Apply physics to player
  physics.applyGravity(player, delta.deltaTime);
  physics.updatePosition(player, delta.deltaTime);

  const groundY = ground.getTopY();

  // Check ramp collisions FIRST (before ground)
  let onAnyRamp = false;
  player.atRampEdge = false;
  const ramps = rampManager.getActiveRamps();
  const cameraX = scrollCamera.getContainer().x;

  for (let ramp of ramps) {
    const rampCheck = physics.checkRampCollision(player, ramp, groundY, cameraX);
    if (rampCheck.onRamp) {
      onAnyRamp = true;
      player.setRampState(true, rampCheck.rampProgress);
      player.atRampEdge = rampCheck.atEdge;

      // Position player on ramp surface and set grounded
      const playerBounds = player.getBounds();
      if (playerBounds.bottom >= rampCheck.rampY) {
        player.y = rampCheck.rampY - CONFIG.PLAYER_SIZE / 2;
        if (!player.isGrounded) {
          player.land();
        } else {
          player.isGrounded = true;
          player.jumpCount = 0;
          player.velocityY = 0;
        }
      }
      break;
    }
  }

  // Only check ground collision if NOT on a ramp
  if (!onAnyRamp) {
    player.setRampState(false, 0);
    player.atRampEdge = false;
    physics.checkGroundCollision(player, groundY);
  }

  // Check obstacle collisions and near misses
  const obstacles = obstacleManager.getActiveObstacles();
  for (let obstacle of obstacles) {
    if (physics.checkObstacleCollision(player, obstacle)) {
      triggerGameOver();
      break;
    }

    // Near miss detection
    const playerBounds = player.getBounds();
    const obstacleBounds = obstacle.getBounds();
    const nearMissDistance = 30;

    if (!obstacle.nearMissTriggered) {
      // Check if player just passed the obstacle closely
      const passedObstacle = playerBounds.left > obstacleBounds.right;
      const wasClose = Math.abs(playerBounds.bottom - obstacleBounds.top) < nearMissDistance ||
                       Math.abs(playerBounds.top - obstacleBounds.bottom) < nearMissDistance ||
                       Math.abs(playerBounds.left - obstacleBounds.right) < nearMissDistance;

      if (passedObstacle && wasClose) {
        particleSystem.emitNearMiss(obstacle.x, obstacle.y);
        particleSystem.emitWhoosh(obstacle.x, obstacle.y);
        screenFlash.flash(0xffff00, 0.2, 0.15);
        obstacle.nearMissTriggered = true;
      }
    }
  }

  // Update player
  player.update(delta.deltaTime);

  // Emit trail particles when jumping
  if (!player.isGrounded && Math.random() < 0.3) {
    particleSystem.emitTrail(player.x, player.y + CONFIG.PLAYER_SIZE / 2);
  }

  // Emit sparkle particles when running
  if (player.isGrounded && Math.random() < 0.1) {
    particleSystem.emitSparkle(player.x, player.y + CONFIG.PLAYER_SIZE / 2);
  }

  // Update particles
  particleSystem.update(delta.deltaTime);

  // Update ground waves
  groundWave.update(delta.deltaTime);

  // Update speed lines
  speedLines.update(delta.deltaTime, scrollCamera.getSpeed());

  // Update screen flash
  screenFlash.update(delta.deltaTime);

  // Update camera zoom based on speed
  cameraZoom.setSpeedZoom(scrollCamera.getSpeed());
  cameraZoom.update(delta.deltaTime);
  
  // Update post processing (pass shake amount for glitch effect)
  
  // Update UI manager
  uiManager.update(delta.deltaTime);

  // Update score
  uiManager.updateScore(distance);
}

function triggerGameOver() {
  gameOver = true;
  uiManager.showGameOver(scrollCamera.getDistance());

  // Massive explosion effect on collision
  particleSystem.emitExplosion(player.x, player.y);
  screenFlash.flash(0xff0000, 0.8, 0.05); // Red flash
  cameraZoom.punch(-0.2); // Zoom in dramatically

  console.log('Game Over! Distance:', scrollCamera.getDistance());
}

function restartGame() {
  gameOver = false;
  gameStarted = false;

  // Reset UI
  uiManager.showStart();

  // Reset player
  const startY = ground.getTopY() - CONFIG.PLAYER_SIZE / 2;
  player.setPosition(CONFIG.PLAYER_X_POSITION, startY);
  player.velocityY = 0;
  player.isGrounded = true;
  player.jumpCount = 0;

  // Reset camera and obstacles
  scrollCamera.reset();
  obstacleManager.reset();
  rampManager.reset();

  // Reset visual systems
  parallaxBackground.reset();
  particleSystem.reset();
  speedLines.reset();
  screenFlash.reset();
  groundWave.reset();
  cameraZoom.reset();
  
  // Post processing reset (no-op with simplified version)

  // Reset game state

  // Reset color tracking and force redraw
  lastGroundColor = -1;
  lastBackgroundColor = -1;
  app.renderer.background.color = parallaxBackground.getBackgroundColor();
  ground.draw(parallaxBackground.getGroundColor());

  console.log('Game restarted!');
}

function onResize() {
  if (!app.renderer) return;

  // Update parallax background
  if (parallaxBackground) {
    parallaxBackground.resize(app.screen.width, app.screen.height);
  }

  // Update ground size
  if (ground) {
    ground.resize(app.screen.width, app.screen.height);
  }

  // Update speed lines
  if (speedLines) {
    speedLines.resize(app.screen.width, app.screen.height);
  }

  // Update screen flash
  if (screenFlash) {
    screenFlash.resize(app.screen.width, app.screen.height);
  }

  // Update UI
  if (uiManager) {
    uiManager.resize(app.screen.width, app.screen.height);
  }
  
  // Update PostProcessing
  if (postProcessing) {
    postProcessing.resize(app.screen.width, app.screen.height);
  }

  console.log(`Resized to: ${app.screen.width}x${app.screen.height}`);
}

// Start the game
init().catch((error) => {
  console.error('Failed to initialize game:', error);
});
