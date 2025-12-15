# Infinite Runner Game - Development Roadmap

## Phase 1: Project Foundation

### 1.1 Project Setup
- [ ] Initialize npm/package.json with PixiJS dependency
- [ ] Set up basic HTML structure (index.html)
- [ ] Configure build tool (Vite or Parcel for simple setup)
- [ ] Create directory structure:
  ```
  /src
    /game
      /entities (player, obstacles)
      /systems (physics, collision, input)
      /rendering (graphics, parallax)
    /utils
    main.js
  ```
- [ ] Set up development server for live reload

### 1.2 PixiJS Bootstrap
- [ ] Initialize PixiJS Application with appropriate canvas size
- [ ] Detect and handle device orientation (portrait/landscape)
- [ ] Set up game loop (requestAnimationFrame or PixiJS ticker)
- [ ] Implement responsive canvas resizing
- [ ] Test on mobile device or use Chrome DevTools mobile emulation

## Phase 2: Core Game Mechanics

### 2.1 Player Character
- [ ] Create Player class/module
- [ ] Draw player using PixiJS Graphics (simple shape to start)
- [ ] Implement position and velocity properties
- [ ] Add basic animation state (idle, jumping, running)
- [ ] Draw player with code (consider simple geometric character)

### 2.2 Physics System
- [ ] Implement gravity constant
- [ ] Apply gravity to player velocity each frame
- [ ] Update player position based on velocity
- [ ] Add ground collision detection
- [ ] Implement terminal velocity (max fall speed)

### 2.3 Jump Mechanics
- [ ] Detect touch/tap input on mobile
- [ ] Implement single jump:
  - Apply upward velocity on tap
  - Only allow jump when grounded
- [ ] Implement double jump:
  - Track jump count (max 2)
  - Reset jump count when landing
  - Allow second jump while airborne
  - Apply slightly reduced velocity for double jump
- [ ] Add jump feel adjustments (variable jump height based on tap duration)

### 2.4 Ground/Platform System
- [ ] Create ground Graphics object
- [ ] Draw ground at bottom of screen
- [ ] Position ground relative to camera/scroll
- [ ] Consider adding platform variations for later

## Phase 3: Scrolling & Obstacles

### 3.1 Camera/Scrolling System
- [ ] Implement horizontal scrolling (move world, not player)
- [ ] Set constant scroll speed
- [ ] Create Container for all scrolling elements
- [ ] Keep player at fixed x position (left third of screen)
- [ ] Increase scroll speed over time for difficulty

### 3.2 Obstacle Generation
- [ ] Create Obstacle class with Graphics drawing
- [ ] Implement obstacle types:
  - Ground obstacles (player must jump over)
  - Air obstacles (player must avoid/duck - optional)
  - Gap obstacles (player must jump across)
- [ ] Create obstacle pool (object pooling for performance)
- [ ] Implement procedural spawn system:
  - Spawn obstacles at intervals
  - Randomize obstacle types
  - Ensure obstacles are always passable
  - Maintain minimum/maximum spacing
- [ ] Recycle off-screen obstacles

### 3.3 Collision Detection
- [ ] Implement bounding box collision for player
- [ ] Check collisions with obstacles each frame
- [ ] Trigger game over on collision
- [ ] Add visual feedback on collision (flash, particles)

## Phase 4: Visual Polish

### 4.1 Parallax Background
- [ ] Create multiple background layers (3-5 layers)
- [ ] Draw each layer with Graphics API:
  - Far background (slowest, simple shapes like mountains)
  - Mid background (medium speed, trees/buildings)
  - Near background (faster, ground details)
- [ ] Implement layer scrolling at different speeds
- [ ] Loop/tile backgrounds seamlessly
- [ ] Use object pooling for background elements

### 4.2 Dynamic Background Evolution
- [ ] Design color scheme transitions:
  - Day → Sunset → Night → Dawn cycle
  - Or level-based themes
- [ ] Implement gradual color interpolation
- [ ] Change background element density/types over time
- [ ] Sync changes with distance traveled or score

### 4.3 Graphics Enhancement
- [ ] Refine player character design (geometric shapes, colors)
- [ ] Add player animation frames:
  - Running animation (leg movement)
  - Jump/fall poses
  - Landing squash effect
- [ ] Enhance obstacle visuals with varied shapes/colors
- [ ] Add ground texture/pattern using Graphics
- [ ] Implement particle effects:
  - Jump dust
  - Landing impact
  - Trail effects

## Phase 5: Game States & UI

### 5.1 Game State Management
- [ ] Implement state machine:
  - MENU (start screen)
  - PLAYING (active gameplay)
  - GAME_OVER (death screen)
  - PAUSED (optional)
- [ ] Handle state transitions
- [ ] Pause/resume game logic in each state

### 5.2 UI Implementation
- [ ] Main Menu:
  - Title using Graphics/Text
  - "Tap to Start" prompt
  - High score display
