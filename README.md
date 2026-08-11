# ⚡ HyperPulse Studio

> A high-visual-impact, interactive Cyberpunk Web Playground featuring a 2D Neon Gravity Runner arcade game, real-time Web Audio Synthesizer & Step Sequencer, Retro Pixel Art Studio, and Cosmic Gravity Particle Sandbox.

![HyperPulse Studio](https://img.shields.com/badge/Status-Active-00f3ff?style=for-the-badge)
![License](https://img.shields.com/badge/License-MIT-ff007f?style=for-the-badge)
![Tech](https://img.shields.com/badge/Stack-Vite%20%7C%20Web%20Audio%20%7C%20Canvas-9d4edd?style=for-the-badge)

---

## ✨ Features

### 🎮 1. Neon Gravity Runner Arcade
- **Gravity Inversion Physics**: Flip gravity on the fly using `SPACE` or screen click to dodge bottom and top obstacles.
- **Power-Up System**: Collect **Shield** (purple), **Slow-Mo** (cyan), and **Magnet** (gold) to boost your survival.
- **Particle Trails & Dynamic Lighting**: Real-time particle collisions and parallax scrolling city skyline.
- **High-Score Leaderboard**: Persistent local storage high score tracking and custom difficulty modifiers.

### 🎹 2. Cyberwave Step Sequencer & Sound Synth
- **Zero-Dependency Web Audio Synthesis**: All sound effects, drum hits, and synth melodies are dynamically generated via native Web Audio oscillators and noise buffers.
- **16-Step Beat Grid**: Toggle Kick, Snare, Hi-Hat, Bass, and Lead Synth beats with live BPM speed control.
- **Audio Spectrum Visualizer**: Real-time frequency spectrum analyzer rendered on HTML5 Canvas.

### 🎨 3. Retro Pixel Art Studio
- **Interactive Canvas Editor**: Draw pixel art using 16x16 or 32x32 grids with custom palettes.
- **Tool Suite**: Pencil, Bucket Flood Fill, Eraser, and Eyedropper tools.
- **Preset Sprites & PNG Export**: Instant preset loader for Spacecraft, Alien, and Potion sprites with one-click PNG download.

### 🌌 4. Cosmic Gravity Particle Sandbox
- **Interactive Physics Engine**: Spawn gravity attractors with mouse position and click shockwave explosions.
- **Particle Presets**: Switch between *Cyber Dust*, *Supernova*, *Black Hole Vortex*, and *Matrix Rain*.

---

## 🚀 Quick Start

### Prerequisites
- Node.js `v18.0.0+`
- `npm`

### Installation & Run Locally

```bash
# Clone the repository
git clone https://github.com/Vannexs/hyperpulse-studio.git
cd hyperpulse-studio

# Install dependencies
npm install

# Start Vite local development server
npm run dev
```

Open your browser at `http://localhost:3000` to play!

---

## 🛠️ Tech Stack

- **Frontend**: Vanilla JavaScript (ES6+ Modules), HTML5 Canvas 2D
- **Audio Synthesis**: Native Web Audio API
- **Build Tool**: Vite
- **Styling**: Vanilla CSS3 (Custom Glassmorphism, CSS Custom Properties, Google Fonts)
- **Deployment**: GitHub Actions + GitHub Pages

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.
