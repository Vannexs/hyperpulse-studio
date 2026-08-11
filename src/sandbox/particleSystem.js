// COSMIC GRAVITY PARTICLE SANDBOX ENGINE

export class ParticleSandbox {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');

    this.particles = [];
    this.particleCount = 1200;
    this.gravityForce = 0.5;
    this.preset = 'cyber';

    this.mouse = { x: this.canvas.width / 2, y: this.canvas.height / 2, isDown: false };

    this.bindEvents();
    this.initParticles();
    this.loop();
  }

  bindEvents() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
      this.mouse.y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
    });

    this.canvas.addEventListener('mousedown', () => {
      this.mouse.isDown = true;
      this.burst(this.mouse.x, this.mouse.y);
    });

    this.canvas.addEventListener('mouseup', () => {
      this.mouse.isDown = false;
    });

    document.getElementById('particlePresetSelect')?.addEventListener('change', (e) => {
      this.preset = e.target.value;
      this.initParticles();
    });

    document.getElementById('particleCountSlider')?.addEventListener('input', (e) => {
      this.particleCount = parseInt(e.target.value, 10);
      this.initParticles();
    });

    document.getElementById('gravitySlider')?.addEventListener('input', (e) => {
      this.gravityForce = parseFloat(e.target.value);
    });

    document.getElementById('resetParticlesBtn')?.addEventListener('click', () => {
      this.initParticles();
    });

    document.getElementById('burstParticlesBtn')?.addEventListener('click', () => {
      this.burst(this.canvas.width / 2, this.canvas.height / 2);
    });
  }

  initParticles() {
    this.particles = [];
    const colors = {
      cyber: ['#00f3ff', '#00aaff', '#ffffff'],
      supernova: ['#ff007f', '#ffe600', '#ff5500'],
      vortex: ['#9d4edd', '#00f3ff', '#3a0ca3'],
      matrix: ['#00ff66', '#00cc44', '#003311']
    };

    const palette = colors[this.preset] || colors.cyber;

    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        radius: Math.random() * 2.5 + 1,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  burst(x, y) {
    for (let i = 0; i < 150; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 4;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 3 + 1,
        color: '#ffffff'
      });
    }
    if (this.particles.length > this.particleCount + 300) {
      this.particles.splice(0, 150);
    }
  }

  update() {
    this.particles.forEach(p => {
      if (this.preset === 'matrix') {
        p.y += p.vy + 3;
        if (p.y > this.canvas.height) {
          p.y = 0;
          p.x = Math.random() * this.canvas.width;
        }
        return;
      }

      // Attractor logic towards mouse
      const dx = this.mouse.x - p.x;
      const dy = this.mouse.y - p.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 1) {
        const force = (100 / (dist + 50)) * this.gravityForce;
        p.vx += (dx / dist) * force * (this.mouse.isDown ? -2 : 1);
        p.vy += (dy / dist) * force * (this.mouse.isDown ? -2 : 1);
      }

      p.vx *= 0.96;
      p.vy *= 0.96;
      p.x += p.vx;
      p.y += p.vy;

      // Screen Bounce
      if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;
    });
  }

  draw() {
    this.ctx.fillStyle = this.preset === 'matrix' ? 'rgba(5, 5, 10, 0.2)' : 'rgba(5, 5, 10, 0.25)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles.forEach(p => {
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.fill();
    });
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.loop());
  }
}
