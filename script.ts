// Web Audio API Synthesizer Context
let audioCtx: AudioContext | null = null;

function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Synthesize Jumpscare Screech Sound
function playJumpscareSound() {
  const soundEnabled = (document.getElementById('setting-sound') as HTMLInputElement)?.checked;
  if (!soundEnabled) return;

  try {
    initAudioContext();
    if (!audioCtx) return;

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    // Set up oscillator 1 (Harsh Sawtooth)
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(80, audioCtx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(3200, audioCtx.currentTime + 0.15);
    osc1.frequency.linearRampToValueAtTime(1500, audioCtx.currentTime + 0.6);
    osc1.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 1.2);

    // Set up oscillator 2 (Square Sub for thickness)
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(85, audioCtx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1600, audioCtx.currentTime + 0.25);
    osc2.frequency.linearRampToValueAtTime(1000, audioCtx.currentTime + 0.8);

    // Filter setup (Highpass filter to make it screechy)
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(120, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1000, audioCtx.currentTime + 0.3);

    // Gain envelope (Fast attack, decay to zero)
    gainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.35, audioCtx.currentTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.1);

    // Connect nodes
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    // Play and stop
    osc1.start(audioCtx.currentTime);
    osc2.start(audioCtx.currentTime);
    osc1.stop(audioCtx.currentTime + 1.2);
    osc2.stop(audioCtx.currentTime + 1.2);
  } catch (error) {
    console.error('Audio synthesis failed:', error);
  }
}

// Synthesize Gold Coin Chime Sound
function playCoinSound() {
  const soundEnabled = (document.getElementById('setting-sound') as HTMLInputElement)?.checked;
  if (!soundEnabled) return;

  try {
    initAudioContext();
    if (!audioCtx) return;

    const playTone = (freq: number, start: number, duration: number) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gainNode.gain.setValueAtTime(0.01, start);
      gainNode.gain.linearRampToValueAtTime(0.15, start + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.01, start + duration);

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.start(start);
      osc.stop(start + duration);
    };

    // Arpeggio notes: E5 -> G5 -> C6 -> E6
    const now = audioCtx.currentTime;
    playTone(659.25, now, 0.15);       // E5
    playTone(783.99, now + 0.08, 0.15); // G5
    playTone(1046.50, now + 0.16, 0.18); // C6
    playTone(1318.51, now + 0.24, 0.35); // E6
  } catch (error) {
    console.error('Audio synthesis failed:', error);
  }
}

// Canvas 3D-Like Coin Physics Engine
interface CoinConfig {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  vangle: number;
  scaleY: number;
  vscaleY: number;
  alpha: number;
  life: number;
  maxLife: number;
}

class CoinParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  vangle: number;
  scaleY: number;
  vscaleY: number;
  alpha: number;
  life: number;
  maxLife: number;
  gravity = 0.32;
  bounce = -0.58;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.x = canvasWidth / 2 + (Math.random() - 0.5) * 40;
    this.y = canvasHeight - 20;
    this.vx = (Math.random() - 0.5) * 9;
    this.vy = -Math.random() * 8 - 6;
    this.radius = Math.random() * 6 + 9;
    this.angle = Math.random() * Math.PI * 2;
    this.vangle = (Math.random() - 0.5) * 0.15;
    this.scaleY = Math.random();
    this.vscaleY = 0.05 + Math.random() * 0.05;
    this.alpha = 1;
    this.maxLife = 180 + Math.random() * 60;
    this.life = 0;
  }

  update(canvasWidth: number, canvasHeight: number): boolean {
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;

    this.angle += this.vangle;
    this.scaleY = Math.abs(Math.sin(this.angle));

    if (this.y + this.radius > canvasHeight) {
      this.y = canvasHeight - this.radius;
      this.vy *= this.bounce;
      this.vx *= 0.7;
    }

    if (this.x - this.radius < 0) {
      this.x = this.radius;
      this.vx *= -0.8;
    } else if (this.x + this.radius > canvasWidth) {
      this.x = canvasWidth - this.radius;
      this.vx *= -0.8;
    }

    this.life++;
    
    if (this.life > this.maxLife * 0.75) {
      const decayRatio = (this.life - this.maxLife * 0.75) / (this.maxLife * 0.25);
      this.alpha = 1 - decayRatio;
    }

    return this.life < this.maxLife;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const gradient = ctx.createRadialGradient(0, 0, 1, 0, 0, this.radius);
    gradient.addColorStop(0, '#FFE082');
    gradient.addColorStop(0.4, '#FFD54F');
    gradient.addColorStop(0.8, '#FFB300');
    gradient.addColorStop(1, '#FF8F00');

    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius, this.radius * this.scaleY, 0, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#D84315';
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius * 0.75, this.radius * 0.75 * this.scaleY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFA000';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (this.scaleY > 0.4) {
      ctx.font = `bold ${this.radius * 0.9}px Inter`;
      ctx.fillStyle = '#C62828';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('฿', 0, 1);
    }

    ctx.restore();
  }
}

// Particle System State Management
let coins: CoinParticle[] = [];
let animationId: number | null = null;
let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;

function setupCanvas() {
  canvas = document.getElementById('obs-canvas') as HTMLCanvasElement;
  if (!canvas) return;
  
  ctx = canvas.getContext('2d');
  resizeCanvas();
  // Clear any potential resizing listeners to avoid duplicate bindings
  window.removeEventListener('resize', resizeCanvas);
  window.addEventListener('resize', resizeCanvas);
}

function resizeCanvas() {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}