- [ ] HUD during gameplay:
  - Current score (distance traveled)
  - High score indicator
- [ ] Game Over screen:
  - Final score
  - High score
  - "Tap to Restart" prompt
- [ ] Draw all UI elements with code (Graphics/Text)

### 5.3 Score System
- [ ] Track distance traveled
- [ ] Calculate score based on distance and time survived
- [ ] Implement high score persistence (localStorage)
- [ ] Display score updates smoothly

## Phase 6: Mobile Optimization

### 6.1 Input Handling
- [ ] Implement touch event listeners (touchstart, touchend)
- [ ] Handle multi-touch for double jump
- [ ] Add tap zones if needed (jump vs special action)
- [ ] Prevent default touch behaviors (scroll, zoom)
- [ ] Test input responsiveness on actual device

### 6.2 Performance Optimization
- [ ] Profile frame rate on mobile
- [ ] Implement object pooling for all game entities
- [ ] Minimize Graphics redrawing:
  - Cache as Bitmap where possible
  - Only redraw when necessary
- [ ] Reduce draw calls (batch rendering)
- [ ] Optimize collision detection (spatial partitioning if needed)
- [ ] Test on various mobile devices/browsers

### 6.3 Mobile UX
- [ ] Add loading screen
- [ ] Handle orientation changes gracefully
- [ ] Optimize canvas resolution (balance quality vs performance)
- [ ] Add fullscreen mode support
- [ ] Test touch responsiveness and adjust

## Phase 7: Polish & Features

### 7.1 Audio (Optional)
- [ ] Add background music (looping)
- [ ] Jump sound effect
- [ ] Landing sound effect
- [ ] Collision/death sound
- [ ] Mute/unmute toggle

### 7.2 Juice & Feel
- [ ] Screen shake on landing/collision
- [ ] Smooth camera follow (easing)
- [ ] Squash and stretch animations
- [ ] Particle effects for all actions
- [ ] Color flashes for feedback
- [ ] Slow-motion on death (optional)

### 7.3 Additional Features
- [ ] Power-ups (invincibility, speed boost, magnet)
- [ ] Multiple character skins (different shapes/colors)
- [ ] Achievements/milestones
- [ ] Difficulty progression (speed increases)
- [ ] Special obstacles or events at milestones

## Phase 8: Testing & Deployment

### 8.1 Testing
- [ ] Test on multiple mobile devices
- [ ] Test different screen sizes/aspect ratios
- [ ] Test touch input edge cases
- [ ] Performance testing (maintain 60fps)
- [ ] Battery usage testing on mobile
- [ ] Cross-browser testing (Chrome, Safari, Firefox mobile)

### 8.2 Deployment
- [ ] Build production version
- [ ] Minify and optimize assets
- [ ] Configure PWA manifest for "Add to Home Screen"
- [ ] Set up service worker for offline play (optional)
- [ ] Deploy to hosting (GitHub Pages, Netlify, Vercel)
- [ ] Test deployed version on mobile

### 8.3 Post-Launch
- [ ] Monitor performance and crash reports
- [ ] Gather user feedback
- [ ] Iterate on difficulty balancing
- [ ] Add requested features
- [ ] Fix reported bugs

## Technical Considerations

### Code Architecture
- **Entity-Component pattern**: Separate game objects from their behaviors
- **Update/Render separation**: Clear distinction between game logic and rendering
- **Event system**: Decouple game events (collision, score, etc.)
- **Configuration file**: Store game constants (gravity, speed, etc.) separately

### Performance Targets
- 60 FPS on mid-range mobile devices
- < 3 second initial load time
- < 50MB memory usage
- Smooth gameplay for 10+ minutes

### Mobile Considerations
- Touch delay should be < 100ms
- Support both portrait and landscape
- Handle interruptions (calls, notifications)
- Work offline (no network required)

## Development Tips

1. **Start simple**: Get core mechanics working before adding polish
2. **Test early on mobile**: Don't wait until the end to test on actual devices
3. **Iterate on feel**: Jump mechanics need tweaking - test extensively
4. **Performance first**: Mobile devices have limited resources
5. **Use git**: Commit frequently with clear messages
6. **Tweak constants**: Use a config object for easy tuning (jump force, gravity, speeds)
7. **Debug mode**: Add visual debugging (hitboxes, FPS counter, touch indicators)
8. **Responsive design**: Handle different screen sizes from the start

## Milestones

**M1 - Playable Prototype** (Phases 1-2)
- Player can jump around on screen with physics

**M2 - Core Gameplay Loop** (Phase 3)
- Scrolling, obstacles, collision, game over and restart

**M3 - Visual Complete** (Phase 4)
- Parallax backgrounds, animations, color evolution

**M4 - Full Game** (Phases 5-6)
- UI, menus, mobile-optimized, performant

**M5 - Polished** (Phase 7-8)
- Audio, juice, tested, deployed
