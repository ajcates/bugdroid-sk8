// Game configuration and constants

const CONFIG = {
  // Physics
  GRAVITY: 0.6,
  TERMINAL_VELOCITY: 15,

  // Player
  PLAYER_SIZE: 40,
  PLAYER_COLOR: 0x3DDC84, // Android Green
  PLAYER_X_POSITION: 150, // Fixed X position on screen

  // Jump
  JUMP_FORCE: -12,
  DOUBLE_JUMP_FORCE: -10,
  MAX_JUMPS: 2,

  // Ground
  GROUND_HEIGHT: 80,
  GROUND_COLOR: 0x2d4a3e,

  // Scroll
  SCROLL_SPEED: 4,
  SCROLL_ACCELERATION: 0.001, // Gradual speed increase
  MAX_SCROLL_SPEED: 8,

  // Obstacles
  OBSTACLE_MIN_DISTANCE: 300, // Minimum distance between obstacles
  OBSTACLE_MAX_DISTANCE: 500, // Maximum distance between obstacles
  OBSTACLE_SPAWN_X: 900, // X position where obstacles spawn (off-screen right)
  OBSTACLE_WIDTH: 30,
  OBSTACLE_MIN_HEIGHT: 40,
  OBSTACLE_MAX_HEIGHT: 100,
  OBSTACLE_COLOR: 0xff4444,
  OBSTACLE_GAP_WIDTH: 150, // Width of gap obstacles

  // Parallax
  PARALLAX_LAYERS: 4,
  PARALLAX_SPEEDS: [0.2, 0.4, 0.6, 0.8], // Multipliers for scroll speed

  // Particles
  PARTICLE_POOL_SIZE: 30,

  // Color Themes (cycle through as distance increases)
  COLOR_THEMES: [
    // Day
    {
      sky: 0x87ceeb,
      far: 0x9370db,
      mid: 0x8b7355,
      near: 0x228b22,
      ground: 0x2d4a3e,
    },
    // Sunset
    {
      sky: 0xff6b35,
      far: 0xff8c42,
      mid: 0xc84630,
      near: 0x7d5a50,
      ground: 0x3d2817,
    },
    // Night
    {
      sky: 0x1a1a2e,
      far: 0x2d3561,
      mid: 0x1f2544,
      near: 0x0f3460,
      ground: 0x16213e,
    },
    // Dawn
    {
      sky: 0xffa07a,
      far: 0xff7f50,
      mid: 0x9370db,
      near: 0x20b2aa,
      ground: 0x2f4f4f,
    },
  ],
  THEME_CHANGE_DISTANCE: 2500, // Distance before theme changes (transition starts 200m before)
  MILESTONE_DISTANCE: 1000, // Distance between celebrations

  // Default colors
  BACKGROUND_COLOR: 0x1a1a2e,
  SKY_COLOR: 0x4a5d7c,
};
