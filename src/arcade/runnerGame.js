// NEON GRAVITY RUNNER ARCADE GAME ENGINE
import { soundEngine } from '../audio/soundEngine.js';

export class RunnerGame {
  constructor(canvasId, uiCallbacks) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.ui = uiCallbacks;

    this.isRunning = false;
    this.isPaused = false;
    this.score = 0;
    this.orbsCollected = 0;
    this.highScore = parseInt(localStorage.getItem('hyperpulse_highscore') || '0', 10);
    this.speedMultiplier = 1.0;
    this.difficulty = 'normal';

    // World Floor & Ceiling bounds
    this.floorY = 460;
    this.ceilingY = 80;

    // Player Object
    this.player = {
      x: 120,
      y: this.floorY - 40,
      width: 32,
      height: 40,
      vy: 0,
      gravity: 1.2,
      isGrounded: true,
      invertedGravity: false,
      color: '#00f3ff',
      trail: [],
      shieldActive: false,
      slowmoActive: false,
      magnetActive: false,
      shieldTimer: 0,
      slowmoTimer: 0,
      magnetTimer: 0
    };

    this.obstacles = [];
    this.orbs = [];
    this.powerups = [];
    this.particles = [];
    this.bgOffset = 0;
    this.spawnTimer = 0;

    this.bindControls();
  }

  bindControls() {
    const handleAction = () => {
      if (!this.isRunning || this.isPaused) return;
      this.flipGravity();
    };

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleAction();
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        if (this.isRunning && !this.isPaused) this.player.vy += this.player.invertedGravity ? -6 : 6;
      } else if (e.code === 'KeyP') {
        this.togglePause();
      }
    });

    this.canvas.addEventListener('click', handleAction);
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      handleAction();
    });
  }

  setDifficulty(level) {
    this.difficulty = level;
    if (level === 'easy') this.speedMultiplier = 0.8;
    if (level === 'normal') this.speedMultiplier = 1.2;
    if (level === 'hard') this.speedMultiplier = 1.7;
  }

  start() {
    this.isRunning = true;
    this.isPaused = false;
    this.score = 0;
    this.orbsCollected = 0;
    this.obstacles = [];
    this.orbs = [];
    this.powerups = [];
    this.particles = [];

    this.player.y = this.floorY - 40;
    this.player.vy = 0;
    this.player.invertedGravity = false;
    this.player.shieldActive = false;
    this.player.slowmoActive = false;
    this.player.magnetActive = false;

    this.ui.updateScore(0, this.highScore, this.speedMultiplier.toFixed(1) + 'x');
    this.loop();
  }

  togglePause() {
    this.isPaused = !this.isPaused;
  }

  flipGravity() {
    this.player.invertedGravity = !this.player.invertedGravity;
    this.player.gravity = -this.player.gravity;
    this.player.vy = this.player.invertedGravity ? -8 : 8;
    soundEngine.playJumpSound();
    this.createParticles(this.player.x + 16, this.player.y + 20, '#00f3ff', 12);
  }

  spawnEntities() {
    this.spawnTimer++;
    const spawnRate = Math.max(40, 100 - Math.floor(this.score / 200));

    if (this.spawnTimer % spawnRate === 0) {
      const isTop = Math.random() > 0.5;
      const type = Math.random() > 0.6 ? 'laser' : 'drone';

      this.obstacles.push({
        x: this.canvas.width + 40,
        y: isTop ? this.ceilingY : this.floorY - 40,
        width: type === 'laser' ? 24 : 36,
        height: 40,
        type: type,
        color: '#ff007f'
      });
    }

    if (this.spawnTimer % 60 === 0) {
      this.orbs.push({
        x: this.canvas.width + 40,
        y: this.ceilingY + 40 + Math.random() * (this.floorY - this.ceilingY - 80),
        radius: 10,
        color: '#ffe600'
      });
    }

    if (this.spawnTimer % 450 === 0) {
      const types = ['shield', 'slowmo', 'magnet'];
      const chosen = types[Math.floor(Math.random() * types.length)];
      this.powerups.push({
        x: this.canvas.width + 40,
        y: this.ceilingY + 60 + Math.random() * (this.floorY - this.ceilingY - 120),
        type: chosen,
        size: 24
      });
    }
  }

  update() {
    if (!this.isRunning || this.isPaused) return;

    const gameSpeed = (5 + this.score / 500) * (this.player.slowmoActive ? 0.5 : 1.0) * this.speedMultiplier;
    this.score += 1;
    this.bgOffset += gameSpeed * 0.5;

    // Apply Player Physics
    this.player.vy += this.player.gravity;
    this.player.y += this.player.vy;

    // Floor and Ceiling Collision
    if (!this.player.invertedGravity && this.player.y >= this.floorY - this.player.height) {
      this.player.y = this.floorY - this.player.height;
      this.player.vy = 0;
      this.player.isGrounded = true;
    } else if (this.player.invertedGravity && this.player.y <= this.ceilingY) {
      this.player.y = this.ceilingY;
      this.player.vy = 0;
      this.player.isGrounded = true;
    } else {
      this.player.isGrounded = false;
    }

    // Player Trail
    this.player.trail.push({ x: this.player.x, y: this.player.y });
    if (this.player.trail.length > 8) this.player.trail.shift();

    // Powerup Timers
    if (this.player.shieldActive && --this.player.shieldTimer <= 0) this.player.shieldActive = false;
    if (this.player.slowmoActive && --this.player.slowmoTimer <= 0) this.player.slowmoActive = false;
    if (this.player.magnetActive && --this.player.magnetTimer <= 0) this.player.magnetActive = false;

    this.ui.updatePowerups({
      shield: this.player.shieldActive,
      slowmo: this.player.slowmoActive,
      magnet: this.player.magnetActive
    });

    this.spawnEntities();

    // Update Obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.x -= gameSpeed;

      // Collision Check
      if (
        this.player.x < obs.x + obs.width &&
        this.player.x + this.player.width > obs.x &&
        this.player.y < obs.y + obs.height &&
        this.player.y + this.player.height > obs.y
      ) {
        if (this.player.shieldActive) {
          this.player.shieldActive = false;
          this.obstacles.splice(i, 1);
          soundEngine.playOrbSound();
          this.createParticles(obs.x, obs.y, '#00f3ff', 20);
        } else {
          this.gameOver();
          return;
        }
      }

      if (obs.x < -50) this.obstacles.splice(i, 1);
    }

    // Update Energy Orbs
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      orb.x -= gameSpeed;

      if (this.player.magnetActive) {
        const dx = (this.player.x + 16) - orb.x;
        const dy = (this.player.y + 20) - orb.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 200) {
          orb.x += dx * 0.1;
          orb.y += dy * 0.1;
        }
      }

      const dx = (this.player.x + 16) - orb.x;
      const dy = (this.player.y + 20) - orb.y;
      if (Math.hypot(dx, dy) < 25) {
        this.orbsCollected++;
        this.score += 50;
        soundEngine.playOrbSound();
        this.createParticles(orb.x, orb.y, '#ffe600', 10);
        this.orbs.splice(i, 1);
      } else if (orb.x < -20) {
        this.orbs.splice(i, 1);
      }
    }

    // Update Powerups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.x -= gameSpeed;

      const dx = (this.player.x + 16) - p.x;
      const dy = (this.player.y + 20) - p.y;
      if (Math.hypot(dx, dy) < 30) {
        soundEngine.playPowerupSound();
        if (p.type === 'shield') { this.player.shieldActive = true; this.player.shieldTimer = 300; }
        if (p.type === 'slowmo') { this.player.slowmoActive = true; this.player.slowmoTimer = 300; }
        if (p.type === 'magnet') { this.player.magnetActive = true; this.player.magnetTimer = 400; }
        this.createParticles(p.x, p.y, '#9d4edd', 16);
        this.powerups.splice(i, 1);
      } else if (p.x < -20) {
        this.powerups.splice(i, 1);
      }
    }

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.alpha -= 0.03;
      if (pt.alpha <= 0) this.particles.splice(i, 1);
    }

    this.ui.updateScore(this.score, this.highScore, this.speedMultiplier.toFixed(1) + 'x');
  }

  createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        color: color,
        radius: Math.random() * 4 + 2,
        alpha: 1.0
      });
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Background Grid & Parallax Skyline
    this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.15)';
    this.ctx.lineWidth = 1;

    // Floor Line
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.floorY);
    this.ctx.lineTo(this.canvas.width, this.floorY);
    this.ctx.strokeStyle = '#00f3ff';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#00f3ff';
    this.ctx.stroke();

    // Ceiling Line
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.ceilingY);
    this.ctx.lineTo(this.canvas.width, this.ceilingY);
    this.ctx.strokeStyle = '#ff007f';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#ff007f';
    this.ctx.stroke();
    this.ctx.shadowBlur = 0;

    // Draw Grid Vertical Lines
    const step = 40;
    for (let x = - (this.bgOffset % step); x < this.canvas.width; x += step) {
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      this.ctx.beginPath();
      this.ctx.moveTo(x, this.ceilingY);
      this.ctx.lineTo(x, this.floorY);
      this.ctx.stroke();
    }

    // Draw Player Trail
    this.player.trail.forEach((t, index) => {
      this.ctx.fillStyle = `rgba(0, 243, 255, ${0.1 * index})`;
      this.ctx.fillRect(t.x, t.y, this.player.width, this.player.height);
    });

    // Draw Player Body
    this.ctx.fillStyle = this.player.shieldActive ? '#9d4edd' : '#00f3ff';
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = this.player.shieldActive ? '#9d4edd' : '#00f3ff';
    this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
    this.ctx.shadowBlur = 0;

    // Draw Obstacles
    this.obstacles.forEach(obs => {
      this.ctx.fillStyle = obs.color;
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = obs.color;
      this.ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      this.ctx.shadowBlur = 0;
    });

    // Draw Energy Orbs
    this.orbs.forEach(orb => {
      this.ctx.beginPath();
      this.ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = orb.color;
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = orb.color;
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    });

    // Draw Powerups
    this.powerups.forEach(p => {
      this.ctx.fillStyle = p.type === 'shield' ? '#9d4edd' : p.type === 'slowmo' ? '#00f3ff' : '#ffe600';
      this.ctx.shadowBlur = 14;
      this.ctx.shadowColor = this.ctx.fillStyle;
      this.ctx.fillRect(p.x, p.y, p.size, p.size);
      this.ctx.shadowBlur = 0;
    });

    // Draw Particles
    this.particles.forEach(pt => {
      this.ctx.save();
      this.ctx.globalAlpha = pt.alpha;
      this.ctx.fillStyle = pt.color;
      this.ctx.beginPath();
      this.ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });
  }

  gameOver() {
    this.isRunning = false;
    soundEngine.playCrashSound();

    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('hyperpulse_highscore', this.highScore.toString());
    }

    this.ui.onGameOver(this.score, this.highScore, this.orbsCollected);
  }

  loop() {
    if (this.isRunning) {
      this.update();
      this.draw();
      requestAnimationFrame(() => this.loop());
    }
  }
}
