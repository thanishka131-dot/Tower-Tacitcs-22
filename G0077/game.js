(() => {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const levelEl = document.getElementById('level-val');
  const waveEl = document.getElementById('wave-val');
  const livesEl = document.getElementById('lives-val');
  const goldEl = document.getElementById('gold-val');
  const towersEl = document.getElementById('towers-val');
  const costEl = document.getElementById('cost-val');
  const afterEl = document.getElementById('after-val');
  const scoreEl = document.getElementById('score-val');
  const timeEl = document.getElementById('time-val');
  const startBtn = document.getElementById('start-btn');
  const menuBtn = document.getElementById('menu-btn');
  const retryBtn = document.getElementById('retry-btn');
  const muteBtn = document.getElementById('mute-btn');
  const levelBtns = Array.from(document.querySelectorAll('.level-btn'));
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMsg = document.getElementById('overlay-msg');
  const overlayBtn = document.getElementById('overlay-btn');
  const nextBtn = document.getElementById('next-btn');
  const towerBtns = Array.from(document.querySelectorAll('.tower-btn'));

  const W = canvas.width;
  const H = canvas.height;
  const TOTAL_LEVELS = 3;
  let MAX_TOWERS = 8;
  let TOTAL_WAVES = 3;
  let currentLevel = 1;
  let unlockedLevel = 1;

  const TOWER_TYPES = {
    pulse: {
      name: 'Pulse',
      cost: 50,
      range: 145,
      rate: 0.42,
      damage: 18,
      speed: 460,
      color: '#38bdf8',
      splash: 0,
      slow: 0,
    },
    frost: {
      name: 'Frost',
      cost: 70,
      range: 130,
      rate: 0.85,
      damage: 12,
      speed: 380,
      color: '#67e8f9',
      splash: 0,
      slow: 0.48,
    },
    mortar: {
      name: 'Mortar',
      cost: 100,
      range: 195,
      rate: 1.55,
      damage: 44,
      speed: 280,
      color: '#f59e0b',
      splash: 62,
      slow: 0,
    },
  };

  // Level 1 (Very Easy), Level 2 (Easy), Level 3 (Medium) configurations
  const LEVELS = {
    1: {
      name: 'Level 1 — Starter (Very Easy)',
      maxTowers: 8,
      startGold: 260,
      startLives: 15,
      totalWaves: 3,
      waveBonusGold: 50,
      path: [
        { x: -20, y: 120 },
        { x: 220, y: 120 },
        { x: 220, y: 400 },
        { x: 520, y: 400 },
        { x: 520, y: 150 },
        { x: 780, y: 150 },
        { x: 780, y: 390 },
        { x: W + 24, y: 390 },
      ],
      pads: [
        { id: 0, x: 130, y: 215, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 1, x: 315, y: 210, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 2, x: 315, y: 315, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 3, x: 425, y: 305, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 4, x: 425, y: 145, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 5, x: 615, y: 245, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 6, x: 690, y: 245, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 7, x: 685, y: 455, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 8, x: 865, y: 285, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 9, x: 135, y: 385, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
      ],
      switches: [],
    },
    2: {
      name: 'Level 2 — Switchyard (Easy)',
      maxTowers: 6,
      startGold: 200,
      startLives: 10,
      totalWaves: 5,
      waveBonusGold: 45,
      overclockMultiplier: 1.3,
      requireSwitchForMortar: true,
      path: [
        { x: -20, y: 420 },
        { x: 180, y: 420 },
        { x: 180, y: 120 },
        { x: 460, y: 120 },
        { x: 460, y: 420 },
        { x: 740, y: 420 },
        { x: 740, y: 150 },
        { x: W + 24, y: 150 },
      ],
      pads: [
        { id: 0, x: 95, y: 300, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 1, x: 270, y: 230, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 2, x: 370, y: 230, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 3, x: 370, y: 340, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 4, x: 555, y: 310, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 5, x: 645, y: 230, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 6, x: 830, y: 265, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 7, x: 830, y: 375, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
      ],
      switches: [
        { id: 0, x: 320, y: 455, radius: 18, active: false, label: 'SW-A' },
        { id: 1, x: 600, y: 95, radius: 18, active: false, label: 'SW-B' },
      ],
    },
    3: {
      name: 'Level 3 — Gauntlet (Medium)',
      maxTowers: 6,
      startGold: 165,
      startLives: 8,
      totalWaves: 8,
      waveBonusGold: 40,
      overclockMultiplier: 1.25,
      requireSwitchForMortar: true,
      path: [
        { x: -20, y: 120 },
        { x: 160, y: 120 },
        { x: 160, y: 420 },
        { x: 360, y: 420 },
        { x: 360, y: 120 },
        { x: 580, y: 120 },
        { x: 580, y: 420 },
        { x: 780, y: 420 },
        { x: 780, y: 160 },
        { x: W + 24, y: 160 },
      ],
      pads: [
        { id: 0, x: 90, y: 260, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 1, x: 260, y: 215, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 2, x: 260, y: 325, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 3, x: 470, y: 215, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 4, x: 470, y: 325, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 5, x: 680, y: 230, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 6, x: 680, y: 340, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
        { id: 7, x: 865, y: 290, radius: 24, shape: 'circle', state: 'idle', resetState: 'idle', towerType: null },
      ],
      switches: [
        { id: 0, x: 260, y: 80, radius: 18, active: false, label: 'SW-A' },
        { id: 1, x: 680, y: 470, radius: 18, active: false, label: 'SW-B' },
      ],
    },
  };

  let PATH = LEVELS[1].path;
  let PADS = LEVELS[1].pads.map((p) => ({ ...p }));
  let SWITCHES = [];
  // Stored separately from core Level 1 rules; active in Level 2 only
  const LEVEL2_CONSTRAINTS = {
    requireSwitchForMortar: true,
    overclockMultiplier: 1.25,
  };

  const ENEMY_TYPES = {
    scout: { hp: 42, speed: 92, reward: 12, radius: 11, color: '#fb7185' },
    sprinter: { hp: 28, speed: 145, reward: 14, radius: 9, color: '#facc15' },
    brute: { hp: 135, speed: 58, reward: 25, radius: 15, color: '#c084fc' },
  };

  let state = 'idle'; // idle | running | gameover | victory
  let selectedType = 'pulse';
  let hoverPos = { x: -100, y: -100 };
  let lives = 10;
  let gold = 180;
  let score = 0;
  let wave = 0;
  let waveCooldown = 1.5;
  let spawnQueue = [];
  let spawnTimer = 0;

  let towers = [];
  let enemies = [];
  let projectiles = [];
  let particles = [];
  let popups = [];
  let hasPlacedFirstTower = false;
  let sceneTime = 0;
  let elapsedTime = 0;
  let focusedPadIndex = 0;
  let pendingAction = null;
  let padFeedback = { index: -1, type: null, timer: 0 };
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heldKeys = new Set();
  let audioCtx = null;
  let isMuted = false;

  function ensureAudio() {
    if (isMuted) return null;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', delay = 0, gainPeak = 0.08) {
    const ctxAudio = ensureAudio();
    if (!ctxAudio) return;
    const now = ctxAudio.currentTime + delay;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctxAudio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSound(kind) {
    if (isMuted) return;
    if (kind === 'build') {
      playTone(440, 0.1, 'sine', 0, 0.08);
      playTone(660, 0.12, 'triangle', 0.06, 0.07);
    } else if (kind === 'warning') {
      playTone(190, 0.14, 'sawtooth', 0, 0.06);
    } else if (kind === 'win') {
      playTone(523, 0.14, 'triangle', 0, 0.08);
      playTone(659, 0.14, 'triangle', 0.11, 0.08);
      playTone(784, 0.24, 'triangle', 0.22, 0.09);
    } else if (kind === 'lose') {
      playTone(280, 0.18, 'sawtooth', 0, 0.07);
      playTone(180, 0.28, 'sawtooth', 0.16, 0.07);
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (muteBtn) {
      muteBtn.textContent = isMuted ? 'Muted' : 'Sound On';
      muteBtn.setAttribute('aria-pressed', String(isMuted));
    }
  }

  let rafId = null;
  let lastTime = 0;

  function buildWaveQueue(waveNum) {
    const q = [];
    const scouts = 4 + waveNum * 2;
    for (let i = 0; i < scouts; i++) q.push('scout');
    if (waveNum >= 2) {
      const sprinters = Math.floor(waveNum * 1.4);
      for (let i = 0; i < sprinters; i++) q.push('sprinter');
    }
    if (waveNum >= 3) {
      const brutes = Math.floor((waveNum - 1) * 0.9);
      for (let i = 0; i < brutes; i++) q.push('brute');
    }
    // Slight deterministic interleave so waves feel tactical
    const mixed = [];
    let left = 0;
    let right = q.length - 1;
    while (left <= right) {
      mixed.push(q[left++]);
      if (left <= right) mixed.push(q[right--]);
    }
    return mixed;
  }

  function updateLevelMenu() {
    levelBtns.forEach((btn) => {
      const lvl = Number(btn.dataset.level);
      const locked = lvl > unlockedLevel;
      const diff = lvl === 1 ? 'Very Easy' : lvl === 2 ? 'Easy' : 'Medium';
      btn.disabled = locked;
      btn.classList.toggle('active', lvl === currentLevel);
      btn.textContent = locked
        ? `Level ${lvl} · ${diff} 🔒`
        : `Level ${lvl} · ${diff}`;
    });
  }

  function openMenu() {
    state = 'idle';
    overlayTitle.textContent = 'Tower Tactics — Menu';
    overlayMsg.textContent = 'Select an unlocked level. Clear each level to unlock the next.';
    updateLevelMenu();
    overlayBtn.textContent = `Play Level ${currentLevel}`;
    if (nextBtn) nextBtn.style.display = 'none';
    overlay.classList.remove('hidden');
  }

  function resetGame() {
    const cfg = LEVELS[currentLevel] || LEVELS[1];
    MAX_TOWERS = cfg.maxTowers;
    TOTAL_WAVES = cfg.totalWaves;
    PATH = cfg.path;
    PADS = cfg.pads.map((p) => ({ ...p, state: p.resetState, towerType: null }));
    SWITCHES = cfg.switches.map((s) => ({ ...s, active: false }));

    lives = cfg.startLives;
    gold = cfg.startGold;
    score = 0;
    wave = 0;
    waveCooldown = 0.8;
    spawnQueue = [];
    spawnTimer = 0;
    towers = [];
    enemies = [];
    projectiles = [];
    particles = [];
    popups = [];
    hasPlacedFirstTower = false;
    pendingAction = null;
    padFeedback = { index: -1, type: null, timer: 0 };
    elapsedTime = 0;
    focusedPadIndex = 0;
    if (nextBtn) nextBtn.style.display = 'none';
    updateHUD();
  }

  function startGame() {
    resetGame();
    state = 'running';
    overlay.classList.add('hidden');
    startBtn.textContent = 'Restart';
    lastTime = performance.now();
    if (rafId === null) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    const mins = String(Math.floor(total / 60)).padStart(2, '0');
    const secs = String(total % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function endGame(victory, reason) {
    if (state === 'victory' || state === 'gameover') return;
    state = victory ? 'victory' : 'gameover';
    playSound(victory ? 'win' : 'lose');
    const timeStr = formatTime(elapsedTime);
    overlayTitle.textContent = victory ? 'Sector Secured!' : 'Defense Breached';
    if (reason) {
      overlayMsg.textContent = `${reason} (${timeStr} · Score: ${score})`;
    } else {
      overlayMsg.textContent = victory
        ? `All ${TOTAL_WAVES} waves cleared in ${timeStr}. Score: ${score} · Lives left: ${lives}.`
        : `Base core lost all lives on wave ${wave} of ${TOTAL_WAVES} (${timeStr}). Score: ${score}.`;
    }
    if (victory && currentLevel < TOTAL_LEVELS) {
      unlockedLevel = Math.max(unlockedLevel, currentLevel + 1);
    }
    updateLevelMenu();
    overlayBtn.textContent = victory && currentLevel === TOTAL_LEVELS ? 'Play Again' : 'Retry';
    if (nextBtn) {
      nextBtn.style.display = victory && currentLevel < TOTAL_LEVELS && unlockedLevel > currentLevel ? 'inline-block' : 'none';
    }
    overlay.classList.remove('hidden');
  }

  function updateHUD() {
    const spec = TOWER_TYPES[selectedType];
    const remaining = gold - spec.cost;
    if (levelEl) levelEl.textContent = `${currentLevel} / ${TOTAL_LEVELS}`;
    waveEl.textContent = `${wave} / ${TOTAL_WAVES}`;
    livesEl.textContent = String(lives);
    goldEl.textContent = String(gold);
    towersEl.textContent = `${towers.length} / ${MAX_TOWERS}`;
    if (costEl) costEl.textContent = `${spec.cost} cr`;
    if (afterEl) {
      afterEl.textContent = remaining >= 0 ? `${remaining} cr` : `${remaining} cr`;
      afterEl.style.color = remaining >= 0 ? '#4ade80' : '#fb7185';
    }
    scoreEl.textContent = String(score);
    if (timeEl) {
      const total = Math.floor(elapsedTime);
      const mins = String(Math.floor(total / 60)).padStart(2, '0');
      const secs = String(total % 60).padStart(2, '0');
      timeEl.textContent = `${mins}:${secs}`;
    }
  }

  function spawnEnemy(typeKey) {
    const base = ENEMY_TYPES[typeKey];
    const scale = 1 + (wave - 1) * 0.16;
    enemies.push({
      type: typeKey,
      x: PATH[0].x,
      y: PATH[0].y,
      seg: 0,
      hp: Math.round(base.hp * scale),
      maxHp: Math.round(base.hp * scale),
      speed: base.speed,
      reward: base.reward,
      radius: base.radius,
      color: base.color,
      slowTimer: 0,
      slowFactor: 1,
    });
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 110;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
        color,
        r: 2 + Math.random() * 2.5,
      });
    }
  }

  function addPopup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.75 });
  }

  function getPadAt(x, y) {
    for (let i = 0; i < PADS.length; i++) {
      const p = PADS[i];
      if (Math.hypot(x - p.x, y - p.y) <= p.radius) return i;
    }
    return -1;
  }

  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? W / rect.width : 1;
    const scaleY = rect.height > 0 ? H / rect.height : 1;
    const x = Math.max(0, Math.min(W, (evt.clientX - rect.left) * scaleX));
    const y = Math.max(0, Math.min(H, (evt.clientY - rect.top) * scaleY));
    return { x, y };
  }

  function update(dt) {
    if (state !== 'running') return;

    elapsedTime += dt;
    if (timeEl) {
      const total = Math.floor(elapsedTime);
      const mins = String(Math.floor(total / 60)).padStart(2, '0');
      const secs = String(total % 60).padStart(2, '0');
      timeEl.textContent = `${mins}:${secs}`;
    }

    if (padFeedback.timer > 0) {
      padFeedback.timer = Math.max(0, padFeedback.timer - dt);
    }

    // Process queued build/refund action once per press inside update()
    if (pendingAction) {
      const action = pendingAction;
      pendingAction = null;
      if (action.type === 'build') {
        executeBuild(action.padIndex);
      } else if (action.type === 'refund') {
        executeRefund(action.padIndex);
      }
    }

    // Wave management
    if (spawnQueue.length > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const nextType = spawnQueue.shift();
        spawnEnemy(nextType);
        spawnTimer = Math.max(0.32, 0.88 - wave * 0.05);
      }
    } else if (enemies.length === 0) {
      if (wave >= TOTAL_WAVES) {
        if (currentLevel === 2) {
          const inactive = SWITCHES.filter((s) => !s.active).map((s) => s.label);
          if (inactive.length > 0) {
            endGame(false, `Mandatory switches still OFF: ${inactive.join(', ')}.`);
            return;
          }
          if (towers.length > MAX_TOWERS) {
            endGame(false, `Exceeded strict tower cap (${towers.length}/${MAX_TOWERS}).`);
            return;
          }
        }
        endGame(true);
        return;
      }
      waveCooldown -= dt;
      if (waveCooldown <= 0) {
        wave += 1;
        spawnQueue = buildWaveQueue(wave);
        spawnTimer = 0.25;
        waveCooldown = 2.6;
        if (wave > 1) {
          const bonus = (LEVELS[currentLevel] && LEVELS[currentLevel].waveBonusGold) || 35;
          gold += bonus;
          addPopup(W / 2, 56, `Wave ${wave} (+${bonus} cr)`, '#38bdf8');
        }
        updateHUD();
      }
    }

    // Update enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.slowTimer > 0) {
        e.slowTimer -= dt;
        if (e.slowTimer <= 0) e.slowFactor = 1;
      }
      let remaining = e.speed * e.slowFactor * dt;
      while (remaining > 0 && e.seg < PATH.length - 1) {
        const target = PATH[e.seg + 1];
        const dx = target.x - e.x;
        const dy = target.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= remaining) {
          e.x = target.x;
          e.y = target.y;
          e.seg += 1;
          remaining -= dist;
        } else {
          e.x += (dx / dist) * remaining;
          e.y += (dy / dist) * remaining;
          remaining = 0;
        }
      }

      if (e.seg >= PATH.length - 1) {
        enemies.splice(i, 1);
        lives -= 1;
        addPopup(W - 60, 360, '-1 Life', '#fb7185');
        updateHUD();
        if (lives <= 0) {
          lives = 0;
          updateHUD();
          endGame(false);
          return;
        }
      }
    }

    // Update towers (Level 2 SW-A overclocks tower fire rate from level config)
    const cfg = LEVELS[currentLevel] || LEVELS[1];
    const overclock =
      currentLevel === 2 && SWITCHES.some((s) => s.label === 'SW-A' && s.active)
        ? (cfg.overclockMultiplier || LEVEL2_CONSTRAINTS.overclockMultiplier)
        : 1;
    for (const t of towers) {
      t.cooldown -= dt * overclock;
      if (t.cooldown > 0) continue;

      let target = null;
      let bestProgress = -1;
      for (const e of enemies) {
        const d = Math.hypot(e.x - t.x, e.y - t.y);
        if (d <= t.range && e.seg > bestProgress) {
          bestProgress = e.seg;
          target = e;
        }
      }

      if (target) {
        t.angle = Math.atan2(target.y - t.y, target.x - t.x);
        t.cooldown = t.rate;
        projectiles.push({
          x: t.x + Math.cos(t.angle) * 16,
          y: t.y + Math.sin(t.angle) * 16,
          target,
          tx: target.x,
          ty: target.y,
          speed: t.speed,
          damage: t.damage,
          color: t.color,
          splash: t.splash,
          slow: t.slow,
        });
      }
    }

    // Update projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      if (p.target && p.target.hp > 0) {
        p.tx = p.target.x;
        p.ty = p.target.y;
      }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;

      if (dist <= step + 4) {
        if (p.splash > 0) {
          spawnParticles(p.tx, p.ty, p.color, 12);
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splash) {
              damageEnemy(e, j, p.damage, p.slow, p.color);
            }
          }
        } else if (p.target) {
          const idx = enemies.indexOf(p.target);
          if (idx !== -1) {
            damageEnemy(p.target, idx, p.damage, p.slow, p.color);
          }
          spawnParticles(p.tx, p.ty, p.color, 5);
        }
        projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 28 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
  }

  function damageEnemy(enemy, index, amount, slow, color) {
    if (!enemy || enemy.dead) return;
    enemy.hp -= amount;
    if (slow > 0) {
      enemy.slowFactor = Math.min(enemy.slowFactor, 1 - slow);
      enemy.slowTimer = 1.8;
    }
    if (enemy.hp <= 0) {
      enemy.dead = true;
      enemies.splice(index, 1);
      gold += enemy.reward;
      score += enemy.reward * 10;
      spawnParticles(enemy.x, enemy.y, color, 10);
      addPopup(enemy.x, enemy.y - 10, `+${enemy.reward}`, '#facc15');
      updateHUD();
    }
  }

  function drawGrid() {
    // Subtle dark tactical backdrop panels for figure-ground contrast
    ctx.fillStyle = '#0d1520';
    ctx.fillRect(40, 220, 140, 270);
    ctx.fillRect(280, 35, 190, 210);
    ctx.fillRect(580, 220, 150, 190);
    ctx.fillRect(835, 45, 95, 290);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x <= W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  function drawPath() {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = '#141e2c';
    ctx.lineWidth = 58;
    ctx.beginPath();
    ctx.moveTo(PATH[0].x, PATH[0].y);
    for (let i = 1; i < PATH.length; i++) ctx.lineTo(PATH[i].x, PATH[i].y);
    ctx.stroke();

    ctx.strokeStyle = '#24374f';
    ctx.lineWidth = 44;
    ctx.stroke();

    ctx.setLineDash([10, 14]);
    ctx.strokeStyle = 'rgba(148, 195, 235, 0.34)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Entry gate marker
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(4, PATH[0].y - 22, 8, 44);
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('IN', 18, PATH[0].y + 4);

    // Base core marker on exit
    const coreX = W - 26;
    const coreY = PATH[PATH.length - 1].y;
    ctx.beginPath();
    ctx.arc(coreX, coreY, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();
    ctx.fillStyle = '#e6edf5';
    ctx.textAlign = 'center';
    ctx.fillText('CORE', coreX, coreY + 4);
  }

  function drawPads() {
    const hoverPad = getPadAt(hoverPos.x, hoverPos.y);
    const activePad = hoverPad !== -1 ? hoverPad : focusedPadIndex;
    const spec = TOWER_TYPES[selectedType];

    for (let i = 0; i < PADS.length; i++) {
      const p = PADS[i];
      const occupied = towers.some((t) => t.padIndex === i);
      if (occupied) {
        p.state = 'completed';
      } else if (i === activePad && state === 'running') {
        p.state = 'selected';
      } else {
        p.state = 'idle';
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

      if (p.state === 'completed') {
        ctx.fillStyle = '#0f1824';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.stroke();
      } else if (p.state === 'selected') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(22, 35, 51, 0.9)';
        ctx.fill();
        ctx.lineWidth = 1.75;
        ctx.strokeStyle = 'rgba(100, 145, 185, 0.45)';
        ctx.stroke();
      }

      // Success / invalid action outline feedback (aligned to p.radius, respects reduced motion)
      if (padFeedback.timer > 0 && padFeedback.index === i) {
        const t = padFeedback.timer / 0.45;
        const shakeX =
          padFeedback.type === 'invalid' && !prefersReducedMotion
            ? Math.sin(t * Math.PI * 6) * 4 * t
            : 0;
        const ringExpand =
          padFeedback.type === 'success' && !prefersReducedMotion ? (1 - t) * 10 : 0;
        ctx.beginPath();
        ctx.arc(p.x + shakeX, p.y, p.radius + 3 + ringExpand, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle =
          padFeedback.type === 'success'
            ? `rgba(74, 222, 128, ${0.4 + t * 0.6})`
            : `rgba(251, 113, 133, ${0.4 + t * 0.6})`;
        ctx.stroke();
      }

      if (p.state !== 'completed') {
        ctx.beginPath();
        ctx.moveTo(p.x - 6, p.y);
        ctx.lineTo(p.x + 6, p.y);
        ctx.moveTo(p.x, p.y - 6);
        ctx.lineTo(p.x, p.y + 6);
        ctx.strokeStyle = p.state === 'selected' ? '#e6edf5' : 'rgba(148, 195, 235, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (p.state === 'selected' && towers.length < MAX_TOWERS) {
        const canAfford = gold >= spec.cost;
        const after = gold - spec.cost;
        ctx.beginPath();
        ctx.arc(p.x, p.y, spec.range, 0, Math.PI * 2);
        ctx.fillStyle = canAfford ? 'rgba(56, 189, 248, 0.08)' : 'rgba(251, 113, 133, 0.06)';
        ctx.fill();
        ctx.strokeStyle = canAfford ? 'rgba(56, 189, 248, 0.35)' : 'rgba(251, 113, 133, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Balance preview badge below selected pad
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        const preview = canAfford ? `-${spec.cost} → ${after} cr` : `Need ${-after} more cr`;
        ctx.fillStyle = canAfford ? '#4ade80' : '#fb7185';
        ctx.fillText(preview, p.x, p.y + p.radius + 16);
      }
    }

    // First-interaction hint removed once the first tower is placed
    if (state === 'running' && !hasPlacedFirstTower) {
      const p = PADS[0];
      const pulse = 0.5 + 0.5 * Math.sin(sceneTime * 5);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 28 + pulse * 6, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.45 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      const label = 'Click pad to place tower';
      ctx.font = 'bold 12px system-ui, sans-serif';
      const tw = ctx.measureText(label).width + 16;
      const bx = p.x - tw / 2;
      const by = p.y - 54;
      ctx.fillStyle = 'rgba(12, 20, 32, 0.92)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e6edf5';
      ctx.textAlign = 'center';
      ctx.fillText(label, p.x, by + 16);
    }
  }

  function drawTowers() {
    for (const t of towers) {
      ctx.save();
      ctx.translate(t.x, t.y);

      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#0f1722';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = t.color;
      ctx.stroke();

      ctx.rotate(t.angle);
      ctx.fillStyle = t.color;
      ctx.fillRect(0, -4, 18, 8);

      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();

      ctx.restore();

      // Matching ⚡ symbol on towers when Level 2 SW-A Overclock is active
      if (currentLevel === 2 && SWITCHES.some((s) => s.label === 'SW-A' && s.active)) {
        ctx.font = 'bold 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#4ade80';
        ctx.fillText('⚡', t.x, t.y - 22);
      }
    }
  }

  function drawEnemies() {
    for (const e of enemies) {
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
      ctx.fillStyle = e.slowTimer > 0 ? '#67e8f9' : e.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0b1118';
      ctx.stroke();

      // HP bar
      const bw = e.radius * 2.2;
      const bh = 4;
      const ratio = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(e.x - bw / 2, e.y - e.radius - 10, bw, bh);
      ctx.fillStyle = ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#f59e0b' : '#ef4444';
      ctx.fillRect(e.x - bw / 2, e.y - e.radius - 10, bw * ratio, bh);
    }
  }

  function drawProjectiles() {
    for (const p of projectiles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.splash > 0 ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
  }

  function drawParticles() {
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fillStyle = pt.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPopups() {
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const pop of popups) {
      ctx.globalAlpha = Math.min(1, pop.life * 1.6);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    ctx.fillStyle = '#0a0f16';
    ctx.fillRect(0, 0, W, H);
    drawGrid();
    drawPath();
    drawSwitches();
    drawPads();
    drawTowers();
    drawEnemies();
    drawProjectiles();
    drawParticles();
    drawPopups();
  }

  function drawSwitches() {
    for (const sw of SWITCHES) {
      const symbol = sw.label === 'SW-A' ? '⚡' : '▲';
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.fillStyle = sw.active ? 'rgba(74, 222, 128, 0.25)' : 'rgba(245, 158, 11, 0.16)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = sw.active ? '#4ade80' : '#f59e0b';
      ctx.stroke();

      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = sw.active ? '#4ade80' : '#fbbf24';
      ctx.fillText(symbol, sw.x, sw.y + 4);

      ctx.font = 'bold 10px system-ui, sans-serif';
      const desc = sw.label === 'SW-A' ? 'SW-A Rate' : 'SW-B Mortar';
      ctx.fillText(desc, sw.x, sw.y + sw.radius + 13);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    sceneTime += dt;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  // Unified actions shared by pointer and keyboard input
  function selectTowerType(typeKey) {
    if (!TOWER_TYPES[typeKey]) return;
    selectedType = typeKey;
    towerBtns.forEach((b) => b.classList.toggle('active', b.dataset.type === typeKey));
    updateHUD();
  }

  function placeTowerAtPad(padIndex) {
    if (state !== 'running') return;
    if (padIndex < 0 || padIndex >= PADS.length) return;
    pendingAction = { type: 'build', padIndex };
  }

  function refundTowerAtPad(padIndex) {
    if (state !== 'running') return;
    if (padIndex < 0 || padIndex >= PADS.length) return;
    pendingAction = { type: 'refund', padIndex };
  }

  function executeBuild(padIndex) {
    const pad = PADS[padIndex];
    if (towers.some((t) => t.padIndex === padIndex)) return;
    if (towers.length >= MAX_TOWERS) {
      padFeedback = { index: padIndex, type: 'invalid', timer: 0.4 };
      playSound('warning');
      addPopup(pad.x, pad.y - 20, 'Tower cap reached', '#fb7185');
      return;
    }
    const spec = TOWER_TYPES[selectedType];
    if (
      currentLevel === 2 &&
      LEVEL2_CONSTRAINTS.requireSwitchForMortar &&
      selectedType === 'mortar' &&
      !SWITCHES.some((s) => s.label === 'SW-B' && s.active)
    ) {
      padFeedback = { index: padIndex, type: 'invalid', timer: 0.4 };
      playSound('warning');
      addPopup(pad.x, pad.y - 20, 'Enable SW-B for Mortar', '#f59e0b');
      return;
    }
    if (gold < spec.cost) {
      padFeedback = { index: padIndex, type: 'invalid', timer: 0.4 };
      playSound('warning');
      addPopup(pad.x, pad.y - 20, `Need ${spec.cost - gold} more cr`, '#fb7185');
      return;
    }
    gold -= spec.cost;
    pad.state = 'completed';
    pad.towerType = selectedType;
    towers.push({
      padIndex,
      type: selectedType,
      x: pad.x,
      y: pad.y,
      range: spec.range,
      rate: spec.rate,
      damage: spec.damage,
      speed: spec.speed,
      color: spec.color,
      splash: spec.splash,
      slow: spec.slow,
      cost: spec.cost,
      cooldown: 0,
      angle: 0,
    });
    hasPlacedFirstTower = true;
    padFeedback = { index: padIndex, type: 'success', timer: 0.45 };
    playSound('build');
    spawnParticles(pad.x, pad.y, spec.color, prefersReducedMotion ? 0 : 8);
    addPopup(pad.x, pad.y - 24, `-${spec.cost} cr`, '#4ade80');
    updateHUD();
  }

  function executeRefund(padIndex) {
    const idx = towers.findIndex((t) => t.padIndex === padIndex);
    if (idx === -1) return;
    const removed = towers.splice(idx, 1)[0];
    PADS[padIndex].state = PADS[padIndex].resetState;
    PADS[padIndex].towerType = null;
    const refund = Math.round(removed.cost * 0.7);
    gold += refund;
    addPopup(removed.x, removed.y - 16, `+${refund} cr`, '#67e8f9');
    updateHUD();
  }

  // Input handlers
  canvas.addEventListener('mousemove', (e) => {
    hoverPos = getCanvasPos(e);
    const padIndex = getPadAt(hoverPos.x, hoverPos.y);
    if (padIndex !== -1) focusedPadIndex = padIndex;
  });

  canvas.addEventListener('click', (e) => {
    const pos = getCanvasPos(e);
    for (const sw of SWITCHES) {
      if (state === 'running' && Math.hypot(pos.x - sw.x, pos.y - sw.y) <= sw.radius) {
        sw.active = !sw.active;
        addPopup(sw.x, sw.y - 22, `${sw.label} ${sw.active ? 'ON' : 'OFF'}`, sw.active ? '#4ade80' : '#f59e0b');
        return;
      }
    }
    const padIndex = getPadAt(pos.x, pos.y);
    if (padIndex === -1) return;
    focusedPadIndex = padIndex;
    placeTowerAtPad(padIndex);
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const pos = getCanvasPos(e);
    const padIndex = getPadAt(pos.x, pos.y);
    if (padIndex === -1) return;
    focusedPadIndex = padIndex;
    refundTowerAtPad(padIndex);
  });

  towerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectTowerType(btn.dataset.type);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    heldKeys.add(key);

    if (key === '1') selectTowerType('pulse');
    else if (key === '2') selectTowerType('frost');
    else if (key === '3') selectTowerType('mortar');
    else if (key === 'r') startGame();
    else if (key === 'arrowright' || key === 'arrowdown' || key === 'd' || key === 's') {
      focusedPadIndex = (focusedPadIndex + 1) % PADS.length;
    } else if (key === 'arrowleft' || key === 'arrowup' || key === 'a' || key === 'w') {
      focusedPadIndex = (focusedPadIndex - 1 + PADS.length) % PADS.length;
    } else if (key === ' ' || key === 'enter') {
      if (state === 'running') {
        e.preventDefault();
        placeTowerAtPad(focusedPadIndex);
      } else {
        e.preventDefault();
        startGame();
      }
    } else if (key === 'x' || key === 'backspace') {
      e.preventDefault();
      refundTowerAtPad(focusedPadIndex);
    }
  });

  window.addEventListener('keyup', (e) => {
    heldKeys.delete(e.key.toLowerCase());
  });

  window.addEventListener('blur', () => {
    heldKeys.clear();
  });

  if (muteBtn) muteBtn.addEventListener('click', toggleMute);
  if (menuBtn) menuBtn.addEventListener('click', openMenu);
  levelBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lvl = Number(btn.dataset.level);
      if (lvl <= unlockedLevel) {
        currentLevel = lvl;
        startGame();
      }
    });
  });
  startBtn.addEventListener('click', startGame);
  retryBtn.addEventListener('click', startGame);
  overlayBtn.addEventListener('click', () => {
    if (state === 'victory' && currentLevel === TOTAL_LEVELS) {
      currentLevel = 1;
    }
    startGame();
  });
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentLevel < unlockedLevel && currentLevel < TOTAL_LEVELS) {
        currentLevel += 1;
      }
      startGame();
    });
  }

  // Initial render before Start is clicked
  render();
  rafId = requestAnimationFrame(loop);
  lastTime = performance.now();
})();
