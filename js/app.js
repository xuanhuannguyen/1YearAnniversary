(() => {
  "use strict";

  let currentLightboxIndex = 0;

  // ==================== 1. Hydrate Couple Info & Simple Letter ====================
  function hydrateContent() {
    const p1 = COUPLE_CONFIG.partnerOne;
    const p2 = COUPLE_CONFIG.partnerTwo;

    document.getElementById("brand-names").textContent = `${p1.name} & ${p2.name}`;
    document.getElementById("love-start-display").textContent = COUPLE_CONFIG.startDateDisplay;

    const p1Avatar = document.getElementById("p1-avatar");
    const p2Avatar = document.getElementById("p2-avatar");
    if (p1Avatar && p1.avatar) {
      p1Avatar.src = p1.avatar;
      p1Avatar.alt = p1.name;
    }
    if (p2Avatar && p2.avatar) {
      p2Avatar.src = p2.avatar;
      p2Avatar.alt = p2.name;
    }

    document.getElementById("couple-heading").textContent = `${p1.name} & ${p2.name}`;
    document.getElementById("letter-date-label").textContent = LOVE_LETTER.dateLabel;

    const paragraphsWrap = document.getElementById("letter-paragraphs");
    paragraphsWrap.innerHTML = LOVE_LETTER.paragraphs.map((text) => `<p>${text}</p>`).join("");
  }

  // ==================== 2. Real-time Love Counter (06/12/2025 -> Now) ====================
  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function updateLoveCounter() {
    const start = new Date(COUPLE_CONFIG.startDate);
    const now = new Date();
    if (Number.isNaN(start.getTime())) return;

    const diffMs = Math.max(0, now - start);
    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();
    let hours = now.getHours() - start.getHours();
    let minutes = now.getMinutes() - start.getMinutes();
    let seconds = now.getSeconds() - start.getSeconds();

    if (seconds < 0) {
      seconds += 60;
      minutes -= 1;
    }
    if (minutes < 0) {
      minutes += 60;
      hours -= 1;
    }
    if (hours < 0) {
      hours += 24;
      days -= 1;
    }
    if (days < 0) {
      const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += prevMonthDays;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    document.getElementById("total-days-count").textContent = totalDays.toLocaleString("vi-VN");
    document.getElementById("count-years").textContent = Math.max(0, years);
    document.getElementById("count-months").textContent = Math.max(0, months);
    document.getElementById("count-days").textContent = Math.max(0, days);
    document.getElementById("count-hours").textContent = pad2(hours);
    document.getElementById("count-minutes").textContent = pad2(minutes);
    document.getElementById("count-seconds").textContent = pad2(seconds);
  }

  // ==================== 3. Ambient Floating Particles ====================
  function createParticles() {
    const container = document.getElementById("floating-particles");
    const symbols = ["🐾", "🥕", "🩷", "🩵", "✨"];
    const count = window.innerWidth < 640 ? 12 : 20;

    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("span");
      el.className = "particle";
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${(i * 97) % 100}%`;
      el.style.fontSize = `${12 + (i % 4) * 4}px`;
      el.style.animationDuration = `${12 + (i % 7) * 2.5}s`;
      el.style.animationDelay = `${-(i * 1.4)}s`;
      container.appendChild(el);
    }
  }

  // ==================== 4. Surrounding Running Photos & Side Polaroids ====================
  function buildPolaroidMarkup(memory, className) {
    return `
      <article class="${className}" data-memory-id="${memory.id}" tabindex="0" role="button" aria-label="Xem ảnh kỷ niệm ${memory.id}">
        <img src="${memory.thumb || memory.image}" alt="Kỷ niệm ${memory.id}" />
      </article>
    `;
  }

  function renderSurroundingPhotos() {
    const topTrack = document.getElementById("marquee-top");
    const bottomTrack = document.getElementById("marquee-bottom");
    const leftCol = document.getElementById("float-left");
    const rightCol = document.getElementById("float-right");

    const topItems = MEMORIES.slice(0, 7);
    const bottomItems = MEMORIES.slice(6);

    // Duplicate once for seamless infinite CSS loop
    topTrack.innerHTML = [...topItems, ...topItems].map((m) => buildPolaroidMarkup(m, "running-polaroid")).join("");
    bottomTrack.innerHTML = [...bottomItems, ...bottomItems].map((m) => buildPolaroidMarkup(m, "running-polaroid")).join("");

    const leftIds = [2, 6, 10];
    const rightIds = [3, 8, 13];
    leftCol.innerHTML = leftIds
      .map((id) => MEMORIES.find((m) => m.id === id))
      .filter(Boolean)
      .map((m) => buildPolaroidMarkup(m, "float-polaroid"))
      .join("");
    rightCol.innerHTML = rightIds
      .map((id) => MEMORIES.find((m) => m.id === id))
      .filter(Boolean)
      .map((m) => buildPolaroidMarkup(m, "float-polaroid"))
      .join("");

    const stage = document.querySelector(".canvas-stage");
    stage.addEventListener("click", (e) => {
      const card = e.target.closest("[data-memory-id]");
      if (!card) return;
      openLightboxById(Number(card.dataset.memoryId));
    });

    stage.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = e.target.closest("[data-memory-id]");
      if (!card) return;
      e.preventDefault();
      openLightboxById(Number(card.dataset.memoryId));
    });
  }

  // ==================== 5. Touch-Friendly Lightbox ====================
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbStory = document.getElementById("lightbox-story");
  const lbCounter = document.getElementById("lightbox-counter");

  function renderLightbox() {
    const item = MEMORIES[currentLightboxIndex];
    if (!item) return;
    lbImg.src = item.image;
    lbImg.alt = item.story;
    lbStory.textContent = item.story;
    lbCounter.textContent = `${currentLightboxIndex + 1} / ${MEMORIES.length}`;
  }

  function openLightboxById(id) {
    const idx = MEMORIES.findIndex((m) => m.id === id);
    currentLightboxIndex = idx >= 0 ? idx : 0;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    currentLightboxIndex = (currentLightboxIndex + delta + MEMORIES.length) % MEMORIES.length;
    renderLightbox();
  }

  function setupLightbox() {
    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    document.querySelector("[data-close-lightbox]").addEventListener("click", closeLightbox);
    document.getElementById("lightbox-prev").addEventListener("click", () => stepLightbox(-1));
    document.getElementById("lightbox-next").addEventListener("click", () => stepLightbox(1));

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    let startX = 0;
    let startY = 0;
    const stage = document.getElementById("lightbox-stage");
    stage.addEventListener(
      "touchstart",
      (e) => {
        startX = e.changedTouches[0].clientX;
        startY = e.changedTouches[0].clientY;
      },
      { passive: true }
    );
    stage.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );
  }

  // ==================== 6. Romantic Love Music (Felt Piano + Warm Strings + Reverb) ====================
  function createLoveMusicEngine() {
    const btn = document.getElementById("music-toggle");
    const label = document.getElementById("music-label");
    const audioEl = document.getElementById("bg-audio");

    let useCustomAudio = Boolean(COUPLE_CONFIG.musicUrl);
    if (useCustomAudio && audioEl) {
      audioEl.src = COUPLE_CONFIG.musicUrl;
      audioEl.playsInline = true;
      audioEl.volume = 0.68;
      audioEl.addEventListener("error", () => {
        useCustomAudio = false;
      });
    }

    let audioCtx = null;
    let masterGain = null;
    let reverbNode = null;
    let isPlaying = false;
    let loopTimer = null;
    let barIndex = 0;

    // Romantic Ballad in C major (C -> G/B -> Am7 -> Em7 -> Fmaj7 -> C/E -> Dm7 -> Gsus4/G)
    // Rich warm chord voicings + singing right-hand melody
    const PROGRESSION = [
      {
        bass: 130.81, // C3
        pad: [261.63, 329.63, 392.0, 493.88], // Cmaj7
        melody: [
          [0, 659.25, 0.22],
          [0.45, 587.33, 0.16],
          [0.9, 523.25, 0.22],
          [1.35, 392.0, 0.16],
          [1.8, 523.25, 0.2],
        ],
      },
      {
        bass: 123.47, // B2
        pad: [246.94, 293.66, 392.0, 493.88], // G/B
        melody: [
          [0, 587.33, 0.22],
          [0.45, 659.25, 0.18],
          [0.9, 587.33, 0.2],
          [1.35, 493.88, 0.16],
          [1.8, 392.0, 0.16],
        ],
      },
      {
        bass: 110.0, // A2
        pad: [220.0, 261.63, 329.63, 392.0], // Am7
        melody: [
          [0, 523.25, 0.22],
          [0.45, 493.88, 0.16],
          [0.9, 440.0, 0.2],
          [1.35, 523.25, 0.18],
          [1.8, 659.25, 0.22],
        ],
      },
      {
        bass: 82.41, // E2
        pad: [196.0, 246.94, 293.66, 392.0], // Em7
        melody: [
          [0, 587.33, 0.2],
          [0.45, 523.25, 0.16],
          [0.9, 493.88, 0.22],
          [1.4, 392.0, 0.16],
          [1.85, 440.0, 0.16],
        ],
      },
      {
        bass: 87.31, // F2
        pad: [220.0, 261.63, 329.63, 440.0], // Fmaj7
        melody: [
          [0, 523.25, 0.24],
          [0.45, 587.33, 0.18],
          [0.9, 659.25, 0.24],
          [1.35, 523.25, 0.18],
          [1.8, 440.0, 0.18],
        ],
      },
      {
        bass: 98.0, // G2
        pad: [246.94, 293.66, 349.23, 440.0], // G9sus4
        melody: [
          [0, 587.33, 0.22],
          [0.5, 523.25, 0.18],
          [1.0, 493.88, 0.2],
          [1.5, 523.25, 0.22],
          [1.9, 587.33, 0.18],
        ],
      },
    ];

    function buildImpulseReverb(ctx) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * 2.2);
      const impulse = ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch += 1) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i += 1) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.8);
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = impulse;
      return convolver;
    }

    function ensureAudioGraph() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!audioCtx) {
        audioCtx = new AudioCtx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.55;

        const lowpass = audioCtx.createBiquadFilter();
        lowpass.type = "lowpass";
        lowpass.frequency.value = 2600;

        reverbNode = buildImpulseReverb(audioCtx);
        const wetGain = audioCtx.createGain();
        wetGain.gain.value = 0.34;

        lowpass.connect(masterGain);
        lowpass.connect(reverbNode);
        reverbNode.connect(wetGain);
        wetGain.connect(masterGain);
        masterGain.connect(audioCtx.destination);
        audioCtx._toneBus = lowpass;
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return true;
    }

    function playFeltPianoNote(freq, startTime, duration, velocity) {
      if (!audioCtx || !audioCtx._toneBus) return;
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, startTime);

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const overtoneGain = audioCtx.createGain();
      overtoneGain.gain.value = 0.16;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(velocity, startTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(gain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(audioCtx._toneBus);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.05);
      osc2.stop(startTime + duration + 0.05);
    }

    function playWarmPadChord(freqs, bassFreq, startTime, barDuration) {
      if (!audioCtx || !audioCtx._toneBus) return;

      // Soft warm bass root
      const bassOsc = audioCtx.createOscillator();
      const bassGain = audioCtx.createGain();
      bassOsc.type = "sine";
      bassOsc.frequency.setValueAtTime(bassFreq, startTime);
      bassGain.gain.setValueAtTime(0.0001, startTime);
      bassGain.gain.linearRampToValueAtTime(0.11, startTime + 0.35);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, startTime + barDuration + 0.3);
      bassOsc.connect(bassGain);
      bassGain.connect(audioCtx._toneBus);
      bassOsc.start(startTime);
      bassOsc.stop(startTime + barDuration + 0.35);

      // Lush detuned strings pad
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const padGain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, startTime);
        osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, startTime);

        padGain.gain.setValueAtTime(0.0001, startTime);
        padGain.gain.linearRampToValueAtTime(0.035, startTime + 0.65);
        padGain.gain.exponentialRampToValueAtTime(0.0001, startTime + barDuration + 0.35);

        osc.connect(padGain);
        padGain.connect(audioCtx._toneBus);
        osc.start(startTime);
        osc.stop(startTime + barDuration + 0.4);
      });
    }

    function scheduleBar() {
      if (!isPlaying || !audioCtx) return;
      const bar = PROGRESSION[barIndex % PROGRESSION.length];
      barIndex += 1;

      const now = audioCtx.currentTime + 0.04;
      const barDuration = 2.4;

      playWarmPadChord(bar.pad, bar.bass, now, barDuration);

      // Gentle broken piano accompaniment
      bar.pad.forEach((noteFreq, i) => {
        playFeltPianoNote(noteFreq, now + i * 0.28, 1.4, 0.075);
      });

      // Expressive top melody
      bar.melody.forEach(([offset, freq, vel]) => {
        playFeltPianoNote(freq, now + offset, 1.9, vel * 0.42);
      });
    }

    function setPlayingUI(playing) {
      isPlaying = playing;
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
      label.textContent = playing ? `♪ ${COUPLE_CONFIG.musicTitle}` : "Nhạc tình yêu";
    }

    function start() {
      if (isPlaying) return;

      if (useCustomAudio && audioEl) {
        audioEl
          .play()
          .then(() => setPlayingUI(true))
          .catch(() => {
            setPlayingUI(false);
          });
        return;
      }

      if (!ensureAudioGraph()) return;
      setPlayingUI(true);
      scheduleBar();
      loopTimer = setInterval(scheduleBar, 2400);
    }

    function stop() {
      if (useCustomAudio && audioEl) {
        audioEl.pause();
      }
      clearInterval(loopTimer);
      loopTimer = null;
      setPlayingUI(false);
    }

    btn.addEventListener("click", () => {
      if (isPlaying) {
        stop();
      } else {
        start();
      }
    });

    return { start, stop };
  }

  // ==================== 7. 6-Digit Passcode Lock (061225) ====================
  function setupPasscodeLock(musicEngine, snowEngine) {
    const lockScreen = document.getElementById("pin-lock-screen");
    if (!lockScreen) return;

    const targetCode = String(COUPLE_CONFIG.passcode || "061225");
    const dotsWrap = document.getElementById("pin-dots");
    const dots = [...dotsWrap.querySelectorAll(".pin-dot")];
    const statusEl = document.getElementById("pin-status");
    const lockP1 = document.getElementById("lock-p1-avatar");
    const lockP2 = document.getElementById("lock-p2-avatar");
    if (lockP1 && COUPLE_CONFIG.partnerOne.avatar) {
      lockP1.src = COUPLE_CONFIG.partnerOne.avatar;
      lockP1.alt = COUPLE_CONFIG.partnerOne.name;
    }
    if (lockP2 && COUPLE_CONFIG.partnerTwo.avatar) {
      lockP2.src = COUPLE_CONFIG.partnerTwo.avatar;
      lockP2.alt = COUPLE_CONFIG.partnerTwo.name;
    }

    let entered = "";
    let isChecking = false;
    let isUnlocked = false;

    function syncDots() {
      dots.forEach((dot, idx) => {
        dot.classList.toggle("filled", idx < entered.length);
      });
    }

    function resetInput() {
      entered = "";
      syncDots();
    }

    function handleDigit(digit) {
      if (isUnlocked || isChecking || entered.length >= targetCode.length) return;
      entered += digit;
      syncDots();

      if (entered.length === targetCode.length) {
        isChecking = true;
        if (entered === targetCode) {
          isUnlocked = true;
          statusEl.className = "pin-status success";
          statusEl.textContent = "Đúng rồi! Đang mở hộp ký ức... 🩷🩵";

          // Start love music and snowfall immediately on unlock
          if (musicEngine) {
            musicEngine.start();
          }
          if (snowEngine) {
            snowEngine.start();
          }

          setTimeout(() => {
            document.body.classList.remove("is-locked");
            lockScreen.classList.add("is-unlocked");
            setTimeout(() => {
              lockScreen.classList.add("is-hidden");
            }, 460);
          }, 260);
        } else {
          statusEl.className = "pin-status error";
          statusEl.textContent = "Sai mật mã rồi nè, thử lại nha 💭";
          dotsWrap.classList.remove("shake");
          void dotsWrap.offsetWidth;
          dotsWrap.classList.add("shake");
          setTimeout(() => {
            resetInput();
            isChecking = false;
          }, 420);
        }
      } else {
        statusEl.className = "pin-status";
        statusEl.textContent = "Iu nhập mật khẩu sai thử xem, nghĩ kĩ trước khi nhập nghe 😜";
      }
    }

    function handleBackspace() {
      if (isUnlocked || isChecking || !entered.length) return;
      entered = entered.slice(0, -1);
      syncDots();
    }

    lockScreen.querySelector(".pin-keypad").addEventListener("click", (e) => {
      const btn = e.target.closest(".pin-key");
      if (!btn) return;
      if (btn.dataset.digit !== undefined) {
        handleDigit(btn.dataset.digit);
      } else if (btn.dataset.action === "backspace") {
        handleBackspace();
      } else if (btn.dataset.action === "clear") {
        if (!isUnlocked && !isChecking) resetInput();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (isUnlocked) return;
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Escape") {
        if (!isChecking) resetInput();
      }
    });
  }

  // ==================== 8. Snowfall Effect (Post-Unlock) ====================
  function createSnowfall() {
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) return { start() {} };

    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;
    let started = false;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initFlakes() {
      const count = width < 640 ? 40 : 68;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.8 + Math.random() * 3.8,
        speedY: 0.65 + Math.random() * 1.25,
        swayAmp: 0.35 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.5,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += 0.018;
        f.y += f.speedY;
        f.x += Math.sin(f.phase) * f.swayAmp;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.shadowColor = "rgba(186, 230, 253, 0.85)";
        ctx.shadowBlur = 6;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (started || reducedMotion) return;
      started = true;
      resize();
      initFlakes();
      canvas.classList.add("is-active");
      window.addEventListener("resize", resize);
      rafId = requestAnimationFrame(draw);
    }

    return { start };
  }

  // ==================== 9. Interactive 3D Mascots ====================
  function setupMascots() {
    const emojis = {
      judy: ["🩷", "🐰", "❄️", "✨"],
      nick: ["🩵", "🦊", "❄️", "✨"],
      hug: ["🩷", "🩵", "❄️", "🫂", "❤️"],
    };

    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-mascot]");
      if (!target) return;
      const type = target.dataset.mascot;
      const pool = emojis[type] || ["🩷", "🩵"];
      const rect = target.getBoundingClientRect();
      const burstCount = type === "hug" ? 3 : 1;

      for (let i = 0; i < burstCount; i += 1) {
        const pop = document.createElement("span");
        pop.className = "mascot-pop-emoji";
        pop.textContent = pool[Math.floor(Math.random() * pool.length)];
        pop.style.left = `${rect.left + rect.width / 2 + (i - (burstCount - 1) / 2) * 24}px`;
        pop.style.top = `${rect.top + 8}px`;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 920);
      }
    });
  }

  // ==================== Init ====================
  document.addEventListener("DOMContentLoaded", () => {
    hydrateContent();
    updateLoveCounter();
    setInterval(updateLoveCounter, 1000);
    createParticles();
    renderSurroundingPhotos();
    setupLightbox();
    setupMascots();
    const musicEngine = createLoveMusicEngine();
    const snowEngine = createSnowfall();
    setupPasscodeLock(musicEngine, snowEngine);
  });
})();
