// UIManager system
class UIManager {
  constructor(app) {
    this.app = app;
    this.container = new PIXI.Container();
    this.app.stage.addChild(this.container);

    this.startText = null;
    this.scoreText = null;
    this.highScoreText = null;
    this.comboText = null;
    this.gameOverText = null;
    this.restartText = null;
    
    this.comboTextTimer = 0;
    this.jumpCombo = 0;
    
    // Create UI elements
    this.createUI();
    
    // Load high score
    this.highScore = parseInt(localStorage.getItem('irun_highscore')) || 0;
    this.updateHighScore(this.highScore);
  }

  createUI() {
    const { Text } = PIXI;
    const width = this.app.screen.width;
    const height = this.app.screen.height;

    // Start text
    this.startText = new Text({
      text: 'Tap/Click/Space to Jump!',
      style: {
        fontFamily: 'Arial',
        fontSize: 28,
        fontWeight: 'bold',
        fill: 0xffffff,
        align: 'center',
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowBlur: 4,
        dropShadowAngle: Math.PI / 6,
        dropShadowDistance: 6,
      }
    });
    this.startText.anchor.set(0.5);
    this.startText.x = width / 2;
    this.startText.y = height / 3;
    this.container.addChild(this.startText);

    // Score text
    this.scoreText = new Text({
      text: '0m',
      style: {
        fontFamily: 'Arial',
        fontSize: 24,
        fontWeight: 'bold',
        fill: 0xffffff,
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowBlur: 2,
        dropShadowDistance: 2,
      }
    });
    this.scoreText.x = 20;
    this.scoreText.y = 20;
    this.scoreText.visible = false;
    this.container.addChild(this.scoreText);

    // High Score text
    this.highScoreText = new Text({
      text: 'Best: 0m',
      style: {
        fontFamily: 'Arial',
        fontSize: 18,
        fill: 0xffd700, // Gold
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowBlur: 2,
        dropShadowDistance: 2,
      }
    });
    this.highScoreText.anchor.set(1, 0); // Top-right anchor
    this.highScoreText.x = width - 20;
    this.highScoreText.y = 20;
    this.container.addChild(this.highScoreText);

    // Combo text
    this.comboText = new Text({
      text: 'COMBO x3!',
      style: {
        fontFamily: 'Arial',
        fontSize: 40,
        fontWeight: 'bold',
        fill: 0xffff00,
        stroke: { color: 0x000000, width: 4 },
        align: 'center',
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowBlur: 4,
        dropShadowDistance: 4,
      }
    });
    this.comboText.anchor.set(0.5);
    this.comboText.x = width / 2;
    this.comboText.y = 150;
    this.comboText.visible = false;
    this.container.addChild(this.comboText);

    // Game over text
    this.gameOverText = new Text({
      text: 'GAME OVER',
      style: {
        fontFamily: 'Arial',
        fontSize: 52,
        fontWeight: 'bold',
        fill: 0xff4444,
        align: 'center',
        stroke: { color: 0x000000, width: 6 },
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowBlur: 10,
        dropShadowDistance: 6,
      }
    });
    this.gameOverText.anchor.set(0.5);
    this.gameOverText.x = width / 2;
    this.gameOverText.y = height / 2 - 50;
    this.gameOverText.visible = false;
    this.container.addChild(this.gameOverText);

    // Restart text
    this.restartText = new Text({
      text: 'Tap to Restart',
      style: {
        fontFamily: 'Arial',
        fontSize: 24,
        fill: 0xffffff,
        align: 'center',
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowBlur: 4,
        dropShadowDistance: 2,
      }
    });
    this.restartText.anchor.set(0.5);
    this.restartText.x = width / 2;
    this.restartText.y = height / 2 + 40;
    this.restartText.visible = false;
    this.container.addChild(this.restartText);
  }

  showStart() {
    this.startText.visible = true;
    this.scoreText.visible = false;
    this.comboText.visible = false;
    this.gameOverText.visible = false;
    this.restartText.visible = false;
    
    // Ensure high score is visible
    this.highScoreText.visible = true;
  }

  startGame() {
    this.startText.visible = false;
    this.scoreText.visible = true;
    this.scoreText.text = '0m';
  }

  updateScore(distance) {
    this.scoreText.text = distance + 'm';
    
    // Update high score display in real-time if beaten
    if (distance > this.highScore) {
      this.highScoreText.text = 'Best: ' + distance + 'm';
      this.highScoreText.style.fill = 0x00ff88; // Green when beating
    }
  }
  
  updateHighScore(score) {
    this.highScore = score;
    this.highScoreText.text = 'Best: ' + score + 'm';
    this.highScoreText.style.fill = 0xffd700; // Reset to gold
  }
  
  saveHighScore(score) {
    if (score > this.highScore) {
      this.highScore = score;
      localStorage.setItem('irun_highscore', this.highScore);
      this.updateHighScore(this.highScore);
      return true; // New record!
    }
    return false;
  }

  showGameOver(score) {
    this.gameOverText.visible = true;
    this.restartText.visible = true;
    this.scoreText.visible = false;
    this.comboText.visible = false;
    
    const isNewRecord = this.saveHighScore(score);
    if (isNewRecord) {
      this.restartText.text = "New High Score! Tap to Restart";
      this.restartText.style.fill = 0xffff00;
    } else {
      this.restartText.text = "Tap to Restart";
      this.restartText.style.fill = 0xffffff;
    }
  }

  showCombo(combo) {
    this.jumpCombo = combo;
    this.comboTextTimer = 60; // 1 second (at 60fps)
    this.comboText.text = `COMBO x${combo}!`;
    this.comboText.visible = true;
  }

  update(delta) {
    // Pulse start text
    if (this.startText.visible) {
      this.startText.alpha = 0.5 + Math.sin(Date.now() / 500) * 0.5;
    }
    
    // Pulse restart text
    if (this.restartText.visible) {
      this.restartText.alpha = 0.5 + Math.sin(Date.now() / 500) * 0.5;
    }

    // Update combo text
    if (this.comboTextTimer > 0) {
      this.comboTextTimer -= delta;
      
      // Animate combo text
      this.comboText.alpha = Math.min(1, this.comboTextTimer / 20);
      const scale = 1.0 + Math.sin(Date.now() / 50) * 0.1;
      this.comboText.scale.set(scale);
      
      if (this.comboTextTimer <= 0) {
        this.comboText.visible = false;
      }
    }
  }

  resize(width, height) {
    if (this.startText) {
      this.startText.x = width / 2;
      this.startText.y = height / 3;
    }
    if (this.highScoreText) {
      this.highScoreText.x = width - 20;
    }
    if (this.comboText) {
      this.comboText.x = width / 2;
    }
    if (this.gameOverText) {
      this.gameOverText.x = width / 2;
      this.gameOverText.y = height / 2 - 50;
    }
    if (this.restartText) {
      this.restartText.x = width / 2;
      this.restartText.y = height / 2 + 40;
    }
  }
}
