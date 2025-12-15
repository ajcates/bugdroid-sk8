# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an infinite runner game for mobile devices built with PixiJS. The game features:
- Jump and double jump mechanics
- Procedurally drawn graphics (no image assets)
- Parallax scrolling background that changes over time
- Mobile-optimized touch controls

## Project Status

**Phase 1 Complete:** Project foundation with PixiJS setup
**Phase 2 Complete:** Core game mechanics (player, physics, jumps)
**Phase 3 Complete:** Scrolling system, obstacles, collision, game over/restart
**Phase 4 Complete:** Visual polish (parallax backgrounds, particles, animations, color themes)

Initial requirements documented in `notes/prompt.md`, development roadmap in `notes/roadmap.md`.

## Development Environment

This project is being developed in a Termux environment on Android.

**Technology Stack:**
- PixiJS 8.x (loaded from CDN)
- Live-server for development
- No build tool/bundler - plain JavaScript

**Development Commands:**
- `npm run dev` - Start development server (watches src/ and index.html)
- `npm start` - Alternative command to start server

**Setup Notes:**
- PixiJS is loaded from jsdelivr CDN in index.html
- Available globally as `PIXI` object
- No ES6 modules in src files - use global PIXI namespace
- Live-server configured to only watch src/ and index.html (ignores node_modules)

## Code Architecture

**Directory Structure:**
```
/src
  config.js - Game constants and configuration
  main.js - Main game loop and initialization
  /game
    /entities
      Player.js - Player character with enhanced animations
      Ground.js - Ground platform with theme colors
      Obstacle.js - Obstacle entity (ground, air, gap types)
    /systems
      Physics.js - Gravity, collision detection
      Input.js - Touch/keyboard input handling
      ScrollCamera.js - Horizontal scrolling system
      ObstacleManager.js - Obstacle spawning with object pooling
    /rendering
      ParallaxBackground.js - Multi-layer parallax scrolling
      ParticleSystem.js - Particle effects (jump, landing, trails)
```

**Key Patterns:**
- **Object Pooling**: Obstacles are pooled for performance
- **World Container**: ScrollCamera manages a world container that moves left while player stays at fixed X position
- **Entity-Component**: Entities (Player, Ground, Obstacle) contain PIXI containers and graphics
- **Systems**: Separate systems for Physics, Input, ScrollCamera, ObstacleManager

**Game State Flow:**
1. Start screen → Tap to begin
2. Playing → Score tracks distance, obstacles spawn procedurally
3. Collision → Game Over screen
4. Tap to restart → Reset all systems

## Key Design Decisions

When implementing this project:

1. **PixiJS Graphics**: All visual elements should be created using PixiJS Graphics API (drawing primitives) rather than loading external image assets.

2. **Mobile-First**: The game is designed for mobile devices, so:
   - Use touch event handlers for input
   - Optimize for mobile performance (minimize draw calls, use object pooling)
   - Design for portrait or landscape orientation as appropriate

3. **Parallax Background**: Implement multiple scrolling layers at different speeds that evolve/change over time to create visual variety.

4. **Game Mechanics**:
   - Single tap for first jump
   - Double tap (or tap while airborne) for double jump
   - Infinite scrolling with procedurally generated obstacles