function updateParticles() {
  if (!canvas || !ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  coins = coins.filter(coin => {
    const isAlive = coin.update(canvas!.width, canvas!.height);
    if (isAlive) {
      coin.draw(ctx!);
    }
    return isAlive;
  });

  if (coins.length > 0) {
    animationId = requestAnimationFrame(updateParticles);
  } else {
    animationId = null;
  }
}

function spawnCoins() {
  if (!canvas || !ctx) return;
  
  for (let i = 0; i < 30; i++) {
    coins.push(new CoinParticle(canvas.width, canvas.height));
  }

  if (!animationId) {
    animationId = requestAnimationFrame(updateParticles);
  }
}

// Trigger "Test Jumpscare" Event
function triggerJumpscare() {
  const obsScreen = document.getElementById('obs-screen');
  const alertLayer = document.getElementById('obs-alert-layer');
  if (!obsScreen || !alertLayer) return;

  playJumpscareSound();
  alertLayer.innerHTML = '';

  const flash = document.createElement('div');
  flash.className = 'obs-flash';
  obsScreen.appendChild(flash);
  setTimeout(() => flash.remove(), 250);

  const jumpscareDiv = document.createElement('div');
  jumpscareDiv.className = 'jumpscare-alert';
  jumpscareDiv.innerHTML = `
    <div class="jumpscare-box">
      <span class="jumpscare-ghost-icon">💀</span>
      <h3 class="jumpscare-title">แฮ่! 500 บาท</h3>
    </div>
  `;
  alertLayer.appendChild(jumpscareDiv);

  setTimeout(() => {
    jumpscareDiv.style.transition = 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
    jumpscareDiv.style.opacity = '0';
    jumpscareDiv.style.transform = 'scale(0.85)';
    setTimeout(() => {
      jumpscareDiv.remove();
    }, 400);
  }, 2200);
}

// Trigger "Test 3D Donate" Event
function trigger3DDonate() {
  const alertLayer = document.getElementById('obs-alert-layer');
  if (!alertLayer) return;

  playCoinSound();
  spawnCoins();
  alertLayer.innerHTML = '';

  const alertBox = document.createElement('div');
  alertBox.className = 'donate-alert-container';
  alertBox.innerHTML = `
    <div class="donate-alert-badge">👑</div>
    <div class="donate-alert-info">
      <div class="donate-alert-header">ยอดโดเนทใหม่!</div>
      <div class="donate-alert-user">ผู้ไม่ประสงค์ออกนาม โดเนท 1,000 บาท</div>
      <div class="donate-alert-msg" id="alert-tts-text"></div>
    </div>
  `;
  alertLayer.appendChild(alertBox);

  const ttsMessage = "มาร่วมกันทำลายสถิติยอดผู้ชมสูงสุดกันเถอะ! สู้ๆ นะครับสตรีมเมอร์! 🔥";
  const msgEl = document.getElementById('alert-tts-text');
  let charIdx = 0;

  function typeLetter() {
    if (msgEl && charIdx < ttsMessage.length) {
      msgEl.textContent += ttsMessage.charAt(charIdx);
      charIdx++;
      setTimeout(typeLetter, 30);
    }
  }
  setTimeout(typeLetter, 400);

  setTimeout(() => {
    alertBox.classList.add('slide-up-exit');
    setTimeout(() => {
      alertBox.remove();
    }, 300);
  }, 4500);

  const peakViewersVal = document.getElementById('peak-viewers-value');
  if (peakViewersVal) {
    let currentPeak = parseInt(peakViewersVal.innerText.replace(/,/g, ''));
    if (!isNaN(currentPeak)) {
      currentPeak += Math.floor(Math.random() * 150) + 50;
      peakViewersVal.innerText = currentPeak.toLocaleString();
      
      peakViewersVal.style.transition = 'color 0.3s ease';
      peakViewersVal.style.color = 'var(--primary-500)';
      setTimeout(() => {
        peakViewersVal.style.color = 'var(--text-primary)';
      }, 1000);
    }
  }
}

// ----------------- AUTHENTICATION FLOW STATE MACHINE -----------------

function showAuth() {
  const authView = document.getElementById('auth-view');
  const dashboardView = document.getElementById('dashboard-view');
  
  if (authView && dashboardView) {
    dashboardView.style.display = 'none';
    authView.style.display = 'flex';
  }

  // Reset steps to login step
  setAuthStep('step-login');
  
  // Clear inputs and errors
  const usernameInput = document.getElementById('username-input') as HTMLInputElement;
  if (usernameInput) usernameInput.value = '';
  
  const errorMsg = document.getElementById('username-error');
  if (errorMsg) errorMsg.style.display = 'none';
}

function showDashboard(username: string) {
  const authView = document.getElementById('auth-view');
  const dashboardView = document.getElementById('dashboard-view');
  const profileNameEl = document.getElementById('sidebar-profile-name');
  const welcomeTitleEl = document.getElementById('header-welcome-title');

  // Update dynamic elements
  if (profileNameEl) profileNameEl.textContent = username;
  if (welcomeTitleEl) welcomeTitleEl.textContent = `ยินดีต้อนรับ, ${username}`;

  if (authView && dashboardView) {
    authView.style.display = 'none';
    dashboardView.style.display = 'flex';
  }

  // Trigger canvas setup (since layout is visible, rect sizes will be correct)
  setupCanvas();
}

function setAuthStep(stepId: 'step-login' | 'step-loading' | 'step-username') {
  const steps = document.querySelectorAll('.auth-step');
  steps.forEach(step => {
    step.classList.remove('active');
  });

  const activeStep = document.getElementById(stepId);
  if (activeStep) {
    activeStep.classList.add('active');
  }
}

function handleGoogleLogin() {
  // Ensure audio nodes can play on user interaction
  initAudioContext();

  setAuthStep('step-loading');
  const loadingStatusText = document.getElementById('loading-status-text');
  if (loadingStatusText) {
    loadingStatusText.textContent = 'กำลังเชื่อมต่อบัญชี Google...';
  }

  // Simulate Google OAuth delay
  setTimeout(() => {
    const savedUsername = localStorage.getItem('username');
    
    if (savedUsername) {
      // User has registered before -> bypass username setup
      if (loadingStatusText) {
        loadingStatusText.textContent = 'ยืนยันตัวตนสำเร็จ! ยินดีต้อนรับกลับ...';
      }
      setTimeout(() => {
        localStorage.setItem('isLoggedIn', 'true');
        showDashboard(savedUsername);
      }, 800);
    } else {
      // First-time user -> go to register/username setup step
      setAuthStep('step-username');
    }
  }, 1500);
}

function handleSaveUsername() {
  const usernameInput = document.getElementById('username-input') as HTMLInputElement;
  const errorMsg = document.getElementById('username-error');
  if (!usernameInput) return;

  const rawVal = usernameInput.value.trim();
  // Simple validation: 3-15 chars, alphanumeric or underscores (no spaces)
  const isValid = /^[a-zA-Z0-9_ก-๙]{3,15}$/.test(rawVal);

  if (!isValid) {
    if (errorMsg) errorMsg.style.display = 'flex';
    usernameInput.style.borderColor = 'var(--error)';
    usernameInput.style.boxShadow = '0 0 0 4px rgba(243, 18, 96, 0.15)';
    return;
  }

  // Clear errors
  if (errorMsg) errorMsg.style.display = 'none';
  usernameInput.style.borderColor = 'var(--gray-300)';
  usernameInput.style.boxShadow = 'none';

  // Proceed to final loading
  setAuthStep('step-loading');
  const loadingStatusText = document.getElementById('loading-status-text');
  if (loadingStatusText) {
    loadingStatusText.textContent = 'กำลังตั้งค่าโปรไฟล์สตรีมเมอร์ของคุณ...';
  }

  setTimeout(() => {
    // Save to localStorage
    localStorage.setItem('username', rawVal);
    localStorage.setItem('isLoggedIn', 'true');
    showDashboard(rawVal);
  }, 1200);
}

function handleLogout() {
  localStorage.setItem('isLoggedIn', 'false');
  showAuth();
}

// ----------------- CLIENT-SIDE SPA ROUTING -----------------

function switchTab(tabHash: string) {
  const tabId = tabHash.replace('#', '') || 'overview';
  
  // Hide all sections starting with tab-
  const sections = ['overview', 'analytics', 'widget-creator', 'jumpscare-config', 'settings'];
  sections.forEach(s => {
    const secEl = document.getElementById(`tab-${s}`);
    if (secEl) secEl.style.display = 'none';
  });

  // Show active section
  const activeSec = document.getElementById(`tab-${tabId}`);
  if (activeSec) {
    activeSec.style.display = 'block';
  }

  // Set active class in sidebar menu
  const menuItems = document.querySelectorAll('.nav-menu .nav-item');
  menuItems.forEach(item => {
    item.classList.remove('active');
  });

  const activeLink = document.querySelector(`.nav-menu .nav-item a[href="#${tabId}"]`);
  if (activeLink && activeLink.parentElement) {
    activeLink.parentElement.classList.add('active');
  }

  // Force canvas resizing if switching back to overview
  if (tabId === 'overview') {
    setTimeout(resizeCanvas, 50);
  }
}

// ----------------- TIMEFRAME FILTER SIMULATION -----------------

function flashElement(el: HTMLElement) {
  el.classList.remove('data-flash');
  // Trigger layout reflow
  void el.offsetWidth;
  el.classList.add('data-flash');
}

function handleTimeframeChange(e: Event) {
  const timeframe = (e.target as HTMLSelectElement).value;

  const revEl = document.getElementById('analytics-revenue-val');
  const trendEl = document.getElementById('analytics-revenue-trend');
  const viewersEl = document.getElementById('analytics-viewers-val');
  const viewersSubEl = document.getElementById('analytics-viewers-sub');
  const donatorEl = document.getElementById('analytics-donator-val');
  const donatorSubEl = document.getElementById('analytics-donator-sub');

  const doughnutTotalEl = document.getElementById('doughnut-total-text');
  const legendNormalEl = document.getElementById('legend-normal-val');
  const legendInteractiveEl = document.getElementById('legend-interactive-val');
  const legendJumpscareEl = document.getElementById('legend-jumpscare-val');

  // Doughnut circles
  const circleNormal = document.querySelector('.doughnut-segment.normal') as SVGCircleElement;
  const circleInteractive = document.querySelector('.doughnut-segment.interactive') as SVGCircleElement;
  const circleJumpscare = document.querySelector('.doughnut-segment.jumpscare') as SVGCircleElement;

  if (!revEl || !trendEl || !viewersEl || !donatorEl) return;

  // Render elements flash visual indicator
  flashElement(revEl);
  flashElement(trendEl);
  flashElement(viewersEl);
  flashElement(donatorEl);

  if (viewersSubEl) flashElement(viewersSubEl);
  if (donatorSubEl) flashElement(donatorSubEl);
  if (doughnutTotalEl) flashElement(doughnutTotalEl);

  // Timeframe conditional datasets
  if (timeframe === 'today') {
    // Stats Update
    revEl.textContent = '18,400 บาท';
    trendEl.textContent = '+12.4%';
    trendEl.className = 'stats-trend';
    viewersEl.textContent = '6,204 คน';
    if (viewersSubEl) viewersSubEl.textContent = 'ความเสถียรของสตรีม: 99.1%';
    donatorEl.textContent = 'TeeGamer';
    if (donatorSubEl) donatorSubEl.textContent = 'ยอดบริจาครวม: 4,500 บาท';

    // Doughnut Update (Total: 18.4k, Normal: 50%, Interactive: 30%, Jumpscare: 20%)
    if (doughnutTotalEl) doughnutTotalEl.textContent = '18.4k';
    if (legendNormalEl) legendNormalEl.textContent = '50% (9,200 บ.)';
    if (legendInteractiveEl) legendInteractiveEl.textContent = '30% (5,520 บ.)';
    if (legendJumpscareEl) legendJumpscareEl.textContent = '20% (3,680 บ.)';

    // Circle Segments calculations (Total Dash: 251.3)
    if (circleNormal) {
      circleNormal.setAttribute('stroke-dasharray', '125.7 251.3');
      circleNormal.setAttribute('stroke-dashoffset', '0');
    }
    if (circleInteractive) {
      circleInteractive.setAttribute('stroke-dasharray', '75.4 251.3');
      circleInteractive.setAttribute('stroke-dashoffset', '-125.7');
    }
    if (circleJumpscare) {
      circleJumpscare.setAttribute('stroke-dasharray', '50.2 251.3');
      circleJumpscare.setAttribute('stroke-dashoffset', '-201.1');
    }

    // Randomize Heatmap Heights
    randomizeHeatmapBars([15, 28, 45, 60, 20, 10, 35, 52, 70, 42, 18, 30]);

  } else if (timeframe === 'week') {
    // Stats Update (Default Week Values)
    revEl.textContent = '124,500 บาท';
    trendEl.textContent = '+18.2%';
    trendEl.className = 'stats-trend';
    viewersEl.textContent = '14,205 คน';
    if (viewersSubEl) viewersSubEl.textContent = 'ความเสถียรของสตรีม: 98.4%';
    donatorEl.textContent = 'PloySiri';
    if (donatorSubEl) donatorSubEl.textContent = 'ยอดบริจาครวม: 25,000 บาท';

    // Doughnut Update (Total: 124.5k, Normal: 45%, Interactive: 35%, Jumpscare: 20%)
    if (doughnutTotalEl) doughnutTotalEl.textContent = '124.5k';
    if (legendNormalEl) legendNormalEl.textContent = '45% (56,025 บ.)';
    if (legendInteractiveEl) legendInteractiveEl.textContent = '35% (43,575 บ.)';
    if (legendJumpscareEl) legendJumpscareEl.textContent = '20% (24,900 บ.)';

    // Circle Segments (45%, 35%, 20%)
    if (circleNormal) {
      circleNormal.setAttribute('stroke-dasharray', '113.1 251.3');
      circleNormal.setAttribute('stroke-dashoffset', '0');
    }
    if (circleInteractive) {
      circleInteractive.setAttribute('stroke-dasharray', '88 251.3');
      circleInteractive.setAttribute('stroke-dashoffset', '-113.1');
    }
    if (circleJumpscare) {
      circleJumpscare.setAttribute('stroke-dasharray', '50.2 251.3');
      circleJumpscare.setAttribute('stroke-dashoffset', '-201.1');
    }

    // Heatmap weekly heights resets
    randomizeHeatmapBars([35, 52, 78, 18, 48, 95, 65, 38, 56, 88, 25, 42], true);

  } else if (timeframe === 'all') {
    // Stats Update
    revEl.textContent = '1,842,000 บาท';
    trendEl.textContent = '+32.6%';
    trendEl.className = 'stats-trend';
    viewersEl.textContent = '24,500 คน';
    if (viewersSubEl) viewersSubEl.textContent = 'ความเสถียรของสตรีม: 99.8%';
    donatorEl.textContent = 'MickyBoss';
    if (donatorSubEl) donatorSubEl.textContent = 'ยอดบริจาครวม: 120,000 บาท';

    // Doughnut Update (Total: 1.84M, Normal: 40%, Interactive: 40%, Jumpscare: 20%)
    if (doughnutTotalEl) doughnutTotalEl.textContent = '1.84M';
    if (legendNormalEl) legendNormalEl.textContent = '40% (736,800 บ.)';
    if (legendInteractiveEl) legendInteractiveEl.textContent = '40% (736,800 บ.)';
    if (legendJumpscareEl) legendJumpscareEl.textContent = '20% (368,400 บ.)';

    // Circle Segments (40%, 40%, 20%)
    if (circleNormal) {
      circleNormal.setAttribute('stroke-dasharray', '100.5 251.3');
      circleNormal.setAttribute('stroke-dashoffset', '0');
    }
    if (circleInteractive) {
      circleInteractive.setAttribute('stroke-dasharray', '100.5 251.3');
      circleInteractive.setAttribute('stroke-dashoffset', '-100.5');
    }
    if (circleJumpscare) {
      circleJumpscare.setAttribute('stroke-dasharray', '50.2 251.3');
      circleJumpscare.setAttribute('stroke-dashoffset', '-201.1');
    }

    // Randomize Heatmap Heights
    randomizeHeatmapBars([85, 92, 70, 60, 48, 98, 85, 76, 90, 94, 68, 82]);
  }

  // Update dynamic sortable & paginated table data
  initTableState(timeframe);
}

function randomizeHeatmapBars(heights: number[], resetWeeklyPeaks = false) {
  const barElements = document.querySelectorAll('#analytics-heatmap-bars .heatmap-bar');
  const barWrappers = document.querySelectorAll('#analytics-heatmap-bars .heatmap-bar-wrapper');
  
  barElements.forEach((bar, idx) => {
    if (idx < heights.length) {
      const heightPercent = heights[idx] ?? 0;
      (bar as HTMLElement).style.height = `${heightPercent}%`;
      
      // Update dynamic tooltips inside heatmap
      const tooltipValEl = barWrappers[idx]?.querySelector('.heatmap-tooltip .tooltip-value');
      if (tooltipValEl) {
        // Calculate mock revenue based on heights
        const mockValue = Math.round(heightPercent * 150);
        tooltipValEl.textContent = `${mockValue.toLocaleString()} บาท`;
      }

      // Peak styling class toggle
      if (!resetWeeklyPeaks) {
        if (heightPercent > 75) {
          bar.classList.add('peak');
        } else {
          bar.classList.remove('peak');
        }
      } else {
        // Reset to default peak items (idx 5 and idx 9)
        if (idx === 5 || idx === 9) {
          bar.classList.add('peak');
        } else {
          bar.classList.remove('peak');
        }
      }
    }
  });
}

// ----------------- DYNAMIC TTS DATA TABLE WITH SORT & PAGINATE -----------------

interface RawDonation {
  name: string;
  message: string;
  amount: number;
}

interface TTSDonation {
  rank: number;
  name: string;
  message: string;
  amount: number;
  count: number;
}

const todayDonations: RawDonation[] = [
  { name: 'PloySiri', message: 'อร่อยสุดๆ ครับสตรีมเมอร์ 🍜', amount: 5000 },
  { name: 'TeeGamer', message: 'WTF ตกใจหมดเลย!', amount: 4500 },
  { name: 'TeeGamer', message: 'LMAO เกมตึงจัดหยาบๆ', amount: 3000 },
  { name: 'Anonymous', message: 'BOO ช็อตนี้เกือบตายเกือบไม่รอด', amount: 2000 },
  { name: 'PloySiri', message: 'ชอบโมเดล 3D นี้มากดีไซน์สุดสวย', amount: 1500 },
  { name: 'BossZa', message: 'GGWP เล่นเก่งมากครับบวกๆ', amount: 1200 },
  { name: 'Anonymous', message: 'ตกใจอีกแล้วจ้าแงงง', amount: 800 },
  { name: 'Mild_Dev', message: 'สลีปบ็อกซ์คีย์เวิร์ดโดเนทภาษาไทย', amount: 400 }
];

const weekDonations: RawDonation[] = [
  { name: 'PloySiri', message: 'มาทำลายสถิติกันเถอะสู้ๆ', amount: 15000 },
  { name: 'TeeGamer', message: 'WTF คีย์เวิร์ดนี้โดนสุดๆ', amount: 12000 },
  { name: 'Anonymous', message: 'BOO! โดเนทท้าทายจัมพ์สแกร์', amount: 10000 },
  { name: 'MickyBoss', message: 'อร่อยจัดปลัดบอกครับ', amount: 8000 },
  { name: 'PloySiri', message: 'สตรีมดีมากค่ะ', amount: 6000 },
  { name: 'Anonymous', message: 'LMAO สตรีมเมอร์สู้เขา', amount: 4500 },
  { name: 'PloySiri', message: 'สนับสนุนเรื่อยๆ นะคะ', amount: 4000 },
  { name: 'BossZa', message: 'GGWP จบเกมได้สวย', amount: 3200 },
  { name: 'TeeGamer', message: 'WTF ตกใจหมดเลย', amount: 2800 },
  { name: 'Mild_Dev', message: 'ฟังก์ชันเว็บนี้โคตรดี', amount: 2500 },
  { name: 'Khem_GG', message: 'อร่อยจริงๆ คีย์เวิร์ดฮิต', amount: 2200 },
  { name: 'Anonymous', message: 'BOO ตกใจอีกแล้ว', amount: 1500 },
  { name: 'MickyBoss', message: 'ยินดีด้วยกับชัยชนะ', amount: 1200 },
  { name: 'TeeGamer', message: 'LMAO ขำปอดโยก', amount: 1000 },
  { name: 'TeeGamer', message: 'GG ขอบคุณสำหรับความรู้', amount: 500 }
];

const allDonations: RawDonation[] = [
  { name: 'MickyBoss', message: 'สุดยอดดด ราชาโดเนท', amount: 50000 },
  { name: 'PloySiri', message: 'สตรีมนี้หนูเหมานะคะ', amount: 35000 },
  { name: 'PloySiri', message: 'รักสตรีมเมอร์ที่สุดเลย', amount: 25000 },
  { name: 'TeeGamer', message: 'WTF ตกใจจริงฮะ', amount: 20000 },
  { name: 'Anonymous', message: 'BOO แฮ่ๆๆ', amount: 18000 },
  { name: 'MickyBoss', message: 'โดเนทเป็นกำลังใจ', amount: 15000 },
  { name: 'PloySiri', message: 'มาทำลายสถิติกันเถอะสู้ๆ', amount: 15000 },
  { name: 'TeeGamer', message: 'WTF คีย์เวิร์ดนี้โดนสุดๆ', amount: 12000 },
  { name: 'Anonymous', message: 'BOO! โดเนทท้าทายจัมพ์สแกร์', amount: 10000 },
  { name: 'MickyBoss', message: 'อร่อยจัดปลัดบอกครับ', amount: 8000 },
  { name: 'BossZa', message: 'ของรางวัลพิเศษ', amount: 7500 },
  { name: 'PloySiri', message: 'สตรีมดีมากค่ะ', amount: 6000 },
  { name: 'Anonymous', message: 'LMAO สตรีมเมอร์สู้เขา', amount: 4500 },
  { name: 'PloySiri', message: 'สนับสนุนเรื่อยๆ นะคะ', amount: 4000 },
  { name: 'BossZa', message: 'GGWP จบเกมได้สวย', amount: 3200 },
  { name: 'TeeGamer', message: 'WTF ตกใจหมดเลย', amount: 2800 },
  { name: 'Mild_Dev', message: 'ฟังก์ชันเว็บนี้โคตรดี', amount: 2500 },
  { name: 'Khem_GG', message: 'อร่อยจริงๆ คีย์เวิร์ดฮิต', amount: 2200 },
  { name: 'Anonymous', message: 'BOO ตกใจอีกแล้ว', amount: 1500 },
  { name: 'MickyBoss', message: 'ยินดีด้วยกับชัยชนะ', amount: 1200 },
  { name: 'TeeGamer', message: 'LMAO ขำปอดโยก', amount: 1000 },
  { name: 'TeeGamer', message: 'GG ขอบคุณสำหรับความรู้', amount: 500 },
  { name: 'BossZa', message: 'สนับสนุนครับ', amount: 500 },
  { name: 'Khem_GG', message: 'สู้ต่อไปฮะ', amount: 300 }
];

let activeRawDonations: RawDonation[] = weekDonations;
let currentDonations: TTSDonation[] = [];
let sortColumn: 'rank' | 'name' | 'amount' | 'count' = 'rank';
let sortDirection: 'asc' | 'desc' = 'asc';
let currentPage = 1;
const pageSize = 5;

function initTableState(timeframe: string) {
  if (timeframe === 'today') {
    activeRawDonations = todayDonations;
  } else if (timeframe === 'week') {
    activeRawDonations = weekDonations;
  } else if (timeframe === 'all') {
    activeRawDonations = allDonations;
  }

  // 1. Calculate occurrence frequency for each name in the active timeframe raw array
  const nameCounts: { [key: string]: number } = {};
  activeRawDonations.forEach(item => {
    nameCounts[item.name] = (nameCounts[item.name] || 0) + 1;
  });

  // 2. Sort by amount desc initially to establish global ranking
  const sortedByAmt = [...activeRawDonations].sort((a, b) => b.amount - a.amount);
  
  // 3. Map to TTSDonation structure
  currentDonations = sortedByAmt.map((item, idx) => ({
    rank: idx + 1,
    name: item.name,
    message: item.message,
    amount: item.amount,
    count: nameCounts[item.name] ?? 1
  }));

  // Reset page & sort values
  sortColumn = 'rank';
  sortDirection = 'asc';
  currentPage = 1;

  sortAndRenderTable();
}

function sortAndRenderTable() {
  // Sort dataset
  currentDonations.sort((a, b) => {
    const valA = a[sortColumn];
    const valB = b[sortColumn];

    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortDirection === 'asc'
        ? valA.localeCompare(valB, 'th')
        : valB.localeCompare(valA, 'th');
    } else {
      // Numeric sort
      return sortDirection === 'asc'
        ? (valA as number) - (valB as number)
        : (valB as number) - (valA as number);
    }
  });

  // Pagination indexing
  const totalItems = currentDonations.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;

  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const pageItems = currentDonations.slice(startIndex, endIndex);

  // Render Rows in HTML Table
  const tbody = document.getElementById('tts-table-body');
  if (tbody) {
    if (pageItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 30px;">ไม่มีข้อมูลการวิเคราะห์สำหรับเงื่อนไขนี้</td>
        </tr>
      `;
    } else {
      tbody.innerHTML = pageItems.map(item => {
        let badgeClass = 'rank-other';
        if (item.rank === 1) badgeClass = 'rank-1';
        else if (item.rank === 2) badgeClass = 'rank-2';
        else if (item.rank === 3) badgeClass = 'rank-3';

        return `
          <tr>
            <td style="text-align: center;"><span class="rank-badge ${badgeClass}">${item.rank}</span></td>
            <td style="font-weight: 600;">${item.name}</td>
            <td style="color: var(--text-secondary); max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${item.message}">${item.message}</td>
            <td style="text-align: right; font-weight: 700; color: var(--primary-600);">${item.amount.toLocaleString()} บาท</td>
            <td style="text-align: right; font-weight: 600; color: var(--text-secondary);">${item.count} ครั้ง</td>
          </tr>
        `;
      }).join('');
    }
  }

  // Render Page description
  const infoEl = document.getElementById('tts-pagination-info');
  if (infoEl) {
    if (totalItems === 0) {
      infoEl.textContent = 'แสดงรายการ 0-0 จาก 0';
    } else {
      infoEl.textContent = `แสดงรายการ ${startIndex + 1}-${endIndex} จาก ${totalItems}`;
    }
  }

  // Toggle prev/next button disable state
  const prevBtn = document.getElementById('tts-prev-btn') as HTMLButtonElement;
  const nextBtn = document.getElementById('tts-next-btn') as HTMLButtonElement;

  if (prevBtn) prevBtn.disabled = currentPage === 1;
  if (nextBtn) nextBtn.disabled = currentPage === totalPages || totalItems === 0;

  // Render Page buttons list
  const pageNumbersContainer = document.getElementById('tts-page-numbers');
  if (pageNumbersContainer) {
    pageNumbersContainer.innerHTML = '';
    for (let p = 1; p <= totalPages; p++) {
      const btn = document.createElement('button');
      btn.className = `pagination-btn ${p === currentPage ? 'active' : ''}`;
      btn.textContent = p.toString();
      btn.addEventListener('click', () => {
        currentPage = p;
        sortAndRenderTable();
      });
      pageNumbersContainer.appendChild(btn);
    }
  }

  // Update Header class indicators
  const headers = document.querySelectorAll('.analytics-table th.sortable-header');
  headers.forEach(h => {
    h.classList.remove('asc', 'desc');
    const icon = h.querySelector('.sort-icon');
    if (icon) icon.textContent = '↕';

    const col = h.getAttribute('data-sort');
    if (col === sortColumn) {
      h.classList.add(sortDirection);
      if (icon) {
        icon.textContent = sortDirection === 'asc' ? '▲' : '▼';
      }
    }
  });
}

// ----------------- CUSTOM WIDGET CREATOR INTERACTIONS -----------------

let stickerAnimFrameId = 0;
let ttsTimeoutId = 0;

function copyWidgetLink() {
  const urlInput = document.getElementById('obs-widget-url') as HTMLInputElement;
  const btn = document.getElementById('btn-copy-widget-link');
  if (!urlInput || !btn) return;

  const urlText = urlInput.value || 'https://dropdead.tv/widget/abc-123';
  navigator.clipboard.writeText(urlText).then(() => {
    const originalText = btn.textContent;
    btn.textContent = 'Copied!';
    // Set colors inline utilizing design system tokens
    const originalBackground = btn.style.background;
    btn.style.background = 'var(--success)';
    btn.style.boxShadow = '0 0 12px rgba(22, 196, 127, 0.4)';
    
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = originalBackground;
      btn.style.boxShadow = '';
    }, 2000);
  });
}

function triggerCreatorJumpscare() {
  const overlay = document.getElementById('creator-jumpscare-overlay');
  const textEl = document.getElementById('creator-screamer-text');
  const minDonationInput = document.getElementById('jumpscare-min-donation') as HTMLInputElement;
  if (!overlay || !textEl || !minDonationInput) return;

  // Synthesis detuned screech sound
  playJumpscareSound();

  // Read min donation configuration
  const val = parseInt(minDonationInput.value) || 1000;
  textEl.textContent = `BOO! ${val.toLocaleString()} THB`;

  // Display screamer
  overlay.classList.add('active');

  // Hide screamer after 2 seconds
  setTimeout(() => {
    overlay.classList.remove('active');
  }, 2000);
}

function playCreatorVoiceSound(voice: string, pitch: number, speed: number) {
  if (!audioCtx) return;
  initAudioContext();

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  let baselineFreq = 220; 
  let duration = 1.2 / speed; 

  if (voice === 'anime') {
    baselineFreq = 380;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baselineFreq * pitch, audioCtx.currentTime);
    
    // Add LFO Vibrato
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 8; // 8Hz vibrato
    lfoGain.gain.value = 15; // depth
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfo.start();
    lfo.stop(audioCtx.currentTime + duration);
  } else if (voice === 'demon') {
    baselineFreq = 85;
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baselineFreq * pitch, audioCtx.currentTime);
    
    // Add detuned modulation
    const modulator = audioCtx.createOscillator();
    const modGain = audioCtx.createGain();
    modulator.frequency.value = 60;
    modGain.gain.value = 40;
    modulator.connect(modGain);
    modGain.connect(osc.frequency);
    modulator.start();
    modulator.stop(audioCtx.currentTime + duration);
  } else {
    // robot
    baselineFreq = 180;
    osc.type = 'square';
    osc.frequency.setValueAtTime(baselineFreq * pitch, audioCtx.currentTime);
    // Robotic square stepped frequency sweeps
    for (let t = 0.1; t < duration; t += 0.15) {
      osc.frequency.setValueAtTime((baselineFreq * pitch) * (1 + 0.1 * Math.sin(t * 10)), audioCtx.currentTime + t);
    }
  }

  // Envelope
  gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

let stickerPositionFadeTimeout = 0;
let bubblePositionFadeTimeout = 0;

function syncStickerPosition(x: number, y: number, tempShow = true) {
  const node = document.getElementById('creator-sticker-node');
  const sliderX = document.getElementById('slider-sticker-x') as HTMLInputElement;
  const sliderY = document.getElementById('slider-sticker-y') as HTMLInputElement;
  const labelX = document.getElementById('label-sticker-x-val');
  const labelY = document.getElementById('label-sticker-y-val');

  if (sliderX) sliderX.value = x.toString();
  if (sliderY) sliderY.value = y.toString();
  if (labelX) labelX.textContent = `${x}%`;
  if (labelY) labelY.textContent = `${y}%`;

  if (node) {
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    
    if (tempShow) {
      if (stickerAnimFrameId) cancelAnimationFrame(stickerAnimFrameId);
      node.style.display = 'flex';
      node.style.transition = 'none';
      node.style.opacity = '0.75';

      if (stickerPositionFadeTimeout) clearTimeout(stickerPositionFadeTimeout);
      stickerPositionFadeTimeout = window.setTimeout(() => {
        node.style.transition = 'opacity 0.4s ease';
        node.style.opacity = '0';
        setTimeout(() => {
          node.style.display = 'none';
          node.style.transition = 'none';
        }, 400);
      }, 1500);
    }
  }
}

function syncBubblePosition(x: number, y: number, tempShow = true) {
  const bubble = document.getElementById('creator-voice-bubble');
  const sliderX = document.getElementById('slider-bubble-x') as HTMLInputElement;
  const sliderY = document.getElementById('slider-bubble-y') as HTMLInputElement;
  const labelX = document.getElementById('label-bubble-x-val');
  const labelY = document.getElementById('label-bubble-y-val');

  if (sliderX) sliderX.value = x.toString();
  if (sliderY) sliderY.value = y.toString();
  if (labelX) labelX.textContent = `${x}%`;
  if (labelY) labelY.textContent = `${y}%`;

  if (bubble) {
    bubble.style.left = `${x}%`;
    bubble.style.top = `${y}%`;

    if (tempShow) {
      if (ttsTimeoutId) clearTimeout(ttsTimeoutId);
      bubble.textContent = 'ตำแหน่งข้อความโดเนท (ลากวางได้)';
      bubble.style.display = 'block';
      bubble.style.transition = 'none';
      bubble.style.opacity = '0.75';

      if (bubblePositionFadeTimeout) clearTimeout(bubblePositionFadeTimeout);
      bubblePositionFadeTimeout = window.setTimeout(() => {
        bubble.style.transition = 'opacity 0.4s ease';
        bubble.style.opacity = '0';
        setTimeout(() => {
          bubble.style.transition = 'none';
        }, 400);
      }, 1500);
    }
  }
}

function setupDraggable(
  el: HTMLElement, 
  onDrag: (x: number, y: number) => void, 
  onStart?: () => void, 
  onEnd?: () => void
) {
  el.addEventListener('mousedown', startDrag);
  el.addEventListener('touchstart', startDrag, { passive: false });

  function startDrag(e: MouseEvent | TouchEvent) {
    e.preventDefault();
    if (onStart) onStart();

    const container = document.getElementById('creator-obs-screen');
    const lineV = document.getElementById('obs-center-line-v');
    const lineH = document.getElementById('obs-center-line-h');
    if (!container) return;

    function moveDrag(ev: MouseEvent | TouchEvent) {
      const rect = container!.getBoundingClientRect();
      const clientX = 'touches' in ev ? ev.touches[0]!.clientX : (ev as MouseEvent).clientX;
      const clientY = 'touches' in ev ? ev.touches[0]!.clientY : (ev as MouseEvent).clientY;

      let x = clientX - rect.left;
      let y = clientY - rect.top;

      if (x < 0) x = 0;
      if (x > rect.width) x = rect.width;
      if (y < 0) y = 0;
      if (y > rect.height) y = rect.height;

      let px = Math.round((x / rect.width) * 100);
      let py = Math.round((y / rect.height) * 100);

      // Snap to Center X (50%) with 3% threshold
      if (Math.abs(px - 50) <= 3) {
        px = 50;
        if (lineV) lineV.style.opacity = '0.85';
      } else {
        if (lineV) lineV.style.opacity = '0';
      }

      // Snap to Center Y (50%) with 3% threshold
      if (Math.abs(py - 50) <= 3) {
        py = 50;
        if (lineH) lineH.style.opacity = '0.85';
      } else {
        if (lineH) lineH.style.opacity = '0';
      }

      onDrag(px, py);
    }

    function stopDrag() {
      document.removeEventListener('mousemove', moveDrag);
      document.removeEventListener('mouseup', stopDrag);
      document.removeEventListener('touchmove', moveDrag);
      document.removeEventListener('touchend', stopDrag);

      // Hide snapping lines on drop
      if (lineV) lineV.style.opacity = '0';
      if (lineH) lineH.style.opacity = '0';

      if (onEnd) onEnd();
    }

    document.addEventListener('mousemove', moveDrag);
    document.addEventListener('mouseup', stopDrag);
    document.addEventListener('touchmove', moveDrag, { passive: false });
    document.addEventListener('touchend', stopDrag);
  }
}

function triggerCreatorVoice() {
  const bubble = document.getElementById('creator-voice-bubble');
  const activeVoiceEl = document.querySelector('.voice-option-card.selected');
  const bubbleXSlider = document.getElementById('slider-bubble-x') as HTMLInputElement;
  const bubbleYSlider = document.getElementById('slider-bubble-y') as HTMLInputElement;

  if (!bubble || !bubbleXSlider || !bubbleYSlider) return;

  const voiceType = activeVoiceEl?.getAttribute('data-voice') || 'anime';
  const pitch = 1.0;
  const speed = 1.0;

  // Apply bubble offsets
  const xVal = bubbleXSlider.value;
  const yVal = bubbleYSlider.value;
  bubble.style.left = `${xVal}%`;
  bubble.style.top = `${yVal}%`;

  // Synthesize custom voice speech sound
  playCreatorVoiceSound(voiceType, pitch, speed);

  // Set message text
  let message = 'ยาฮู้! ขอบคุณสำหรับ 50 บาทนะคะพี่ชายยยยยย~! 💕';
  if (voiceType === 'demon') {
    message = 'ฮ่าๆๆๆ เจ้าพวกมนุษย์หน้าโง่ จงยอมรับความพินาศซะเถอะ! 😈';
  } else if (voiceType === 'robot') {
    message = 'ตรวจพบกระแสข้อมูลนำส่งจำนวนหนึ่งร้อยหน่วยการประมวลผล... 🤖';
  }

  // Visual bubble rendering
  bubble.textContent = '';
  bubble.style.opacity = '1';

  let charIdx = 0;
  const typeSpeedMs = 40 / speed;

  if (ttsTimeoutId) {
    clearTimeout(ttsTimeoutId);
  }

  function typeLetter() {
    if (charIdx < message.length) {
      bubble!.textContent += message.charAt(charIdx);
      charIdx++;
      ttsTimeoutId = window.setTimeout(typeLetter, typeSpeedMs);
    } else {
      // Settle and hide after 2.5s
      ttsTimeoutId = window.setTimeout(() => {
        bubble!.style.opacity = '0';
      }, 2500);
    }
  }

  typeLetter();
}

function triggerStickerPhysics() {
  const container = document.getElementById('creator-obs-screen');
  const node = document.getElementById('creator-sticker-node');
  const stickerXSlider = document.getElementById('slider-sticker-x') as HTMLInputElement;
  const stickerYSlider = document.getElementById('slider-sticker-y') as HTMLInputElement;
  if (!container || !node || !stickerXSlider || !stickerYSlider) return;

  // Save non-null ref for nested closures
  const activeNode = node;

  // Stop any ongoing animation frame
  if (stickerAnimFrameId) {
    cancelAnimationFrame(stickerAnimFrameId);
  }

  // Get active sticker icon
  const activeStickerEl = document.querySelector('.sticker-thumb.selected');
  const stickerType = activeStickerEl?.getAttribute('data-sticker') || 'bomb';
  let emoji = '💣';
  if (stickerType === 'tomato') emoji = '🍅';
  else if (stickerType === 'coin') emoji = '🪙';

  activeNode.textContent = emoji;
  activeNode.style.display = 'flex';
  activeNode.style.opacity = '1';

  const physicsType: string = 'bouncy';
  const parentWidth = container.clientWidth;
  const parentHeight = container.clientHeight;
  const nodeWidth = activeNode.offsetWidth || 48;
  const nodeHeight = activeNode.offsetHeight || 48;

  // Start drop at current configured X, and fall down to Y!
  const targetXPercent = parseInt(stickerXSlider.value) || 50;
  const targetYPercent = parseInt(stickerYSlider.value) || 30;

  let x = (targetXPercent / 100) * parentWidth;
  let y = -nodeHeight; // start just above ceiling
  let vy = 0;
  let gravity = 0.55;
  let bounce = 0.52;
  let elapsed = 0;

  activeNode.style.left = `${x}px`;
  activeNode.style.top = `${y}px`;

  function update() {
    elapsed++;
    
    // gravity drop or bounce
    vy += gravity;
    y += vy;

    // Settle at target Y position
    const maxY = (targetYPercent / 100) * parentHeight;
    if (y >= maxY) {
      y = maxY;
      vy = -vy * bounce;
      if (Math.abs(vy) < 0.9) {
        // Settle at Y
        activeNode.style.top = `${maxY}px`;
        // Restore percentage layout styles so it remains responsive on resize
        activeNode.style.left = `${targetXPercent}%`;
        activeNode.style.top = `${targetYPercent}%`;
        
        setTimeout(() => {
          activeNode.style.transition = 'opacity 0.5s ease';
          activeNode.style.opacity = '0';
          setTimeout(() => {
            activeNode.style.display = 'none';
            activeNode.style.transition = 'none';
          }, 500);
        }, 1500);
        return;
      }
    }

    activeNode.style.top = `${y}px`;
    stickerAnimFrameId = requestAnimationFrame(update);
  }

  stickerAnimFrameId = requestAnimationFrame(update);
}

// Jumpscare Configuration Page State & Queue Worker
let jumpscareQueueCount = 0;
let isJumpscareWorkerRunning = false;

function playJumpscareConfigScream(volumePercent: number) {
  if (!audioCtx) return;
  initAudioContext();

  const osc = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.connect(gainNode);
  osc2.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc.type = 'sawtooth';
  osc2.type = 'sawtooth';
  osc.frequency.setValueAtTime(340, audioCtx.currentTime);
  osc.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 1.2);
  osc2.frequency.setValueAtTime(348, audioCtx.currentTime);
  osc2.frequency.linearRampToValueAtTime(95, audioCtx.currentTime + 1.2);

  const gainVol = (volumePercent / 100) * 0.45;
  gainNode.gain.setValueAtTime(gainVol, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);

  osc.start();
  osc.stop(audioCtx.currentTime + 1.2);
  osc2.start();
  osc2.stop(audioCtx.currentTime + 1.2);
}

function processJumpscareConfigQueue() {
  if (jumpscareQueueCount <= 0 || isJumpscareWorkerRunning) return;

  const obsScreen = document.getElementById('jumpscare-obs-screen');
  const overlay = document.getElementById('jumpscare-obs-overlay');
  const textEl = document.getElementById('jumpscare-screamer-amount-text');
  const placeholder = document.getElementById('jumpscare-obs-placeholder');
  const minAmountInput = document.getElementById('jumpscare-config-min-amount') as HTMLInputElement;
  const volumeSlider = document.getElementById('slider-jumpscare-volume') as HTMLInputElement;
  const cooldownInput = document.getElementById('jumpscare-cooldown') as HTMLInputElement;
  const queueLabel = document.getElementById('label-pending-scares');

  if (!obsScreen || !overlay || !textEl) return;

  isJumpscareWorkerRunning = true;

  // 1. Setup values
  const amount = minAmountInput ? minAmountInput.value : '500';
  const vol = volumeSlider ? parseFloat(volumeSlider.value) : 80;
  const cooldownSec = cooldownInput ? parseFloat(cooldownInput.value) : 15;

  textEl.textContent = `BOO! ${amount} THB`;

  // 2. Play synthesized screamer audio
  playJumpscareConfigScream(vol);

  // 3. Shake and Flash Screen
  obsScreen.style.backgroundColor = 'var(--error)';
  setTimeout(() => {
    obsScreen.style.backgroundColor = '#000000';
  }, 100);

  overlay.classList.add('active');
  if (placeholder) placeholder.style.display = 'none';
  obsScreen.classList.add('obs-screen-shake');

  // 4. End scare after 1.5s
  setTimeout(() => {
    overlay.classList.remove('active');
    if (placeholder) placeholder.style.display = 'block';
    obsScreen.classList.remove('obs-screen-shake');

    // 5. Decrement queue count and update
    jumpscareQueueCount = Math.max(0, jumpscareQueueCount - 1);
    if (queueLabel) {
      queueLabel.textContent = `Pending Scares: ${jumpscareQueueCount}`;
    }

    // 6. Delay cooldown before starting next jumpscare in queue
    setTimeout(() => {
      isJumpscareWorkerRunning = false;
      if (jumpscareQueueCount > 0) {
        processJumpscareConfigQueue();
      }
    }, cooldownSec * 1000);

  }, 1500);
}

// Setup Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  // Initialize widget positions to default beautiful coordinates (no flash)
  syncStickerPosition(50, 85, false);
  syncBubblePosition(50, 75, false);

  // 1. Initial State Check
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const savedUsername = localStorage.getItem('username');

  if (isLoggedIn && savedUsername) {
    showDashboard(savedUsername);
    
    // Initial Table state rendering
    initTableState('week');

    // Route on initial page load depending on location.hash
    const initialHash = window.location.hash || '#overview';
    switchTab(initialHash);
  } else {
    showAuth();
  }

  // Handle SPA Hash routing
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash || '#overview';
    switchTab(hash);
  });

  // Timeframe Filter Dropdown listener
  const filterDropdown = document.getElementById('timeframe-filter');
  if (filterDropdown) {
    filterDropdown.addEventListener('change', handleTimeframeChange);
  }

  // Table Sort Header click bindings
  const headers = document.querySelectorAll('.analytics-table th.sortable-header');
  headers.forEach(h => {
    h.addEventListener('click', () => {
      const col = h.getAttribute('data-sort') as 'rank' | 'name' | 'amount' | 'count';
      if (!col) return;

      if (sortColumn === col) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        sortColumn = col;
        sortDirection = (col === 'amount' || col === 'count') ? 'desc' : 'asc';
      }
      sortAndRenderTable();
    });
  });

  // Pagination Footer button click bindings
  const prevBtn = document.getElementById('tts-prev-btn');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        sortAndRenderTable();
      }
    });
  }

  const nextBtn = document.getElementById('tts-next-btn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const totalItems = currentDonations.length;
      const totalPages = Math.ceil(totalItems / pageSize) || 1;
      if (currentPage < totalPages) {
        currentPage++;
        sortAndRenderTable();
      }
    });
  }

  // 2. Custom Widget Creator Bindings
  
  // Sticker thumbnail selections
  const stickerThumbs = document.querySelectorAll('.sticker-thumb');
  stickerThumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      stickerThumbs.forEach(t => t.classList.remove('selected'));
      thumb.classList.add('selected');
    });
  });

  // Voice selectors
  const voiceCards = document.querySelectorAll('.voice-option-card');
  voiceCards.forEach(card => {
    card.addEventListener('click', () => {
      voiceCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  });

  // Sliders input bindings for layout positions
  const slStickerX = document.getElementById('slider-sticker-x');
  const slStickerY = document.getElementById('slider-sticker-y');
  if (slStickerX && slStickerY) {
    const updateSticker = () => {
      const x = parseInt((slStickerX as HTMLInputElement).value) || 50;
      const y = parseInt((slStickerY as HTMLInputElement).value) || 85;
      syncStickerPosition(x, y, true);
    };
    slStickerX.addEventListener('input', updateSticker);
    slStickerY.addEventListener('input', updateSticker);
  }

  const slBubbleX = document.getElementById('slider-bubble-x');
  const slBubbleY = document.getElementById('slider-bubble-y');
  if (slBubbleX && slBubbleY) {
    const updateBubble = () => {
      const x = parseInt((slBubbleX as HTMLInputElement).value) || 50;
      const y = parseInt((slBubbleY as HTMLInputElement).value) || 75;
      syncBubblePosition(x, y, true);
    };
    slBubbleX.addEventListener('input', updateBubble);
    slBubbleY.addEventListener('input', updateBubble);
  }

  // Drag and drop initialization on the OBS canvas elements
  const stickerNode = document.getElementById('creator-sticker-node');
  if (stickerNode) {
    setupDraggable(
      stickerNode, 
      (x, y) => {
        syncStickerPosition(x, y, false);
        stickerNode.style.display = 'flex';
        stickerNode.style.opacity = '0.85';
      },
      () => {
        if (stickerAnimFrameId) cancelAnimationFrame(stickerAnimFrameId);
        if (stickerPositionFadeTimeout) clearTimeout(stickerPositionFadeTimeout);
      },
      () => {
        if (stickerPositionFadeTimeout) clearTimeout(stickerPositionFadeTimeout);
        stickerPositionFadeTimeout = window.setTimeout(() => {
          stickerNode.style.transition = 'opacity 0.4s ease';
          stickerNode.style.opacity = '0';
          setTimeout(() => {
            stickerNode.style.display = 'none';
            stickerNode.style.transition = 'none';
          }, 400);
        }, 1500);
      }
    );
  }

  const voiceBubble = document.getElementById('creator-voice-bubble');
  if (voiceBubble) {
    setupDraggable(
      voiceBubble,
      (x, y) => {
        syncBubblePosition(x, y, false);
        voiceBubble.textContent = 'ตำแหน่งข้อความโดเนท (ลากวางได้)';
        voiceBubble.style.display = 'block';
        voiceBubble.style.opacity = '0.85';
      },
      () => {
        if (ttsTimeoutId) clearTimeout(ttsTimeoutId);
        if (bubblePositionFadeTimeout) clearTimeout(bubblePositionFadeTimeout);
      },
      () => {
        if (bubblePositionFadeTimeout) clearTimeout(bubblePositionFadeTimeout);
        bubblePositionFadeTimeout = window.setTimeout(() => {
          voiceBubble.style.transition = 'opacity 0.4s ease';
          voiceBubble.style.opacity = '0';
          setTimeout(() => {
            voiceBubble.style.transition = 'none';
          }, 400);
        }, 1500);
      }
    );
  }

  // Copy OBS URL Link button binding
  const btnCopyWidget = document.getElementById('btn-copy-widget-link');
  if (btnCopyWidget) {
    btnCopyWidget.addEventListener('click', copyWidgetLink);
  }

  // Test Buttons simulation inside Custom Widget Creator
  const btnTestSticker = document.getElementById('btn-test-sticker');
  if (btnTestSticker) {
    btnTestSticker.addEventListener('click', () => {
      initAudioContext();
      triggerStickerPhysics();
    });
  }

  const btnTestVoice = document.getElementById('btn-test-voice');
  if (btnTestVoice) {
    btnTestVoice.addEventListener('click', () => {
      initAudioContext();
      triggerCreatorVoice();
    });
  }

  const btnTestCreatorJumpscare = document.getElementById('btn-test-creator-jumpscare');
  if (btnTestCreatorJumpscare) {
    btnTestCreatorJumpscare.addEventListener('click', () => {
      initAudioContext();
      triggerCreatorJumpscare();
    });
  }

  // 3. Auth Flow Actions
  const btnGoogleLogin = document.getElementById('btn-google-login');
  if (btnGoogleLogin) {
    btnGoogleLogin.addEventListener('click', handleGoogleLogin);
  }

  const btnSaveUsername = document.getElementById('btn-save-username');
  if (btnSaveUsername) {
    btnSaveUsername.addEventListener('click', handleSaveUsername);
  }

  const btnLogout = document.getElementById('btn-logout');
  if (btnLogout) {
    btnLogout.addEventListener('click', handleLogout);
  }

  // Input validation clearing on keypress
  const usernameInput = document.getElementById('username-input');
  if (usernameInput) {
    usernameInput.addEventListener('input', () => {
      const errorMsg = document.getElementById('username-error');
      if (errorMsg) errorMsg.style.display = 'none';
      (usernameInput as HTMLInputElement).style.borderColor = 'var(--primary-500)';
      (usernameInput as HTMLInputElement).style.boxShadow = '0 0 0 4px rgba(79, 124, 255, 0.15)';
    });
  }

  // 4. Test Widget triggers (Overview Tab)
  const btnJumpscare = document.getElementById('btn-test-jumpscare');
  const btnDonate = document.getElementById('btn-test-donate');

  if (btnJumpscare) {
    btnJumpscare.addEventListener('click', triggerJumpscare);
  }

  if (btnDonate) {
    btnDonate.addEventListener('click', trigger3DDonate);
  }

  // 5. Sidebar Link Active Toggles
  const navLinks = document.querySelectorAll('.nav-item a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.forEach(l => l.parentElement?.classList.remove('active'));
      link.parentElement?.classList.add('active');
    });
  });

  // 6. OBS Simulation Toggles
  const toggleTransparency = document.getElementById('setting-transparency') as HTMLInputElement;
  const obsScreen = document.getElementById('obs-screen');
  
  if (toggleTransparency && obsScreen) {
    toggleTransparency.addEventListener('change', () => {
      if (toggleTransparency.checked) {
        obsScreen.style.backgroundImage = `
          linear-gradient(45deg, #09090b 25%, transparent 25%), 
          linear-gradient(-45deg, #09090b 25%, transparent 25%), 
          linear-gradient(45deg, transparent 75%, #09090b 75%), 
          linear-gradient(-45deg, transparent 75%, #09090b 75%)
        `;
        obsScreen.style.backgroundColor = '#050507';
      } else {
        obsScreen.style.backgroundImage = 'none';
        obsScreen.style.backgroundColor = '#000000';
      }
    });
  }

  // 7. Jumpscare Configuration Page Bindings
  const btnTriggerTestJumpscare = document.getElementById('btn-trigger-test-jumpscare');
  if (btnTriggerTestJumpscare) {
    btnTriggerTestJumpscare.addEventListener('click', () => {
      initAudioContext();
      jumpscareQueueCount++;
      const queueLabel = document.getElementById('label-pending-scares');
      if (queueLabel) {
        queueLabel.textContent = `Pending Scares: ${jumpscareQueueCount}`;
      }
      processJumpscareConfigQueue();
    });
  }

  const btnClearScareQueue = document.getElementById('btn-clear-scare-queue');
  if (btnClearScareQueue) {
    btnClearScareQueue.addEventListener('click', () => {
      jumpscareQueueCount = 0;
      const queueLabel = document.getElementById('label-pending-scares');
      if (queueLabel) {
        queueLabel.textContent = `Pending Scares: 0`;
      }
    });
  }

  const volumeSliderJumpscare = document.getElementById('slider-jumpscare-volume') as HTMLInputElement;
  const labelVolumeJumpscare = document.getElementById('label-jumpscare-volume');
  if (volumeSliderJumpscare && labelVolumeJumpscare) {
    volumeSliderJumpscare.addEventListener('input', () => {
      labelVolumeJumpscare.textContent = `${volumeSliderJumpscare.value}%`;
    });
  }

  const btnSaveJumpscareConfig = document.getElementById('btn-save-jumpscare-config');
  if (btnSaveJumpscareConfig) {
    btnSaveJumpscareConfig.addEventListener('click', () => {
      const originalText = btnSaveJumpscareConfig.innerHTML;
      btnSaveJumpscareConfig.innerHTML = 'Saved!';
      btnSaveJumpscareConfig.style.background = 'var(--success)';
      btnSaveJumpscareConfig.style.boxShadow = '0 4px 14px rgba(22, 196, 127, 0.4)';
      
      setTimeout(() => {
        btnSaveJumpscareConfig.innerHTML = originalText;
        btnSaveJumpscareConfig.style.background = '';
        btnSaveJumpscareConfig.style.boxShadow = '';
      }, 2000);
    });
  }

  // 8. Platform Settings & Security Inner Navigation
  const settingsTabItems = document.querySelectorAll('.settings-sidebar-item');
  const settingsViews = [
    { name: 'profile', el: document.getElementById('view-setting-profile') },
    { name: 'payout', el: document.getElementById('view-setting-payout') }
  ];

  settingsTabItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetTab = item.getAttribute('data-setting-tab');
      if (!targetTab) return;

      // Update sidebar active classes
      settingsTabItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      // Toggle views
      settingsViews.forEach(v => {
        if (v.el) {
          if (v.name === targetTab) {
            v.el.style.display = 'block';
          } else {
            v.el.style.display = 'none';
          }
        }
      });
    });
  });

  // 9. Interactive Payout & KYC Step-by-Step Verification
  let isEmailVerified = false;
  let isPhoneVerified = false;

  const btnVerifyEmail = document.getElementById('btn-kyc-verify-email');
  const btnSubmitEmailOtp = document.getElementById('btn-kyc-submit-email-otp');
  const emailInput = document.getElementById('kyc-email-input') as HTMLInputElement;
  const emailOtpGroup = document.getElementById('kyc-email-otp-group');
  const emailStatus = document.getElementById('kyc-email-status');

  const btnVerifyPhone = document.getElementById('btn-kyc-verify-phone');
  const btnSubmitPhoneOtp = document.getElementById('btn-kyc-submit-phone-otp');
  const phoneInput = document.getElementById('kyc-phone-input') as HTMLInputElement;
  const phoneOtpGroup = document.getElementById('kyc-phone-otp-group');
  const phoneStatus = document.getElementById('kyc-phone-status');

  const bankContainer = document.getElementById('kyc-bank-container');
  const bankLockedBanner = document.getElementById('kyc-bank-locked-banner');
  const btnConnectBank = document.getElementById('btn-kyc-connect-bank');
  const kycSuccessBanner = document.getElementById('kyc-success-banner');

  function checkUnlockBank() {
    if (isEmailVerified && isPhoneVerified && bankContainer && bankLockedBanner) {
      bankLockedBanner.style.display = 'none';
      bankContainer.style.opacity = '1.0';
      bankContainer.style.pointerEvents = 'auto';
    }
  }

  if (btnVerifyEmail && emailOtpGroup && btnSubmitEmailOtp && emailStatus && emailInput) {
    btnVerifyEmail.addEventListener('click', () => {
      if (emailInput.value.trim().indexOf('@') === -1) {
        alert('กรุณากรอกอีเมลที่ถูกต้อง');
        return;
      }
      emailOtpGroup.style.display = 'flex';
      btnVerifyEmail.textContent = 'ส่งรหัสใหม่';
    });

    btnSubmitEmailOtp.addEventListener('click', () => {
      isEmailVerified = true;
      emailOtpGroup.style.display = 'none';
      emailStatus.innerHTML = '✅ ยืนยันอีเมลสำเร็จ (streamer@mickylive.tv)';
      emailStatus.style.color = 'var(--success)';
      (btnVerifyEmail as HTMLButtonElement).disabled = true;
      emailInput.disabled = true;
      checkUnlockBank();
    });
  }

  if (btnVerifyPhone && phoneOtpGroup && btnSubmitPhoneOtp && phoneStatus && phoneInput) {
    btnVerifyPhone.addEventListener('click', () => {
      const phoneVal = phoneInput.value.trim();
      if (!phoneVal || phoneVal.length < 9) {
        alert('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง');
        return;
      }
      phoneOtpGroup.style.display = 'flex';
      btnVerifyPhone.textContent = 'ส่งรหัสใหม่';
    });

    btnSubmitPhoneOtp.addEventListener('click', () => {
      isPhoneVerified = true;
      phoneOtpGroup.style.display = 'none';
      phoneStatus.innerHTML = `✅ ยืนยันเบอร์โทรศัพท์สำเร็จ (${phoneInput.value})`;
      phoneStatus.style.color = 'var(--success)';
      (btnVerifyPhone as HTMLButtonElement).disabled = true;
      phoneInput.disabled = true;
      checkUnlockBank();
    });
  }

  if (btnConnectBank && bankContainer && kycSuccessBanner) {
    btnConnectBank.addEventListener('click', () => {
      const bankAccNum = (document.getElementById('kyc-bank-account-num') as HTMLInputElement)?.value.trim();
      const bankAccName = (document.getElementById('kyc-bank-account-name') as HTMLInputElement)?.value.trim();

      if (!bankAccNum || !bankAccName) {
        alert('กรุณากรอกข้อมูลเลขที่บัญชีและชื่อบัญชีธนาคารให้ครบถ้วน');
        return;
      }

      // Hide bank form, show success banner
      bankContainer.style.display = 'none';
      kycSuccessBanner.style.display = 'flex';
    });
  }
});


