/**
 * VORTEX KANJI — Kyoto Editorial Minimalist Focus Timer,
 * Zero-Dependency Procedural Web Audio Soundscape Mixer & Task OS
 */

(function () {
  'use strict';

  /* ========================================================================
     CONSTANTS & STORAGE KEYS
     ======================================================================== */
  const STORAGE_TASKS = 'vortex_kanji_tasks_v1';
  const STORAGE_SESSIONS = 'vortex_kanji_sessions_v1';
  const STORAGE_AUDIO = 'vortex_kanji_audio_v1';
  const BASE_TITLE = 'Vortex Kanji — Kyoto Editorial Focus OS';

  const MODES = {
    focus: {
      id: 'focus',
      label: 'Focus',
      kanji: '集中',
      seconds: 25 * 60,
      isFocusBlock: true,
    },
    deep: {
      id: 'deep',
      label: 'Deep Work',
      kanji: '深淵',
      seconds: 50 * 60,
      isFocusBlock: true,
    },
    rest: {
      id: 'rest',
      label: 'Rest',
      kanji: '休息',
      seconds: 5 * 60,
      isFocusBlock: false,
    },
  };

  const MAXIMS = [
    '“One breath, one stroke — stillness sharpens the edge of attention.”',
    '“Do not hurry the ink; let clarity settle across the page.”',
    '“Quiet repetition builds monuments louder than haste.”',
    '“Return to the single task in front of your hands.”',
  ];

  const AUDIO_PRESETS = {
    kyoto: { rain: 62, brown: 24, drone: 18 },
    sumi: { rain: 15, brown: 68, drone: 12 },
    shrine: { rain: 34, brown: 22, drone: 56 },
    silence: { rain: 0, brown: 0, drone: 0 },
  };

  /* ========================================================================
     DOM REFERENCES
     ======================================================================== */
  const todayDateEl = document.getElementById('today-date');
  const sessionsCountEl = document.getElementById('sessions-count');
  const sessionPipsEl = document.getElementById('session-pips');
  const focusMinutesEl = document.getElementById('focus-minutes');

  const modeBtns = Array.from(document.querySelectorAll('.mode-btn'));
  const kanjiWatermarkEl = document.getElementById('kanji-watermark');
  const dialTicksEl = document.getElementById('dial-ticks');
  const dialProgressEl = document.getElementById('dial-progress');
  const dialBeadEl = document.getElementById('dial-bead');
  const timerStateEl = document.getElementById('timer-state-label');
  const timerDisplayEl = document.getElementById('timer-display');
  const activeIntentEl = document.getElementById('active-intent');
  const activeIntentTextEl = document.getElementById('active-intent-text');
  const btnToggleTimer = document.getElementById('btn-toggle-timer');
  const timerBtnLabelEl = document.getElementById('timer-btn-label');
  const btnResetTimer = document.getElementById('btn-reset-timer');
  const btnChimeTest = document.getElementById('btn-chime-test');
  const zenMaximEl = document.getElementById('zen-maxim');

  const btnAudioMaster = document.getElementById('btn-audio-master');
  const audioMasterLabelEl = document.getElementById('audio-master-label');
  const audioBarsEl = document.getElementById('audio-bars');
  const volRain = document.getElementById('vol-rain');
  const volBrown = document.getElementById('vol-brown');
  const volDrone = document.getElementById('vol-drone');
  const outRain = document.getElementById('out-rain');
  const outBrown = document.getElementById('out-brown');
  const outDrone = document.getElementById('out-drone');
  const presetBtns = Array.from(document.querySelectorAll('.preset-chip'));

  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const prioBtns = Array.from(document.querySelectorAll('.prio-btn'));
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const btnClearDone = document.getElementById('btn-clear-done');
  const taskListEl = document.getElementById('task-list');
  const taskEmptyEl = document.getElementById('task-empty');
  const tasksProgressEl = document.getElementById('tasks-progress');
  const noticeBannerEl = document.getElementById('notice-banner');

  /* ========================================================================
     UTILITIES
     ======================================================================== */
  let noticeTimer = null;
  function showNotice(msg) {
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeBannerEl.textContent = msg;
    noticeBannerEl.hidden = false;
    noticeTimer = setTimeout(() => {
      noticeBannerEl.hidden = true;
    }, 2800);
  }

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatClock(totalSeconds) {
    const safe = Math.max(0, Math.ceil(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatHeaderDate() {
    const now = new Date();
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const dayNum = String(now.getDate()).padStart(2, '0');
    todayDateEl.textContent = `${days[now.getDay()]} · ${months[now.getMonth()]} ${dayNum}`;
  }

  /* ========================================================================
     SVG DIAL GEOMETRY (60 HOROLOGICAL TICKS + PROGRESS ARC)
     ======================================================================== */
  const DIAL_RADIUS = 132;
  const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

  function buildDialTicks() {
    const ns = 'http://www.w3.org/2000/svg';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 60; i++) {
      const isMajor = i % 5 === 0;
      const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const innerR = isMajor ? 140 : 144;
      const outerR = 150;
      const x1 = 160 + innerR * Math.cos(angle);
      const y1 = 160 + innerR * Math.sin(angle);
      const x2 = 160 + outerR * Math.cos(angle);
      const y2 = 160 + outerR * Math.sin(angle);

      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', x1.toFixed(2));
      line.setAttribute('y1', y1.toFixed(2));
      line.setAttribute('x2', x2.toFixed(2));
      line.setAttribute('y2', y2.toFixed(2));
      if (isMajor) line.setAttribute('class', 'major');
      frag.appendChild(line);
    }
    dialTicksEl.appendChild(frag);
    dialProgressEl.style.strokeDasharray = `${DIAL_CIRCUMFERENCE.toFixed(2)}`;
    dialProgressEl.style.strokeDashoffset = '0';
  }

  function updateDialVisual(remainingSec, totalSec) {
    const frac = Math.max(0, Math.min(1, remainingSec / Math.max(1, totalSec)));
    const offset = DIAL_CIRCUMFERENCE * (1 - frac);
    dialProgressEl.style.strokeDashoffset = offset.toFixed(2);

    // Leading bead tracks the remaining arc tip cleanly around the ring
    const angle = -Math.PI / 2 + frac * Math.PI * 2;
    const bx = 160 + DIAL_RADIUS * Math.cos(angle);
    const by = 160 + DIAL_RADIUS * Math.sin(angle);
    dialBeadEl.setAttribute('cx', bx.toFixed(2));
    dialBeadEl.setAttribute('cy', by.toFixed(2));
  }

  /* ========================================================================
     DAILY COMPLETED FOCUS SESSIONS COUNTER (localStorage)
     ======================================================================== */
  function loadSessionStats() {
    const today = getTodayKey();
    try {
      const raw = localStorage.getItem(STORAGE_SESSIONS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.date === today) {
          return {
            date: today,
            count: Number(parsed.count) || 0,
            minutes: Number(parsed.minutes) || 0,
          };
        }
      }
    } catch (_err) {
      // Ignore storage access errors
    }
    return { date: today, count: 0, minutes: 0 };
  }

  let sessionStats = loadSessionStats();

  function saveSessionStats() {
    try {
      localStorage.setItem(STORAGE_SESSIONS, JSON.stringify(sessionStats));
    } catch (_err) {
      // Ignore quota errors
    }
  }

  function renderSessionStats() {
    sessionsCountEl.textContent = String(sessionStats.count).padStart(2, '0');
    focusMinutesEl.textContent = `${sessionStats.minutes}m`;

    // Render up to 8 refined vermilion tally pips
    const pipCount = Math.max(4, Math.min(8, sessionStats.count + 1));
    sessionPipsEl.innerHTML = '';
    for (let i = 0; i < pipCount; i++) {
      const pip = document.createElement('span');
      pip.className = 'session-pip' + (i < sessionStats.count ? ' filled' : '');
      sessionPipsEl.appendChild(pip);
    }
  }

  function recordCompletedSession(modeObj) {
    if (!modeObj.isFocusBlock) return;
    const today = getTodayKey();
    if (sessionStats.date !== today) {
      sessionStats = { date: today, count: 0, minutes: 0 };
    }
    sessionStats.count += 1;
    sessionStats.minutes += Math.round(modeObj.seconds / 60);
    saveSessionStats();
    renderSessionStats();
  }

  /* ========================================================================
     ZERO-DEPENDENCY PROCEDURAL WEB AUDIO SOUNDSCAPE ENGINE
     Channels: Warm Rain (Pink Noise), Brown Noise, Midnight Drone (Harmonic Chord)
     Plus Synthesized Kyoto Singing Bowl Chime
     ======================================================================== */
  const audio = {
    ctx: null,
    isActive: false,
    built: false,
    masterGain: null,
    rainGain: null,
    brownGain: null,
    droneGain: null,
    levels: { rain: 45, brown: 30, drone: 25 },
  };

  function loadAudioLevels() {
    try {
      const raw = localStorage.getItem(STORAGE_AUDIO);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.rain === 'number') {
          audio.levels = {
            rain: Math.max(0, Math.min(100, parsed.rain)),
            brown: Math.max(0, Math.min(100, parsed.brown)),
            drone: Math.max(0, Math.min(100, parsed.drone)),
          };
        }
      }
    } catch (_err) {
      // Fallback to defaults
    }
  }

  function saveAudioLevels() {
    try {
      localStorage.setItem(STORAGE_AUDIO, JSON.stringify(audio.levels));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function ensureAudioContext() {
    if (!audio.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      audio.ctx = new AudioCtx();
    }
    if (audio.ctx.state === 'suspended') {
      audio.ctx.resume().catch(() => {});
    }
    return audio.ctx;
  }

  function buildProceduralSoundscape() {
    const ctx = ensureAudioContext();
    if (!ctx || audio.built) return;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    audio.masterGain = master;

    // 1. WARM RAIN — Paul Kellet pink noise loop shaped with soft bandpass + warm lowpass + LFO breath
    const rainLen = ctx.sampleRate * 4;
    const pinkBuf = ctx.createBuffer(2, rainLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = pinkBuf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < rainLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.048;
        b6 = white * 0.115926;
      }
      // Subtle crossfade ends for seamless looping
      const fade = 512;
      for (let i = 0; i < fade; i++) {
        const w = i / fade;
        data[i] = data[i] * w + data[rainLen - fade + i] * (1 - w);
      }
    }

    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = pinkBuf;
    rainSrc.loop = true;

    const rainHighpass = ctx.createBiquadFilter();
    rainHighpass.type = 'highpass';
    rainHighpass.frequency.value = 340;

    const rainLowpass = ctx.createBiquadFilter();
    rainLowpass.type = 'lowpass';
    rainLowpass.frequency.value = 2200;
    rainLowpass.Q.value = 0.65;

    // Gentle rainfall intensity drift LFO
    const rainLfo = ctx.createOscillator();
    rainLfo.type = 'sine';
    rainLfo.frequency.value = 0.11;
    const rainLfoDepth = ctx.createGain();
    rainLfoDepth.gain.value = 420;
    rainLfo.connect(rainLfoDepth);
    rainLfoDepth.connect(rainLowpass.frequency);

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;

    rainSrc.connect(rainHighpass);
    rainHighpass.connect(rainLowpass);
    rainLowpass.connect(rainGain);
    rainGain.connect(master);

    rainSrc.start();
    rainLfo.start();
    audio.rainGain = rainGain;

    // 2. BROWN NOISE — Deep grounding Brownian acoustic hum
    const brownLen = ctx.sampleRate * 4;
    const brownBuf = ctx.createBuffer(2, brownLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = brownBuf.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < brownLen; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.4;
      }
      const fade = 512;
      for (let i = 0; i < fade; i++) {
        const w = i / fade;
        data[i] = data[i] * w + data[brownLen - fade + i] * (1 - w);
      }
    }

    const brownSrc = ctx.createBufferSource();
    brownSrc.buffer = brownBuf;
    brownSrc.loop = true;

    const brownFilter = ctx.createBiquadFilter();
    brownFilter.type = 'lowpass';
    brownFilter.frequency.value = 260;

    const brownGain = ctx.createGain();
    brownGain.gain.value = 0;

    brownSrc.connect(brownFilter);
    brownFilter.connect(brownGain);
    brownGain.connect(master);
    brownSrc.start();
    audio.brownGain = brownGain;

    // 3. MIDNIGHT DRONE — Soft detuned harmonic sine chord (D2, A2, E3, F#3)
    const droneBus = ctx.createGain();
    droneBus.gain.value = 0;

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 480;
    droneFilter.Q.value = 0.8;

    const droneLfo = ctx.createOscillator();
    droneLfo.type = 'sine';
    droneLfo.frequency.value = 0.07;
    const droneLfoGain = ctx.createGain();
    droneLfoGain.gain.value = 160;
    droneLfo.connect(droneLfoGain);
    droneLfoGain.connect(droneFilter.frequency);

    const chordVoices = [
      { freq: 73.42, gain: 0.34 },   // D2 root
      { freq: 73.76, gain: 0.22 },   // D2 subtle warm beating
      { freq: 110.0, gain: 0.24 },   // A2 fifth
      { freq: 164.81, gain: 0.14 },  // E3 ninth
      { freq: 185.0, gain: 0.09 },   // F#3 luminous shimmer
    ];

    chordVoices.forEach((v) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = v.freq;
      const g = ctx.createGain();
      g.gain.value = v.gain * 0.22;
      osc.connect(g);
      g.connect(droneFilter);
      osc.start();
    });

    droneFilter.connect(droneBus);
    droneBus.connect(master);
    droneLfo.start();
    audio.droneGain = droneBus;

    audio.built = true;
    applyChannelGains();
  }

  function applyChannelGains() {
    if (!audio.built || !audio.ctx) return;
    const now = audio.ctx.currentTime;
    const rainAmt = (audio.levels.rain / 100) * 0.65;
    const brownAmt = (audio.levels.brown / 100) * 0.55;
    const droneAmt = (audio.levels.drone / 100) * 0.58;

    audio.rainGain.gain.setTargetAtTime(rainAmt, now, 0.08);
    audio.brownGain.gain.setTargetAtTime(brownAmt, now, 0.08);
    audio.droneGain.gain.setTargetAtTime(droneAmt, now, 0.12);

    const hasSignal = audio.isActive && (audio.levels.rain + audio.levels.brown + audio.levels.drone > 0);
    audio.masterGain.gain.setTargetAtTime(hasSignal ? 0.9 : 0.0001, now, 0.16);
    audioBarsEl.classList.toggle('active', hasSignal);
  }

  function setAudioActive(active) {
    audio.isActive = active;
    if (active) {
      buildProceduralSoundscape();
      ensureAudioContext();
    }
    btnAudioMaster.classList.toggle('active', active);
    btnAudioMaster.setAttribute('aria-pressed', String(active));
    audioMasterLabelEl.textContent = active ? 'Playing' : 'Audio Off';
    applyChannelGains();
  }

  function syncAudioSlidersUI() {
    volRain.value = String(audio.levels.rain);
    volBrown.value = String(audio.levels.brown);
    volDrone.value = String(audio.levels.drone);
    outRain.textContent = `${audio.levels.rain}%`;
    outBrown.textContent = `${audio.levels.brown}%`;
    outDrone.textContent = `${audio.levels.drone}%`;
  }

  // Synthesized Kyoto Temple Singing Bowl Chime
  function playTempleBell() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const partials = [
      { freq: 392.0, amp: 0.14, decay: 3.4 },
      { freq: 785.5, amp: 0.06, decay: 2.5 },
      { freq: 1178.0, amp: 0.032, decay: 1.8 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.1);
    });
  }

  /* ========================================================================
     FOCUS TIMER ENGINE (DRIFT-FREE WALL CLOCK + LIVE TAB TITLE)
     ======================================================================== */
  const timer = {
    modeKey: 'focus',
    totalSec: MODES.focus.seconds,
    remainingSec: MODES.focus.seconds,
    isRunning: false,
    endTimestamp: 0,
    intervalId: null,
  };

  function updateDocumentTitle() {
    if (timer.isRunning) {
      const mode = MODES[timer.modeKey];
      document.title = `${formatClock(timer.remainingSec)} · ${mode.kanji} ${mode.label} — Vortex Kanji`;
    } else {
      document.title = BASE_TITLE;
    }
  }

  function renderTimerUI() {
    timerDisplayEl.textContent = formatClock(timer.remainingSec);
    updateDialVisual(timer.remainingSec, timer.totalSec);
    updateDocumentTitle();
  }

  function setTimerMode(modeKey) {
    const mode = MODES[modeKey];
    if (!mode) return;
    pauseTimer(false);
    timer.modeKey = modeKey;
    timer.totalSec = mode.seconds;
    timer.remainingSec = mode.seconds;

    modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === modeKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    kanjiWatermarkEl.textContent = mode.kanji;
    timerStateEl.textContent = `STILLNESS · ${mode.label.toUpperCase()}`;
    timerStateEl.classList.remove('running');
    timerBtnLabelEl.textContent = mode.isFocusBlock ? 'Begin Focus' : 'Begin Rest';
    renderTimerUI();
  }

  function startTimer() {
    if (timer.isRunning) return;
    if (timer.remainingSec <= 0) {
      timer.remainingSec = timer.totalSec;
    }

    timer.isRunning = true;
    timer.endTimestamp = Date.now() + timer.remainingSec * 1000;
    timerStateEl.textContent = `${MODES[timer.modeKey].label.toUpperCase()} · IN FLOW`;
    timerStateEl.classList.add('running');
    timerBtnLabelEl.textContent = 'Pause';
    renderTimerUI();

    timer.intervalId = setInterval(() => {
      const leftMs = timer.endTimestamp - Date.now();
      if (leftMs <= 0) {
        completeTimerSession();
      } else {
        timer.remainingSec = leftMs / 1000;
        renderTimerUI();
      }
    }, 200);
  }

  function pauseTimer(showLabel = true) {
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
    if (timer.isRunning) {
      timer.remainingSec = Math.max(0, (timer.endTimestamp - Date.now()) / 1000);
    }
    timer.isRunning = false;
    timerStateEl.classList.remove('running');
    if (showLabel) {
      timerStateEl.textContent = 'PAUSED';
      timerBtnLabelEl.textContent = 'Resume';
    }
    renderTimerUI();
  }

  function resetTimer() {
    pauseTimer(false);
    const mode = MODES[timer.modeKey];
    timer.remainingSec = mode.seconds;
    timerStateEl.textContent = `STILLNESS · ${mode.label.toUpperCase()}`;
    timerBtnLabelEl.textContent = mode.isFocusBlock ? 'Begin Focus' : 'Begin Rest';
    renderTimerUI();
  }

  function completeTimerSession() {
    pauseTimer(false);
    timer.remainingSec = 0;
    const mode = MODES[timer.modeKey];
    timerStateEl.textContent = `${mode.label.toUpperCase()} · COMPLETE`;
    timerBtnLabelEl.textContent = 'Start Again';
    renderTimerUI();
    playTempleBell();

    if (mode.isFocusBlock) {
      recordCompletedSession(mode);
      showNotice(`${mode.kanji} ${mode.label} complete · Session recorded`);
    } else {
      showNotice('Rest complete · Ready to return to focus');
    }

    // Rotate subtle editorial maxim
    const nextMaxim = MAXIMS[Math.floor(Math.random() * MAXIMS.length)];
    zenMaximEl.textContent = nextMaxim;
  }

  /* ========================================================================
     FOCUS TASKS OS (localStorage-PERSISTED)
     ======================================================================== */
  const DEFAULT_TASKS = [
    {
      id: 'seed-1',
      title: 'Draft architectural outline for current milestone',
      priority: 'high',
      done: false,
    },
    {
      id: 'seed-2',
      title: 'Review pull requests with single-threaded focus',
      priority: 'normal',
      done: false,
    },
    {
      id: 'seed-3',
      title: 'Clear inbox & prepare tomorrow’s top intention',
      priority: 'low',
      done: true,
    },
  ];

  const taskState = {
    items: [],
    selectedPriority: 'normal',
    filter: 'all',
    pinnedId: null,
  };

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_TASKS);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          taskState.items = parsed;
          const firstActive = parsed.find((t) => !t.done);
          taskState.pinnedId = firstActive ? firstActive.id : null;
          return;
        }
      }
    } catch (_err) {
      // Fallback to curated starter tasks
    }
    taskState.items = DEFAULT_TASKS.map((t) => ({ ...t }));
    taskState.pinnedId = DEFAULT_TASKS[0].id;
    saveTasks();
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_TASKS, JSON.stringify(taskState.items));
    } catch (_err) {
      // Ignore quota issues
    }
  }

  function renderActiveIntent() {
    const pinned = taskState.items.find((t) => t.id === taskState.pinnedId && !t.done);
    if (pinned) {
      activeIntentEl.classList.add('pinned');
      activeIntentTextEl.textContent = pinned.title;
    } else {
      activeIntentEl.classList.remove('pinned');
      activeIntentTextEl.textContent = 'Click any task to pin focus intent';
    }
  }

  function renderTasks() {
    const doneCount = taskState.items.filter((t) => t.done).length;
    tasksProgressEl.textContent = `${doneCount} / ${taskState.items.length} DONE`;

    const visible = taskState.items.filter((t) => {
      if (taskState.filter === 'active') return !t.done;
      if (taskState.filter === 'done') return t.done;
      return true;
    });

    taskListEl.innerHTML = '';
    taskEmptyEl.hidden = visible.length > 0;

    const frag = document.createDocumentFragment();
    visible.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item'
        + (task.done ? ' completed' : '')
        + (task.id === taskState.pinnedId && !task.done ? ' pinned' : '');

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-check';
      checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', `Mark "${task.title}" complete`);
      checkbox.addEventListener('change', () => {
        task.done = checkbox.checked;
        if (task.done && taskState.pinnedId === task.id) {
          const next = taskState.items.find((x) => !x.done);
          taskState.pinnedId = next ? next.id : null;
        }
        saveTasks();
        renderTasks();
      });

      const bodyBtn = document.createElement('button');
      bodyBtn.type = 'button';
      bodyBtn.className = 'task-body';
      bodyBtn.textContent = task.title;
      bodyBtn.title = task.done ? task.title : 'Click to pin as active focus intent';
      bodyBtn.addEventListener('click', () => {
        if (task.done) return;
        taskState.pinnedId = taskState.pinnedId === task.id ? null : task.id;
        renderTasks();
      });

      const prioTag = document.createElement('span');
      prioTag.className = `prio-tag ${task.priority}`;
      prioTag.textContent = task.priority;

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-del';
      delBtn.textContent = '×';
      delBtn.setAttribute('aria-label', `Delete "${task.title}"`);
      delBtn.addEventListener('click', () => {
        taskState.items = taskState.items.filter((t) => t.id !== task.id);
        if (taskState.pinnedId === task.id) {
          const next = taskState.items.find((x) => !x.done);
          taskState.pinnedId = next ? next.id : null;
        }
        saveTasks();
        renderTasks();
      });

      li.append(checkbox, bodyBtn, prioTag, delBtn);
      frag.appendChild(li);
    });

    taskListEl.appendChild(frag);
    renderActiveIntent();
  }

  /* ========================================================================
     EVENT BINDINGS
     ======================================================================== */
  function bindEvents() {
    // Timer Mode Switching
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => setTimerMode(btn.dataset.mode));
    });

    btnToggleTimer.addEventListener('click', () => {
      if (timer.isRunning) pauseTimer(true);
      else startTimer();
    });

    btnResetTimer.addEventListener('click', resetTimer);
    btnChimeTest.addEventListener('click', () => {
      playTempleBell();
      showNotice('Kyoto temple bell preview');
    });

    // Audio Mixer
    btnAudioMaster.addEventListener('click', () => {
      setAudioActive(!audio.isActive);
    });

    const handleSlider = (key, inputEl, outputEl) => {
      inputEl.addEventListener('input', () => {
        const val = Number(inputEl.value);
        audio.levels[key] = val;
        outputEl.textContent = `${val}%`;
        saveAudioLevels();
        if (!audio.isActive && val > 0) {
          setAudioActive(true);
        } else {
          applyChannelGains();
        }
      });
    };

    handleSlider('rain', volRain, outRain);
    handleSlider('brown', volBrown, outBrown);
    handleSlider('drone', volDrone, outDrone);

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = AUDIO_PRESETS[btn.dataset.preset];
        if (!preset) return;
        audio.levels = { ...preset };
        syncAudioSlidersUI();
        saveAudioLevels();
        const isSilent = preset.rain + preset.brown + preset.drone === 0;
        setAudioActive(!isSilent);
        showNotice(`Soundscape preset: ${btn.textContent}`);
      });
    });

    // Priority Picker
    prioBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        taskState.selectedPriority = btn.dataset.priority;
        prioBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    // Task Submit
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = taskInput.value.trim();
      if (!title) return;
      const newTask = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        priority: taskState.selectedPriority,
        done: false,
      };
      taskState.items.unshift(newTask);
      if (!taskState.pinnedId) {
        taskState.pinnedId = newTask.id;
      }
      taskInput.value = '';
      saveTasks();
      renderTasks();
    });

    // Filter Buttons
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        taskState.filter = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderTasks();
      });
    });

    btnClearDone.addEventListener('click', () => {
      const before = taskState.items.length;
      taskState.items = taskState.items.filter((t) => !t.done);
      if (taskState.items.length !== before) {
        saveTasks();
        renderTasks();
        showNotice('Cleared completed intentions');
      }
    });

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape') e.target.blur();
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (timer.isRunning) pauseTimer(true);
        else startTimer();
      } else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        resetTimer();
      } else if (e.key === '1') {
        setTimerMode('focus');
      } else if (e.key === '2') {
        setTimerMode('deep');
      } else if (e.key === '3') {
        setTimerMode('rest');
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setAudioActive(!audio.isActive);
      }
    });
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  formatHeaderDate();
  buildDialTicks();
  loadAudioLevels();
  syncAudioSlidersUI();
  renderSessionStats();
  loadTasks();
  renderTasks();
  setTimerMode('focus');
  bindEvents();
})();
