# irun - Infinite Runner

## Project Overview

**irun** is an infinite runner game designed for mobile devices, built using [PixiJS](https://pixijs.com/). The game features procedurally generated graphics (no image assets), parallax scrolling, and mobile-optimized touch controls.

### Key Features
*   **Mechanics:** Jump, double jump, infinite scrolling, procedural obstacle generation.
*   **Visuals:** Parallax background, particle systems, dynamic color themes, procedural graphics.
*   **Platform:** Optimized for mobile (touch controls) but runs in any modern browser.

### Tech Stack
*   **Engine:** PixiJS v8.x (loaded via CDN in `index.html`).
*   **Language:** Plain JavaScript (ES6+ features, but no bundler/transpiler).
*   **Dev Server:** `live-server`.
*   **Environment:** Developed in Termux (Android).

## Getting Started

### Prerequisites
*   Node.js and npm installed.

### Installation
1.  Install dependencies:
    ```bash
    npm install
    ```

### Running the Game
Start the development server:
```bash
npm start
# OR
npm run dev
```
This command starts `live-server` on port 8080, watching `src/` and `index.html` for changes.

## Project Structure

```
/
├── src/
│   ├── config.js           # Game constants and configuration
│   ├── main.js             # Entry point, game loop, and initialization
│   ├── game/
│   │   ├── entities/       # Game objects (Player, Ground, Obstacle)
│   │   ├── rendering/      # Visual effects (Background, Particles, Flash)
│   │   └── systems/        # Logic systems (Physics, Input, Camera, Spawning)
│   └── utils/              # Utility functions
├── notes/                  # Development notes and roadmap
├── index.html              # HTML entry point (loads PixiJS from CDN)
├── package.json            # Project metadata and scripts
└── CLAUDE.md               # Context for AI assistants
```

## Development Guidelines

### Architecture
*   **No Bundler:** The project uses native ES modules or global namespaces where appropriate, but currently relies on `live-server` serving files directly. **Crucially, `main.js` and other source files currently use the global `PIXI` object loaded from the CDN.**
*   **Entity-Component-System (ish):**
    *   **Entities:** Classes like `Player` and `Obstacle` manage their own PixiJS containers and graphics.
    *   **Systems:** Separate classes (`Physics`, `Input`, `ObstacleManager`) handle logic and state updates.
*   **Object Pooling:** Used for obstacles to maintain performance on mobile devices.

### Coding Conventions
*   **Graphics:** All visuals are drawn procedurally using the PixiJS `Graphics` API. **Do not introduce external image assets.**
*   **Global Namespace:** Since there is no build step, PixiJS is accessed via the global `PIXI` constant.
*   **Mobile First:** Prioritize touch events and performance optimization (minimize draw calls, use pooling).

### Key Files
*   `src/main.js`: Handles the main game loop (`app.ticker.add`), initialization, and wiring together systems.
*   `src/config.js`: Central location for tuning game balance (speed, gravity, jump force).
*   `src/game/systems/ObstacleManager.js`: Handles logic for spawning and recycling obstacles.

## Build & Deploy
Currently, the project is designed to be served directly. There is no build/bundle command configured.
