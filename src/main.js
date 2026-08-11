import './style.css';
import { soundEngine } from './audio/soundEngine.js';
import { RunnerGame } from './arcade/runnerGame.js';
import { PixelStudio } from './pixel/pixelStudio.js';
import { ParticleSandbox } from './sandbox/particleSystem.js';

document.addEventListener('DOMContentLoaded', () => {
  // --- 1. Tab Switching System ---
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;

      navBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(`tab-${targetTab}`).classList.add('active');
    });
  });

  // --- 2. CRT Filter & Master Audio Controls ---
  const crtOverlay = document.getElementById('crtOverlay');
  const crtToggle = document.getElementById('crtToggle');
  const muteBtn = document.getElementById('muteBtn');
  const masterVolume = document.getElementById('masterVolume');

  crtToggle?.addEventListener('click', () => {
    crtOverlay.classList.toggle('disabled');
    crtToggle.style.opacity = crtOverlay.classList.contains('disabled') ? '0.4' : '1.0';
  });

  masterVolume?.addEventListener('input', (e) => {
    soundEngine.setVolume(e.target.value);
  });

  let isMuted = false;
  muteBtn?.addEventListener('click', () => {
    isMuted = !isMuted;
    soundEngine.setMute(isMuted);
    muteBtn.textContent = isMuted ? '🔇' : '🔊';
  });

  // --- 3. Arcade Runner Game Initialization ---
  const scoreDisplay = document.getElementById('scoreDisplay');
  const highScoreDisplay = document.getElementById('highScoreDisplay');
  const speedDisplay = document.getElementById('speedDisplay');
  const gameStartOverlay = document.getElementById('gameStartOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const finalScore = document.getElementById('finalScore');
  const highScoreSummary = document.getElementById('highScoreSummary');
  const orbsSummary = document.getElementById('orbsSummary');

  const shieldBadge = document.getElementById('shieldBadge');
  const slowmoBadge = document.getElementById('slowmoBadge');
  const magnetBadge = document.getElementById('magnetBadge');

  const game = new RunnerGame('runnerCanvas', {
    updateScore: (score, highScore, speed) => {
      scoreDisplay.textContent = score;
      highScoreDisplay.textContent = highScore;
      speedDisplay.textContent = speed;
    },
    updatePowerups: (activeStates) => {
      shieldBadge.classList.toggle('active', activeStates.shield);
      slowmoBadge.classList.toggle('active', activeStates.slowmo);
      magnetBadge.classList.toggle('active', activeStates.magnet);
    },
    onGameOver: (score, highScore, orbs) => {
      gameOverOverlay.classList.remove('hidden');
      finalScore.textContent = score;
      highScoreSummary.textContent = highScore;
      orbsSummary.textContent = orbs;
    }
  });

  document.getElementById('startGameBtn')?.addEventListener('click', () => {
    gameStartOverlay.classList.add('hidden');
    soundEngine.ensureContext();
    game.start();
  });

  document.getElementById('restartGameBtn')?.addEventListener('click', () => {
    gameOverOverlay.classList.add('hidden');
    game.start();
  });

  document.getElementById('difficultySelect')?.addEventListener('change', (e) => {
    game.setDifficulty(e.target.value);
  });

  // --- 4. Synth & Step Sequencer UI ---
  const gridContainer = document.getElementById('sequencerGrid');
  if (gridContainer) {
    gridContainer.innerHTML = '';
    soundEngine.tracks.forEach((track, trackIdx) => {
      const row = document.createElement('div');
      row.className = 'sequencer-row';

      const label = document.createElement('div');
      label.className = 'track-label';
      label.textContent = track.name;
      row.appendChild(label);

      for (let stepIdx = 0; stepIdx < 16; stepIdx++) {
        const step = document.createElement('div');
        step.className = `seq-step ${track.steps[stepIdx] ? 'active' : ''}`;
        step.dataset.track = trackIdx;
        step.dataset.step = stepIdx;

        step.addEventListener('click', () => {
          track.steps[stepIdx] = !track.steps[stepIdx];
          step.classList.toggle('active');
          if (track.steps[stepIdx]) soundEngine.triggerInstrument(track.type);
        });

        row.appendChild(step);
      }
      gridContainer.appendChild(row);
    });
  }

  const playSeqBtn = document.getElementById('playSequencerBtn');
  playSeqBtn?.addEventListener('click', () => {
    if (soundEngine.isPlaying) {
      soundEngine.stopSequencer();
      playSeqBtn.textContent = '▶ PLAY BEAT';
    } else {
      soundEngine.startSequencer((currentStep) => {
        document.querySelectorAll('.seq-step').forEach(step => {
          const isCurr = parseInt(step.dataset.step, 10) === currentStep;
          step.classList.toggle('current', isCurr);
        });
      });
      playSeqBtn.textContent = '⏹ STOP BEAT';
    }
  });

  document.getElementById('clearSequencerBtn')?.addEventListener('click', () => {
    soundEngine.tracks.forEach(t => t.steps.fill(false));
    document.querySelectorAll('.seq-step').forEach(s => s.classList.remove('active'));
  });

  document.getElementById('randomizeBtn')?.addEventListener('click', () => {
    soundEngine.tracks.forEach(t => {
      for (let i = 0; i < 16; i++) {
        t.steps[i] = Math.random() > 0.7;
      }
    });
    document.querySelectorAll('.seq-step').forEach(s => {
      const tIdx = parseInt(s.dataset.track, 10);
      const sIdx = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', soundEngine.tracks[tIdx].steps[sIdx]);
    });
  });

  const bpmSlider = document.getElementById('bpmSlider');
  const bpmVal = document.getElementById('bpmVal');
  bpmSlider?.addEventListener('input', (e) => {
    soundEngine.bpm = parseInt(e.target.value, 10);
    bpmVal.textContent = soundEngine.bpm;
  });

  document.getElementById('waveSelect')?.addEventListener('change', (e) => {
    soundEngine.waveform = e.target.value;
  });

  // --- Audio Spectrum Visualizer Render Loop ---
  const visualizerCanvas = document.getElementById('visualizerCanvas');
  if (visualizerCanvas) {
    const vCtx = visualizerCanvas.getContext('2d');
    const drawSpectrum = () => {
      requestAnimationFrame(drawSpectrum);
      if (!soundEngine.analyser) return;

      const bufferLength = soundEngine.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      soundEngine.analyser.getByteFrequencyData(dataArray);

      vCtx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      vCtx.fillRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

      const barWidth = (visualizerCanvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * visualizerCanvas.height;
        vCtx.fillStyle = `hsl(${i * 10 + 180}, 100%, 50%)`;
        vCtx.fillRect(x, visualizerCanvas.height - barHeight, barWidth - 2, barHeight);
        x += barWidth;
      }
    };
    drawSpectrum();
  }

  // --- 5. Pixel Studio & Particle Sandbox Initialization ---
  new PixelStudio('pixelCanvas');
  new ParticleSandbox('particleCanvas');
});
