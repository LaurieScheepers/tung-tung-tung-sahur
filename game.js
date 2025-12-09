/* ============================================
   TUNG TUNG TUNG SAHUR GAME - GAME LOGIC
   Endless difficulty scaling - survive as long as you can!
   ============================================ */

/* ============================================
   PARTICLE SYSTEM CLASS
   Canvas-based particles for visual effects
   ============================================ */
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particle-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.isRunning = false;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }

    stop() {
        this.isRunning = false;
        this.particles = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    animate() {
        if (!this.isRunning) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.particles = this.particles.filter(p => p.life > 0);
        this.particles.forEach(p => {
            p.update();
            p.draw(this.ctx);
        });
        if (this.particles.length > 0) {
            requestAnimationFrame(() => this.animate());
        } else {
            this.isRunning = false;
        }
    }

    emit(x, y, type = 'success', count = 15) {
        const colours = {
            success: ['#ffd700', '#ffaa00', '#ff6600', '#00ff88'],
            fast: ['#00fff7', '#00aaff', '#b537f2', '#ff00ff'],
            combo: ['#ff2d6a', '#ff6600', '#ffd700', '#ff0000'],
            miss: ['#ff3333', '#ff0000', '#aa0000', '#660000'],
            levelUp: ['#ffd700', '#00ff88', '#00fff7', '#b537f2', '#ff2d6a']
        };
        const cols = colours[type] || colours.success;
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, cols[Math.floor(Math.random() * cols.length)], type));
        }
        this.start();
    }

    burstRing(x, y, colour = '#ffd700', count = 24) {
        const angleStep = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
            const angle = i * angleStep;
            const p = new Particle(x, y, colour, 'ring');
            p.vx = Math.cos(angle) * (3 + Math.random() * 2);
            p.vy = Math.sin(angle) * (3 + Math.random() * 2);
            this.particles.push(p);
        }
        this.start();
    }

    trail(x, y, colour = '#00fff7') {
        for (let i = 0; i < 3; i++) {
            const p = new Particle(x + (Math.random() - 0.5) * 20, y + (Math.random() - 0.5) * 20, colour, 'trail');
            p.life = 20;
            p.size = 4 + Math.random() * 4;
            this.particles.push(p);
        }
        this.start();
    }
}

class Particle {
    constructor(x, y, colour, type = 'default') {
        this.x = x;
        this.y = y;
        this.colour = colour;
        this.type = type;
        this.size = type === 'ring' ? 4 : (3 + Math.random() * 6);
        this.life = type === 'trail' ? 20 : (40 + Math.random() * 30);
        this.maxLife = this.life;
        this.gravity = type === 'miss' ? 0.15 : 0.08;
        if (type === 'ring') {
            this.vx = 0;
            this.vy = 0;
            this.gravity = 0;
        } else {
            this.vx = (Math.random() - 0.5) * 8;
            this.vy = (Math.random() - 0.5) * 8 - 3;
        }
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *= 0.98;
        this.life--;
        this.rotation += this.rotationSpeed;
    }

    draw(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = alpha;
        if (this.type === 'combo') {
            ctx.beginPath();
            ctx.moveTo(0, -this.size);
            ctx.lineTo(this.size * 0.6, this.size);
            ctx.lineTo(-this.size * 0.6, this.size);
            ctx.closePath();
            ctx.fillStyle = this.colour;
            ctx.shadowColor = this.colour;
            ctx.shadowBlur = 10;
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, this.size * alpha, 0, Math.PI * 2);
            ctx.fillStyle = this.colour;
            ctx.shadowColor = this.colour;
            ctx.shadowBlur = 15;
            ctx.fill();
        }
        ctx.restore();
    }
}

// ============================================
// CONFIGURATION
// ============================================

// Set your custom image URL here. Leave as-is for SVG fallback.
const IMAGE_URL = './tung_tung_tung_sahur.jpeg';

// SVG fallback images for the Tung Sahur character
const SVG_NORMAL = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect x="70" y="20" width="60" height="120" fill="%23d4a574" rx="5"/><circle cx="85" cy="60" r="12" fill="%23000"/><circle cx="115" cy="60" r="12" fill="%23000"/><circle cx="87" cy="62" r="5" fill="%23fff"/><circle cx="117" cy="62" r="5" fill="%23fff"/><ellipse cx="100" cy="90" rx="8" ry="12" fill="%23000"/><path d="M 80 110 Q 100 120 120 110" stroke="%23000" stroke-width="3" fill="none"/><rect x="60" y="140" width="15" height="60" fill="%23d4a574" rx="3"/><rect x="125" y="140" width="15" height="60" fill="%23d4a574" rx="3"/><rect x="75" y="200" width="15" height="80" fill="%23d4a574" rx="3"/><rect x="110" y="200" width="15" height="80" fill="%23d4a574" rx="3"/><ellipse cx="82.5" cy="285" rx="12" ry="8" fill="%23a67c52"/><ellipse cx="117.5" cy="285" rx="12" ry="8" fill="%23a67c52"/><rect x="130" y="160" width="10" height="80" fill="%238b4513" transform="rotate(-30 135 200)"/></svg>';

const SVG_ANGRY = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect x="70" y="20" width="60" height="120" fill="%23d4a574" rx="5"/><circle cx="85" cy="60" r="12" fill="%23000"/><circle cx="115" cy="60" r="12" fill="%23000"/><circle cx="87" cy="62" r="3" fill="%23f00"/><circle cx="117" cy="62" r="3" fill="%23f00"/><path d="M 80 110 Q 100 100 120 110" stroke="%23000" stroke-width="3" fill="none"/><rect x="60" y="140" width="15" height="60" fill="%23d4a574" rx="3"/><rect x="125" y="140" width="15" height="60" fill="%23d4a574" rx="3"/><rect x="75" y="200" width="15" height="80" fill="%23d4a574" rx="3"/><rect x="110" y="200" width="15" height="80" fill="%23d4a574" rx="3"/><rect x="150" y="80" width="15" height="120" fill="%238b4513" transform="rotate(45 157 140)"/></svg>';

/* ============================================
   IMAGE CACHE CLASS
   Handles caching of character images for offline play
   ============================================ */
class ImageCache {
    constructor() {
        this.cacheName = 'tung-sahur-v1';
        this.imageLoaded = false;
        this.useCustomImage = false;
    }

    /**
     * Attempts to cache the image from the given URL
     * @param {string} url - The image URL to cache
     * @returns {Promise<boolean>} - True if caching succeeded
     */
    async cacheImage(url) {
        // Skip caching if URL is invalid or placeholder
        if (!url || url.includes('githubusercontent.com/user/repo')) return false;

        try {
            const cache = await caches.open(this.cacheName);
            const response = await fetch(url, { mode: 'cors' });

            if (response.ok) {
                await cache.put(url, response.clone());
                this.imageLoaded = true;
                this.useCustomImage = true;
                return true;
            }
        } catch (error) {
            console.log('Image cache failed, using SVG fallback');
        }
        return false;
    }

    /**
     * Retrieves cached image from storage
     * @param {string} url - The image URL to retrieve
     * @returns {Promise<Response|null>} - Cached response or null
     */
    async getImage(url) {
        // Skip if URL is invalid or placeholder
        if (!url || url.includes('githubusercontent.com/user/repo')) return null;

        try {
            const cache = await caches.open(this.cacheName);
            const response = await cache.match(url);

            if (response) {
                this.imageLoaded = true;
                this.useCustomImage = true;
                return response;
            }
        } catch (error) {
            console.log('Cache read failed');
        }
        return null;
    }
}

/* ============================================
   GAME CLASS
   Main game logic and state management
   ============================================ */
class Game {
    constructor() {
        // Game state variables
        this.score = 0;
        this.coins = 0;
        this.misses = 0;
        this.penalties = 0;            // Early click penalties
        this.level = 1;
        this.highScore = this.loadHighScore();

        // Fastest finger tracking
        this.fastestReaction = Infinity;
        this.currentReactionStart = 0;

        // Enhanced lives system - separate pools for balance
        this.maxMissLives = 5;      // Lives for missed drums
        this.maxPenaltyLives = 5;   // Lives for early taps
        this.missLives = 5;         // Current miss lives
        this.penaltyLives = 5;      // Current penalty lives
        this.maxLives = 3;          // Legacy - for cheat code compatibility

        // NEW: Adaptive difficulty tracking
        this.reactionTimeHistory = [];     // Stores last 15 reaction times
        this.averageReactionTime = 0;      // Rolling average
        this.difficultyMultiplier = 1.0;   // Scales 0.5x - 3.0x based on speed

        // NEW: Combo system
        this.comboCount = 0;               // Consecutive successful fast taps
        this.comboMultiplier = 1;          // Score multiplier (1x, 2x, 3x, 5x, 10x)
        this.personalBestBeats = 0;        // Times beaten personal best in a row
        this.consecutiveSuccesses = 0;     // Any successful taps in a row

        // NEW: Checkpoint system
        this.successfulTapsCount = 0;      // Tracks consecutive successful taps
        this.currentCheckpoint = null;     // Stored checkpoint data
        this.checkpointReady = false;      // Whether checkpoint can be saved

        // NEW: Extended difficulty tiers for advanced players
        this.difficultyTiers = [
            { name: 'Gentle Wake-Up', min: 1, max: 5, class: 'difficulty-tier-gentle' },
            { name: 'Morning Stretch', min: 6, max: 10, class: 'difficulty-tier-morning' },
            { name: 'Getting Serious', min: 11, max: 15, class: 'difficulty-tier-serious' },
            { name: 'Drum Master', min: 16, max: 20, class: 'difficulty-tier-master' },
            { name: 'Speed Demon', min: 21, max: 30, class: 'difficulty-tier-speed' },
            { name: "Tung Sahur's Challenge", min: 31, max: 40, class: 'difficulty-tier-challenge' },
            { name: 'Legendary Drummer', min: 41, max: 50, class: 'difficulty-tier-legendary' },
            { name: 'Godlike Reflexes', min: 51, max: 60, class: 'difficulty-tier-godlike' },
            { name: 'Time Bender', min: 61, max: 75, class: 'difficulty-tier-timebender' },
            { name: "Sahur's Avatar", min: 76, max: 100, class: 'difficulty-tier-avatar' },
            { name: 'Transcendent', min: 101, max: Infinity, class: 'difficulty-tier-transcendent' }
        ];

        // Game flow control flags
        this.isWaiting = false;        // Waiting for player to tap
        this.isDebouncing = false;     // Preventing double-taps
        this.cheatCodeActive = false;  // Cheat code input visibility
        this.isPaused = false;         // Game pause state

        // NEW: Advanced trick state flags
        this.currentCallIsDontTap = false;      // Reverse psychology flag
        this.currentCallIsSpeedTrap = false;    // Speed trap flag
        this.speedTrapMinimum = 0;              // Minimum reaction time for speed trap
        this.panicSequenceActive = false;       // Panic mode sequence in progress
        this.panicSequenceCount = 0;            // Panic sequence counter
        this.doubleTapRequired = false;         // Double-tap demand flag
        this.doubleTapCount = 0;                // Double-tap counter
        this.lastTapTime = 0;                   // For double-tap timing
        this.timeDilationMultiplier = 1.0;      // Timer display speed manipulation
        this.mirrorModeActive = false;          // Mirror mode positioning flag

        // Timeout references for cleanup
        this.callTimeout = null;
        this.responseTimeout = null;
        this.fadeInterval = null;
        this.timerInterval = null;     // Timer animation interval

        // Resource tracking for comprehensive cleanup
        this.activeIntervals = new Set();  // Track all setInterval IDs
        this.activeTimeouts = new Set();   // Track all setTimeout IDs
        this.activeAnimations = new Set(); // Track all requestAnimationFrame IDs

        // Timer state
        this.timerStartTime = 0;
        this.timerDuration = 0;

        // NEW: Much easier starting difficulty for 4.5 year old
        this.baseDelay = 3500;         // Time between calls (ms) - starts very slow
        this.responseWindow = 3000;    // Time player has to respond (ms) - very generous
        this.debounceTime = 200;       // Minimum time between taps (ms)
        this.buttonSize = 200;         // Tap button size (px) - starts bigger
        this.invisibleDuration = 0;    // Duration button is invisible (ms)

        // Image management
        this.imageCache = new ImageCache();
        this.cachedImageUrl = null;

        // Cache DOM element references for better performance
        this.elements = {
            startScreen: document.getElementById('start-screen'),
            gameScreen: document.getElementById('game-screen'),
            gameOverScreen: document.getElementById('game-over-screen'),
            startBtn: document.getElementById('start-btn'),
            restartBtn: document.getElementById('restart-btn'),
            tapArea: document.getElementById('tap-area'),
            scoreDisplay: document.getElementById('score'),
            coinsDisplay: document.getElementById('coins'),
            highScoreDisplay: document.getElementById('high-score'),
            missesDisplay: document.getElementById('misses'),
            penaltiesDisplay: document.getElementById('penalties'),
            levelDisplay: document.getElementById('level'),
            finalScore: document.getElementById('final-score'),
            callIndicator: document.getElementById('call-indicator'),
            tungChar: document.getElementById('tung-character'),
            characterArea: document.getElementById('character-area'),
            timerContainer: document.getElementById('timer-container'),
            timerBar: document.getElementById('timer-bar'),
            timerText: document.getElementById('timer-text'),
            fastestFingerDisplay: document.getElementById('fastest-finger'),
            fakeHint: document.getElementById('fake-hint'),
            cheatContainer: document.getElementById('cheat-container'),
            cheatInput: document.getElementById('cheat-input'),
            cheatSubmit: document.getElementById('cheat-submit'),
            // NEW: Difficulty tier elements
            difficultyTierBadge: document.getElementById('difficulty-tier-badge'),
            difficultyTierName: document.getElementById('difficulty-tier-name'),
            // NEW: Combo elements
            comboDisplay: document.getElementById('combo-display'),
            comboText: document.getElementById('combo-text'),
            comboCount: document.getElementById('combo-count'),
            scoreMultiplier: document.getElementById('score-multiplier'),
            // NEW: Checkpoint elements
            checkpointIndicator: document.getElementById('checkpoint-indicator'),
            checkpointStatus: document.getElementById('checkpoint-status'),
            checkpointInfo: document.getElementById('checkpoint-info'),
            checkpointTierName: document.getElementById('checkpoint-tier-name'),
            checkpointLevel: document.getElementById('checkpoint-level'),
            checkpointScore: document.getElementById('checkpoint-score'),
            resumeCheckpointBtn: document.getElementById('resume-checkpoint-btn'),
            // NEW: Reaction trend indicator
            reactionTrend: document.getElementById('reaction-trend'),
            // NEW: Lives display (combined misses + penalties)
            livesDisplay: document.getElementById('lives'),
            // NEW: Trick indicator elements
            trickIndicator: document.getElementById('trick-indicator'),
            trickIcon: document.getElementById('trick-icon'),
            trickName: document.getElementById('trick-name'),
            // Pause screen elements
            pauseBtn: document.getElementById('pause-btn'),
            pauseScreen: document.getElementById('pause-screen'),
            resumeBtn: document.getElementById('resume-btn'),
            quitBtn: document.getElementById('quit-btn')
        };

        // NEW: Trick names for display
        this.trickNames = {
            'delayed': 'SLEEPY SAHUR',
            'wrong_color': 'COLOUR TRICK',
            'silent': 'QUIET MODE',
            'double': 'DOUBLE TROUBLE',
            'moving': 'BOUNCY!',
            'flickering': 'BLINKY',
            'reverse_psychology': 'WAIT TO WIN!',
            'phantom_drum': 'GHOST BEAT',
            'ghost_input': 'GHOST!',
            'speed_trap': 'NOT TOO FAST!',
            'time_dilation': 'TIME WARP',
            'panic_mode': 'PANIC!',
            'double_tap': 'TAP TAP!',
            'decoy_barrage': 'DECOYS!',
            'mirror_mode': 'MIRROR',
            'morphing_button': 'SHAPE SHIFTER',
            'spin_cycle': 'SPIN CYCLE!',
            'size_chaos': 'SIZE CHAOS!',
            'gravity_drop': 'GRAVITY DROP!',
            'orbit_mode': 'ORBIT MODE!',
            'bounce_madness': 'BOUNCE MADNESS!',
            'corner_ambush': 'CORNER AMBUSH!',
            'fake_out': 'FAKE OUT!',
            'invisible_button': 'NOW YOU SEE ME...',
            'countdown_bomb': 'COUNTDOWN BOMB!',
            'clone_army': 'CLONE ARMY!',
            'strobe_light': 'STROBE LIGHT!',
            'screen_flip': 'UPSIDE DOWN!',
            'blur_vision': 'BLUR VISION!',
            'whisper_mode': 'WHISPER MODE!',
            'chaos_storm': 'CHAOS STORM!!!'
        };

        this.trickInstructions = {
            'delayed': 'TAP when ready',
            'wrong_color': 'Still TAP!',
            'silent': 'TAP (no sound)',
            'double': 'TAP once only',
            'moving': 'Chase & TAP!',
            'flickering': 'TAP the button',
            'reverse_psychology': "DON'T TAP - WAIT!",
            'phantom_drum': 'WAIT for visual',
            'ghost_input': 'WAIT for real',
            'speed_trap': 'TAP after 0.3s',
            'time_dilation': 'Timer lies!',
            'panic_mode': 'TAP fast!',
            'double_tap': 'TAP twice!',
            'decoy_barrage': 'Find REAL one',
            'mirror_mode': 'Button moved!',
            'morphing_button': 'TAP any shape',
            'spin_cycle': 'TAP the spinner!',
            'size_chaos': 'TAP any size!',
            'gravity_drop': 'Catch it falling!',
            'orbit_mode': 'Chase the orbit!',
            'bounce_madness': 'Catch the bounce!',
            'corner_ambush': 'Find the corner!',
            'fake_out': 'WAIT - not real!',
            'invisible_button': 'Remember location!',
            'countdown_bomb': 'TAP on ZERO!',
            'clone_army': 'Find the REAL one!',
            'strobe_light': 'TAP in the flash!',
            'screen_flip': 'Upside down TAP!',
            'blur_vision': 'TAP through blur!',
            'whisper_mode': 'Listen carefully!',
            'chaos_storm': 'GOOD LUCK!'
        };

        this.waitToWinTricks = ['reverse_psychology'];
        this.currentCallShouldWait = false;

        // Audio context for sound generation
        this.audioContext = null;

        // Particle system for visual effects
        this.particleSystem = null;

        // Combo fire element reference
        this.comboFireElement = null;

        // Initialize the game
        this.init();
    }

    /**
     * Initialize game: load character image and bind events
     */
    async init() {
        this.setCharacterImage(SVG_NORMAL);
        await this.loadCharacterImage();
        this.bindEvents();
        this.updateHighScoreDisplay();
        this.particleSystem = new ParticleSystem();
    }

    /* ============================================
       HIGH SCORE MANAGEMENT
       ============================================ */

    /**
     * Load high score from localStorage
     * @returns {number} - The saved high score or 0
     */
    loadHighScore() {
        try {
            return parseInt(localStorage.getItem('tungSahurHighScore') || '0');
        } catch {
            return 0;
        }
    }

    /**
     * Save high score to localStorage
     */
    saveHighScore() {
        try {
            localStorage.setItem('tungSahurHighScore', this.highScore.toString());
        } catch { }
    }

    /**
     * Update high score display in HUD
     */
    updateHighScoreDisplay() {
        this.elements.highScoreDisplay.textContent = this.highScore;
    }

    /**
     * Update lives display - shows combined remaining lives
     */
    updateLivesDisplay() {
        const totalRemaining = this.missLives + this.penaltyLives;
        if (this.elements.livesDisplay) {
            this.elements.livesDisplay.textContent = totalRemaining;
            const livesItem = this.elements.livesDisplay.parentElement;
            if (totalRemaining <= 3) {
                livesItem.classList.add('danger');
            } else {
                livesItem.classList.remove('danger');
            }
        }
    }

    /**
     * Award bonus lives at level milestones
     */
    checkLifeBonus() {
        if (this.level % 10 === 0 && this.level > 0) {
            const bonusLives = 1;
            this.maxMissLives = Math.min(this.maxMissLives + bonusLives, 8);
            this.maxPenaltyLives = Math.min(this.maxPenaltyLives + bonusLives, 8);
            this.missLives = Math.min(this.missLives + bonusLives, this.maxMissLives);
            this.penaltyLives = Math.min(this.penaltyLives + bonusLives, this.maxPenaltyLives);
            this.showLifeBonus();
        }
    }

    /**
     * Show life bonus notification
     */
    showLifeBonus() {
        const hint = document.createElement('div');
        hint.className = 'reaction-feedback feedback-great';
        hint.textContent = '+1 LIFE!';
        this.elements.characterArea.appendChild(hint);
        setTimeout(() => hint.remove(), 800);
    }

    /**
     * Regenerate penalty life after sustained success
     */
    checkLifeRegeneration() {
        if (this.consecutiveSuccesses > 0 && this.consecutiveSuccesses % 20 === 0) {
            if (this.penaltyLives < this.maxPenaltyLives) {
                this.penaltyLives++;
                this.showLifeRegen();
                this.updateLivesDisplay();
            }
        }
    }

    /**
     * Show life regeneration notification
     */
    showLifeRegen() {
        const hint = document.createElement('div');
        hint.className = 'reaction-feedback feedback-perfect';
        hint.textContent = 'LIFE RESTORED!';
        this.elements.characterArea.appendChild(hint);
        setTimeout(() => hint.remove(), 800);
    }

    /* ============================================
       CHARACTER IMAGE LOADING
       ============================================ */

    /**
     * Load character image from cache or network
     */
    async loadCharacterImage() {
        this.elements.tungChar.classList.add('loading');

        // Try to get cached image first
        const cached = await this.imageCache.getImage(IMAGE_URL);
        if (cached) {
            const blob = await cached.blob();
            this.cachedImageUrl = URL.createObjectURL(blob);
            this.setCharacterImage(this.cachedImageUrl);
            this.elements.tungChar.classList.remove('loading');
            return;
        }

        // If not cached, try to fetch and cache it
        const success = await this.imageCache.cacheImage(IMAGE_URL);
        if (success) {
            const cached = await this.imageCache.getImage(IMAGE_URL);
            if (cached) {
                const blob = await cached.blob();
                this.cachedImageUrl = URL.createObjectURL(blob);
                this.setCharacterImage(this.cachedImageUrl);
            }
        }

        this.elements.tungChar.classList.remove('loading');
    }

    /**
     * Set character background image
     * @param {string} url - Image URL or data URL
     */
    setCharacterImage(url) {
        this.elements.tungChar.style.backgroundImage = `url("${url}")`;
    }

    /* ============================================
       EVENT BINDING
       ============================================ */

    /**
     * Bind event listeners to UI elements
     * NEW: Added cheat code and keyboard shortcuts
     */
    bindEvents() {
        // Start button
        this.elements.startBtn.addEventListener('click', () => this.start());

        // Restart button
        this.elements.restartBtn.addEventListener('click', () => this.restart());

        // Tap area (main game button) - handler for both click and touch
        const handleTapInput = (e) => {
            e.stopPropagation();
            e.preventDefault();
            if (!this.isWaiting && !this.isDebouncing) {
                this.handleEarlyClick();
            } else if (this.isWaiting) {
                this.handleTap();
            }
        };
        this.elements.tapArea.addEventListener('click', handleTapInput);
        this.elements.tapArea.addEventListener('touchend', handleTapInput, { passive: false });

        // Miss click detection (clicking anywhere else during wait)
        this.elements.gameScreen.addEventListener('click', (e) => {
            if (this.isWaiting && e.target !== this.elements.tapArea) {
                this.handleMissClick();
            }
        });

        // NEW: Keyboard shortcut to open cheat code (triple press 'c')
        let cPressCount = 0;
        let cPressTimer = null;
        document.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'c') {
                cPressCount++;
                clearTimeout(cPressTimer);

                if (cPressCount === 3) {
                    this.toggleCheatCode();
                    cPressCount = 0;
                } else {
                    cPressTimer = setTimeout(() => {
                        cPressCount = 0;
                    }, 800);
                }
            }
        });

        // NEW: Cheat code submission
        this.elements.cheatSubmit.addEventListener('click', () => this.submitCheatCode());
        this.elements.cheatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.submitCheatCode();
            }
        });

        // NEW: Resume from checkpoint button
        this.elements.resumeCheckpointBtn.addEventListener('click', () => this.resumeFromCheckpoint());

        // Pause functionality
        if (this.elements.pauseBtn) {
            this.elements.pauseBtn.addEventListener('click', () => this.pauseGame());
        }
        if (this.elements.resumeBtn) {
            this.elements.resumeBtn.addEventListener('click', () => this.resumeGame());
        }
        if (this.elements.quitBtn) {
            this.elements.quitBtn.addEventListener('click', () => this.quitToMenu());
        }
    }

    /* ============================================
       SAFE RESOURCE WRAPPERS
       Auto-track timeouts/intervals for cleanup
       ============================================ */

    /**
     * Safe setTimeout that auto-tracks for cleanup
     */
    safeSetTimeout(callback, delay) {
        const id = setTimeout(() => {
            callback();
            this.activeTimeouts.delete(id);
        }, delay);
        this.activeTimeouts.add(id);
        return id;
    }

    /**
     * Safe setInterval that auto-tracks for cleanup
     */
    safeSetInterval(callback, delay) {
        const id = setInterval(callback, delay);
        this.activeIntervals.add(id);
        return id;
    }

    /**
     * Safe requestAnimationFrame that auto-tracks for cleanup
     */
    safeRequestAnimationFrame(callback) {
        const id = requestAnimationFrame(callback);
        this.activeAnimations.add(id);
        return id;
    }

    /* ============================================
       RESOURCE CLEANUP
       ============================================ */

    /**
     * Comprehensive cleanup of all game resources
     * Prevents audio glitches and memory leaks
     */
    cleanupAllResources() {
        // Clear all tracked timeouts
        this.activeTimeouts.forEach(id => clearTimeout(id));
        this.activeTimeouts.clear();

        // Clear all tracked intervals
        this.activeIntervals.forEach(id => clearInterval(id));
        this.activeIntervals.clear();

        // Cancel all tracked animation frames
        this.activeAnimations.forEach(id => cancelAnimationFrame(id));
        this.activeAnimations.clear();

        // Clear legacy timeout/interval references
        if (this.callTimeout) clearTimeout(this.callTimeout);
        if (this.responseTimeout) clearTimeout(this.responseTimeout);
        if (this.fadeInterval) clearInterval(this.fadeInterval);

        this.callTimeout = null;
        this.responseTimeout = null;
        this.fadeInterval = null;

        // Stop timer animation
        this.stopTimer();

        // Remove any dynamically created DOM elements
        document.querySelectorAll('.decoy-sahur').forEach(el => el.remove());

        // Reset all trick state flags to prevent state bleed
        this.currentCallIsDontTap = false;
        this.currentCallIsSpeedTrap = false;
        this.currentCallShouldWait = false;
        this.speedTrapMinimum = 0;
        this.panicSequenceActive = false;
        this.panicSequenceCount = 0;
        this.doubleTapRequired = false;
        this.doubleTapCount = 0;
        this.timeDilationMultiplier = 1.0;
        this.mirrorModeActive = false;

        // Reset button styling and animations
        this.elements.tapArea.className = '';
        this.elements.tapArea.style.animation = '';
        this.elements.tapArea.style.opacity = '1';
        this.elements.tapArea.style.zIndex = '10';
        this.elements.tapArea.style.filter = 'none';

        // Reset call indicator styling
        this.elements.callIndicator.style.color = '#ffd700';
        this.elements.callIndicator.style.border = 'none';
        this.elements.callIndicator.style.padding = '0';
        this.elements.callIndicator.style.animation = '';
        this.elements.callIndicator.style.fontSize = '4rem';
        this.elements.callIndicator.style.filter = 'none';

        // Reset screen styling
        this.elements.gameScreen.style.border = '5px solid #e94560';
        this.elements.gameScreen.style.boxShadow = '0 0 50px rgba(233, 69, 96, 0.5)';

        // Suspend audio context to stop all scheduled audio immediately
        if (this.audioContext && this.audioContext.state === 'running') {
            this.audioContext.suspend();
        }
    }

    /* ============================================
       GAME FLOW CONTROL
       ============================================ */

    /**
     * Start the game
     */
    start() {
        // Initialize audio context (must be done after user interaction)
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } else if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        // Show game screen
        this.elements.startScreen.classList.add('hidden');
        this.elements.gameScreen.style.display = 'block';

        // Start difficulty mechanics
        this.startFadeCycle();
        this.scheduleNextCall();
    }

    /**
     * Start the fade cycle that makes the screen darker periodically
     * This adds difficulty by reducing visibility
     * Uses safe wrapper for cleanup
     */
    startFadeCycle() {
        // Don't start fading until level 8 (kid-friendly early game)
        if (this.level < 8) {
            return;
        }

        // Fade more frequently as level increases (very gradual)
        const fadeFrequency = Math.max(12000 - (this.level * 200), 4000);

        this.fadeInterval = this.safeSetInterval(() => {
            this.elements.gameScreen.classList.add('fade-out');

            // Fade back in after 500ms
            this.safeSetTimeout(() => {
                this.elements.gameScreen.classList.remove('fade-out');
                this.elements.gameScreen.classList.add('fade-in');

                this.safeSetTimeout(() => {
                    this.elements.gameScreen.classList.remove('fade-in');
                }, 500);
            }, 500);
        }, fadeFrequency);
    }

    /* ============================================
       DIFFICULTY TIER SYSTEM
       ============================================ */

    /**
     * Get current difficulty tier based on level
     */
    getDifficultyTier() {
        for (let tier of this.difficultyTiers) {
            if (this.level >= tier.min && this.level <= tier.max) {
                return tier;
            }
        }
        return this.difficultyTiers[this.difficultyTiers.length - 1]; // Default to legendary
    }

    /**
     * Update difficulty tier display
     */
    updateDifficultyTier() {
        const tier = this.getDifficultyTier();

        // Update badge text
        this.elements.difficultyTierName.textContent = tier.name;

        // Update badge styling (remove all tier classes, add current)
        this.elements.difficultyTierBadge.className = '';
        this.elements.difficultyTierBadge.classList.add(tier.class);
    }

    /* ============================================
       ADAPTIVE DIFFICULTY SCALING
       ============================================ */

    /**
     * Update difficulty multiplier based on player speed
     * Fast reactions increase difficulty, slow reactions ease it
     */
    updateDifficultyMultiplier(reactionTime) {
        // Add to history (keep last 15)
        this.reactionTimeHistory.push(reactionTime);
        if (this.reactionTimeHistory.length > 15) {
            this.reactionTimeHistory.shift();
        }

        // Calculate rolling average
        if (this.reactionTimeHistory.length > 0) {
            const sum = this.reactionTimeHistory.reduce((a, b) => a + b, 0);
            this.averageReactionTime = sum / this.reactionTimeHistory.length;
        }

        // ENHANCED: ULTRA-aggressive adaptive difficulty for skilled players
        // The better you play, the harder it gets - FAST
        if (this.averageReactionTime < 200) {
            // Pro gamer - MAXIMUM difficulty spike
            this.difficultyMultiplier = Math.min(this.difficultyMultiplier + 0.3, 4.0);
        } else if (this.averageReactionTime < 300) {
            // Extremely fast - AGGRESSIVE increase
            this.difficultyMultiplier = Math.min(this.difficultyMultiplier + 0.2, 4.0);
        } else if (this.averageReactionTime < 400) {
            // Very fast - significant increase
            this.difficultyMultiplier = Math.min(this.difficultyMultiplier + 0.15, 4.0);
        } else if (this.averageReactionTime < 600) {
            // Fast - moderate increase
            this.difficultyMultiplier = Math.min(this.difficultyMultiplier + 0.1, 4.0);
        } else if (this.averageReactionTime > 900) {
            // Slow - ease difficulty
            this.difficultyMultiplier = Math.max(this.difficultyMultiplier - 0.1, 0.5);
        } else if (this.averageReactionTime > 1200) {
            // Very slow - significant ease
            this.difficultyMultiplier = Math.max(this.difficultyMultiplier - 0.2, 0.4);
        }

        // STREAK BONUSES: Consecutive successes accelerate difficulty
        if (this.consecutiveSuccesses >= 5) {
            this.difficultyMultiplier = Math.min(this.difficultyMultiplier + 0.05, 4.0);
        }
        if (this.consecutiveSuccesses >= 10) {
            this.difficultyMultiplier = Math.min(this.difficultyMultiplier + 0.1, 4.0);
        }
        if (this.consecutiveSuccesses >= 15) {
            this.difficultyMultiplier = Math.min(this.difficultyMultiplier + 0.15, 4.0);
        }

        // Update reaction trend indicator
        if (this.reactionTimeHistory.length >= 3) {
            const recentAvg = this.reactionTimeHistory.slice(-3).reduce((a, b) => a + b, 0) / 3;
            const olderAvg = this.reactionTimeHistory.slice(0, -3).reduce((a, b) => a + b, 0) / (this.reactionTimeHistory.length - 3);

            if (recentAvg < olderAvg - 50) {
                this.elements.reactionTrend.textContent = '↑'; // Getting faster
                this.elements.reactionTrend.style.color = '#ff9500';
            } else if (recentAvg > olderAvg + 50) {
                this.elements.reactionTrend.textContent = '↓'; // Getting slower
                this.elements.reactionTrend.style.color = '#00ff88';
            } else {
                this.elements.reactionTrend.textContent = '→'; // Stable
                this.elements.reactionTrend.style.color = '#ffd700';
            }
        }
    }

    /**
     * Schedule the next "SAHUR!" call after a delay
     * Uses safe wrapper for cleanup
     */
    scheduleNextCall() {
        // Base delay with adaptive multiplier applied
        // ENHANCED: Faster level scaling (35ms per level instead of 25ms)
        const baseDelay = Math.max(this.baseDelay - (this.level * 35), 700);
        const delay = baseDelay / this.difficultyMultiplier;

        // Add slight randomization for unpredictability (±10%)
        const randomFactor = 0.9 + (Math.random() * 0.2);
        const finalDelay = delay * randomFactor;

        // Hide button at start of each round
        this.hideButton();

        // ENHANCED: Adaptive button visibility timing based on level
        let revealTime;
        if (this.level <= 10) {
            revealTime = 2000;  // Easy - 2 seconds warning
        } else if (this.level <= 20) {
            revealTime = 1500;  // Medium - 1.5 seconds
        } else if (this.level <= 30) {
            revealTime = 1000;  // Hard - 1 second
        } else if (this.level <= 40) {
            revealTime = 600;   // Very hard - 0.6 seconds
        } else if (this.level <= 60) {
            revealTime = 400;   // Extreme - 0.4 seconds
        } else {
            revealTime = 200;   // Insane - 0.2 seconds (near-instant)
        }

        const revealDelay = Math.max(finalDelay - revealTime, 50);

        // Reveal button before the call
        this.safeSetTimeout(() => this.revealButton(), revealDelay);

        // ENHANCED: Random button position shift at higher levels
        if (this.level >= 15 && Math.random() < 0.3) {
            this.safeSetTimeout(() => this.shiftButtonPosition(), revealDelay + 100);
        }

        this.callTimeout = this.safeSetTimeout(() => this.makeCall(), finalDelay);
    }

    /**
     * Randomly shift button position to confuse player
     */
    shiftButtonPosition() {
        if (this.level >= 25 && Math.random() < 0.4) {
            // Teleport effect - multiple jumps
            let jumps = 2 + Math.floor(Math.random() * 2);
            const jumpInterval = this.safeSetInterval(() => {
                this.moveButtonRandom();
                jumps--;
                if (jumps <= 0) {
                    clearInterval(jumpInterval);
                    this.activeIntervals.delete(jumpInterval);
                }
            }, 200);
        } else {
            this.moveButtonRandom();
        }
    }

    /**
     * Move button to random position
     */
    moveButtonRandom() {
        const positions = ['20%', '35%', '50%', '65%', '80%'];
        const newPos = positions[Math.floor(Math.random() * positions.length)];
        this.elements.tapArea.style.left = newPos;
    }

    /**
     * Hide the tap button (start of round)
     */
    hideButton() {
        this.elements.tapArea.classList.add('tap-hidden');
        this.elements.tapArea.classList.remove('tap-revealing');
    }

    /**
     * Reveal the tap button with animation
     */
    revealButton() {
        this.elements.tapArea.classList.remove('tap-hidden');
        this.elements.tapArea.classList.add('tap-revealing');
    }

    /**
     * Make a call - show "SAHUR!" indicator or fake button with ALL trick variations
     * NEW: Handles combinations, special tricks, and all 10 advanced mechanics
     */
    makeCall() {
        this.isWaiting = true;

        // NEW: Start tracking reaction time
        this.currentReactionStart = Date.now();

        // Start timer countdown display
        this.startTimer();

        // ENHANCED: Progressive trick system starts at level 8 (was 10)
        const trickChance = this.level >= 8 ? Math.min((this.level - 8) * 0.025 + 0.12, 0.5) : 0;
        const useTrick = this.level >= 8 && Math.random() < trickChance;

        if (useTrick) {
            // Select trick type based on level (can be single or combination)
            const trickType = this.selectTrickType();

            // Special handling for tricks that manage their own flow
            if (trickType === 'ghost_input' || (Array.isArray(trickType) && trickType.includes('ghost_input'))) {
                // Ghost input handles its own timing
                this.executeTrick(trickType);
                return; // Don't set normal response timeout
            }

            if (trickType === 'panic_mode' || (Array.isArray(trickType) && trickType.includes('panic_mode'))) {
                // Panic mode manages its own sequence
                this.executeTrick(trickType);
                return; // Panic mode has its own flow
            }

            if (trickType === 'phantom_drum' || (Array.isArray(trickType) && trickType.includes('phantom_drum'))) {
                // Phantom drum is just audio, special flow
                this.executeTrick(trickType);
                return;
            }

            // Play audio warning before trick (escalating with level)
            this.playWarningSound();

            // Show trick after brief delay for audio warning
            setTimeout(() => {
                this.executeTrick(trickType);

                // Show fake hint for certain tricks
                if (!Array.isArray(trickType) || !trickType.includes('reverse_psychology')) {
                    this.showFakeHint();
                }
            }, this.getWarningDelay());
        } else {
            this.showNormalCall();
            // Play normal drum sound
            this.playDrumSound();
        }

        // Set timeout for missed call if player doesn't respond
        this.responseTimeout = this.safeSetTimeout(() => {
            if (this.isWaiting) {
                if (this.currentCallShouldWait) {
                    this.successfulWait();
                } else {
                    this.missCall();
                }
            }
        }, this.responseWindow);
    }

    /**
     * Get warning delay based on level (escalating)
     */
    getWarningDelay() {
        if (this.level < 16) {
            return 50; // Levels 10-15: Very subtle, almost simultaneous
        } else if (this.level < 26) {
            return 100; // Levels 16-25: Slight delay
        } else {
            return 200; // Level 26+: More obvious warning
        }
    }

    /**
     * Select trick type based on current level (progressive introduction)
     * NEW: ALL 10 advanced tricks with progressive unlock
     */
    selectTrickType() {
        const tricks = [];

        // Basic tricks (Level 8+)
        if (this.level >= 8) {
            tricks.push('delayed');
        }
        if (this.level >= 10) {
            tricks.push('moving');
        }
        if (this.level >= 12) {
            tricks.push('wrong_color', 'silent', 'spin_cycle');  // NEW: spin_cycle
        }
        if (this.level >= 14) {
            tricks.push('size_chaos');  // NEW
        }
        if (this.level >= 15) {
            tricks.push('reverse_psychology');
        }
        if (this.level >= 16) {
            tricks.push('phantom_drum', 'gravity_drop');  // NEW: gravity_drop
        }
        if (this.level >= 18) {
            tricks.push('double', 'ghost_input', 'mirror_mode', 'orbit_mode');  // NEW: orbit_mode
        }
        if (this.level >= 21) {
            tricks.push('morphing_button');
        }
        if (this.level >= 22) {
            tricks.push('speed_trap', 'bounce_madness', 'corner_ambush');  // NEW: bounce, corner
        }
        if (this.level >= 24) {
            tricks.push('panic_mode');
        }
        if (this.level >= 25) {
            tricks.push('flickering', 'time_dilation');
        }
        if (this.level >= 26) {
            tricks.push('decoy_barrage', 'fake_out', 'invisible_button');  // NEW: fake_out, invisible
        }
        if (this.level >= 27) {
            tricks.push('double_tap');
        }
        if (this.level >= 30) {
            tricks.push('countdown_bomb', 'clone_army');  // NEW: countdown, clones
        }
        if (this.level >= 35) {
            tricks.push('strobe_light', 'blur_vision');  // NEW: strobe, blur
        }
        if (this.level >= 40) {
            tricks.push('screen_flip', 'whisper_mode');  // NEW: flip, whisper
        }
        if (this.level >= 50) {
            tricks.push('chaos_storm');  // NEW: THE ULTIMATE!
        }

        // Level 30+: Possibility of trick combinations
        if (this.level >= 30 && Math.random() < 0.25) {
            return this.selectTrickCombination();
        }

        // Level 41+: Higher chance of combinations
        if (this.level >= 41 && Math.random() < 0.35) {
            return this.selectTrickCombination();
        }

        // Level 50+: CHAOS STORM has higher chance!
        if (this.level >= 50 && Math.random() < 0.15) {
            return 'chaos_storm';
        }

        // Select random trick from available tricks
        return tricks.length > 0 ? tricks[Math.floor(Math.random() * tricks.length)] : 'delayed';
    }

    /**
     * Select combination of compatible tricks
     * NEW: Multiple tricks can combine at high levels
     */
    selectTrickCombination() {
        // Compatible trick pairs
        const compatiblePairs = [
            ['ghost_input', 'mirror_mode'],
            ['speed_trap', 'time_dilation'],
            ['wrong_color', 'moving'],
            ['flickering', 'morphing_button'],
            ['delayed', 'speed_trap']
        ];

        // Level 41+: Can do triple combinations
        if (this.level >= 41 && Math.random() < 0.1) {
            return ['ghost_input', 'speed_trap', 'time_dilation'];
        }

        // Select random compatible pair
        return compatiblePairs[Math.floor(Math.random() * compatiblePairs.length)];
    }

    /**
     * Execute the selected trick (or combination of tricks)
     * NEW: Handle both single tricks and combinations
     */
    executeTrick(trickType) {
        // Show trick indicator
        this.showTrickIndicator(trickType);

        // Handle trick combinations (array)
        if (Array.isArray(trickType)) {
            trickType.forEach(trick => this.executeSingleTrick(trick));
            return;
        }

        // Handle single trick
        this.executeSingleTrick(trickType);
    }

    /**
     * Show trick indicator with appropriate name
     */
    showTrickIndicator(trickType) {
        if (!this.elements.trickIndicator) return;

        // Get trick name and instruction (handle arrays for combinations)
        let trickKey = Array.isArray(trickType) ? trickType[0] : trickType;
        let displayName = this.trickNames[trickKey] || 'TRICK!';
        let instruction = this.trickInstructions[trickKey] || 'TAP!';

        // For combinations, show "COMBO!"
        if (Array.isArray(trickType) && trickType.length > 1) {
            displayName = 'COMBO TRICK!';
            instruction = 'Be careful!';
        }

        // Check if this is a wait-to-win trick
        if (this.waitToWinTricks.includes(trickKey)) {
            this.currentCallShouldWait = true;
            this.elements.trickIcon.textContent = '🛑';
        } else {
            this.elements.trickIcon.textContent = '⚠️';
        }

        this.elements.trickName.innerHTML = `${displayName}<br><small style="font-size:0.7em;opacity:0.9">${instruction}</small>`;
        this.elements.trickIndicator.classList.remove('hidden');

        // Auto-hide after 2.5 seconds (longer for reading instruction)
        this.safeSetTimeout(() => this.hideTrickIndicator(), 2500);
    }

    /**
     * Hide trick indicator
     */
    hideTrickIndicator() {
        if (this.elements.trickIndicator) {
            this.elements.trickIndicator.classList.add('hidden');
        }
    }

    /**
     * Execute a single trick
     */
    executeSingleTrick(trickType) {
        switch (trickType) {
            // Existing tricks
            case 'delayed':
                this.showDelayedSahur();
                break;
            case 'wrong_color':
                this.showWrongColorSahur();
                break;
            case 'silent':
                this.showSilentFake();
                break;
            case 'double':
                this.showDoubleFakeSahur();
                break;
            case 'moving':
                this.showMovingSahur();
                break;
            case 'flickering':
                this.showFlickeringSahur();
                break;

            // NEW: Advanced tricks
            case 'reverse_psychology':
                this.showDontTapCall();
                break;
            case 'phantom_drum':
                this.showPhantomDrum();
                break;
            case 'ghost_input':
                this.showGhostInput();
                break;
            case 'speed_trap':
                this.activateSpeedTrap();
                break;
            case 'time_dilation':
                this.activateTimeDilation();
                break;
            case 'panic_mode':
                this.startPanicSequence();
                break;
            case 'double_tap':
                this.activateDoubleTap();
                break;
            case 'decoy_barrage':
                this.showDecoyBarrage();
                break;
            case 'mirror_mode':
                this.activateMirrorMode();
                break;
            case 'morphing_button':
                this.activateMorphingButton();
                break;

            // CHAOS TRICKS - NEW!
            case 'spin_cycle':
                this.activateSpinCycle();
                break;
            case 'size_chaos':
                this.activateSizeChaos();
                break;
            case 'gravity_drop':
                this.activateGravityDrop();
                break;
            case 'orbit_mode':
                this.activateOrbitMode();
                break;
            case 'bounce_madness':
                this.activateBounceMadness();
                break;
            case 'corner_ambush':
                this.activateCornerAmbush();
                break;
            case 'fake_out':
                this.activateFakeOut();
                break;
            case 'invisible_button':
                this.activateInvisibleButton();
                break;
            case 'countdown_bomb':
                this.activateCountdownBomb();
                break;
            case 'clone_army':
                this.activateCloneArmy();
                break;
            case 'strobe_light':
                this.activateStrobeLight();
                break;
            case 'screen_flip':
                this.activateScreenFlip();
                break;
            case 'blur_vision':
                this.activateBlurVision();
                break;
            case 'whisper_mode':
                this.activateWhisperMode();
                break;
            case 'chaos_storm':
                this.activateChaosStorm();
                break;

            default:
                this.showFakeButton(); // Fallback
        }
    }

    /**
     * Show normal "SAHUR!" call indicator
     */
    showNormalCall() {
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        // Fade out after 1 second
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
        }, 1000);
    }

    /**
     * Show fake button (decoy) at random position
     * This tricks players at higher levels
     */
    showFakeButton() {
        const container = this.elements.gameScreen.getBoundingClientRect();
        const btnSize = 180;
        const minMargin = 50;

        // Calculate random position within bounds
        const maxLeft = container.width - btnSize - minMargin;
        const maxTop = container.height - btnSize - minMargin;

        const newLeft = minMargin + Math.random() * (maxLeft - minMargin);
        const newTop = minMargin + Math.random() * (maxTop - minMargin * 2);

        // Style as fake button
        this.elements.callIndicator.classList.add('fake-button');
        this.elements.callIndicator.style.top = `${newTop}px`;
        this.elements.callIndicator.style.left = `${newLeft}px`;
        this.elements.callIndicator.style.transform = 'none';
        this.elements.callIndicator.textContent = 'TAP!';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        // Fade out and remove fake-button class
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
            setTimeout(() => {
                this.elements.callIndicator.classList.remove('fake-button');
            }, 300);
        }, 1000);
    }

    /**
     * Show hint that this is a fake button
     * NEW: Better visual hint for twist dynamic
     */
    showFakeHint() {
        this.elements.fakeHint.classList.remove('hidden');
        this.elements.fakeHint.style.opacity = '1';

        // Fade out after brief display
        setTimeout(() => {
            this.elements.fakeHint.style.opacity = '0';
            setTimeout(() => {
                this.elements.fakeHint.classList.add('hidden');
            }, 500);
        }, 600);
    }

    /* ============================================
       NEW TRICK VARIATIONS
       ============================================ */

    /**
     * Delayed SAHUR - text appears 300ms late
     */
    showDelayedSahur() {
        // Initial delay before showing
        setTimeout(() => {
            this.elements.callIndicator.classList.remove('fake-button');
            this.elements.callIndicator.style.top = '20%';
            this.elements.callIndicator.style.left = '50%';
            this.elements.callIndicator.style.transform = 'translateX(-50%)';
            this.elements.callIndicator.textContent = 'SAHUR!';
            this.elements.callIndicator.classList.remove('hidden');
            this.elements.callIndicator.style.opacity = '1';

            // Play drum sound after delay
            this.playDrumSound();

            // Fade out
            setTimeout(() => {
                this.elements.callIndicator.style.opacity = '0';
            }, 1000);
        }, 300);
    }

    /**
     * Wrong color SAHUR - red instead of gold
     */
    showWrongColorSahur() {
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.style.color = '#ff3333'; // Red instead of gold
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        this.playDrumSound();

        // Fade out and restore color
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
            setTimeout(() => {
                this.elements.callIndicator.style.color = '#ffd700'; // Restore gold
            }, 300);
        }, 1000);
    }

    /**
     * Silent fake - no drum sound, visual only
     */
    showSilentFake() {
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        // NO drum sound - that's the trick!

        // Fade out
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
        }, 1000);
    }

    /**
     * Double fake SAHUR - appears twice quickly
     */
    showDoubleFakeSahur() {
        // First appearance
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        this.playDrumSound();

        // Fade out
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';

            // Second appearance after 500ms
            setTimeout(() => {
                this.elements.callIndicator.style.opacity = '1';
                this.playDrumSound();

                // Final fade out
                setTimeout(() => {
                    this.elements.callIndicator.style.opacity = '0';
                }, 1000);
            }, 500);
        }, 700);
    }

    /**
     * Moving SAHUR - text bounces around screen
     */
    showMovingSahur() {
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        this.playDrumSound();

        // Animate position changes
        const positions = [
            { top: '20%', left: '30%' },
            { top: '30%', left: '70%' },
            { top: '25%', left: '50%' }
        ];

        let posIndex = 0;
        const moveInterval = this.safeSetInterval(() => {
            if (posIndex < positions.length) {
                const pos = positions[posIndex];
                this.elements.callIndicator.style.top = pos.top;
                this.elements.callIndicator.style.left = pos.left;
                this.elements.callIndicator.style.transform = 'translateX(-50%)';
                posIndex++;
            } else {
                clearInterval(moveInterval);
                this.activeIntervals.delete(moveInterval);
                // Fade out
                this.safeSetTimeout(() => {
                    this.elements.callIndicator.style.opacity = '0';
                }, 300);
            }
        }, 250);
    }

    /**
     * Flickering SAHUR - text flickers on/off
     */
    showFlickeringSahur() {
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.classList.remove('hidden');

        this.playDrumSound();

        // Flicker animation
        let flickerCount = 0;
        const flickerInterval = this.safeSetInterval(() => {
            this.elements.callIndicator.style.opacity =
                this.elements.callIndicator.style.opacity === '1' ? '0.3' : '1';
            flickerCount++;

            if (flickerCount >= 8) {
                clearInterval(flickerInterval);
                this.activeIntervals.delete(flickerInterval);
                // Final fade out
                this.safeSetTimeout(() => {
                    this.elements.callIndicator.style.opacity = '0';
                }, 300);
            }
        }, 100);
    }

    /* ============================================
       ADVANCED TRICKS (10 NEW MECHANICS)
       ============================================ */

    /**
     * 1. GHOST INPUT - Subliminal flash before real call
     */
    showGhostInput() {
        // Brief flash at 40% opacity - psychological distraction
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.style.opacity = '0.4';
        this.elements.callIndicator.classList.remove('hidden');

        // Flash duration: 50-80ms (subliminal)
        const flashDuration = 50 + Math.random() * 30;
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
        }, flashDuration);

        // Show real call after delay
        setTimeout(() => {
            this.showNormalCall();
            this.playDrumSound();
        }, 200 + Math.random() * 300);
    }

    /**
     * 2. REVERSE PSYCHOLOGY - "DON'T TAP!" anti-pattern
     */
    showDontTapCall() {
        this.currentCallIsDontTap = true;

        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = "DON'T TAP!";
        this.elements.callIndicator.style.color = '#ff3333';
        this.elements.callIndicator.style.border = '5px solid #ff3333';
        this.elements.callIndicator.style.padding = '20px';
        this.elements.callIndicator.style.borderRadius = '15px';
        this.elements.callIndicator.style.animation = 'dangerPulse 0.5s infinite';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        // Play drum sound (deliberate confusion)
        this.playDrumSound();

        // Fade out after display
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
            setTimeout(() => {
                // Reset styling
                this.elements.callIndicator.style.color = '#ffd700';
                this.elements.callIndicator.style.border = 'none';
                this.elements.callIndicator.style.padding = '0';
                this.elements.callIndicator.style.animation = '';
                this.currentCallIsDontTap = false;
            }, 300);
        }, 2000);
    }

    /**
     * 3. PHANTOM DRUM - Sound without visual (Audio-Visual Desync)
     */
    showPhantomDrum() {
        // Play drum sound but don't show text
        this.playDrumSound();

        // This is a fake - don't set isWaiting properly
        // Players will tap and get penalty for tapping nothing
        setTimeout(() => {
            // Show real call after phantom
            this.showNormalCall();
        }, 800);
    }

    /**
     * 4. SPEED TRAP - Activate minimum reaction time requirement
     */
    activateSpeedTrap() {
        this.currentCallIsSpeedTrap = true;
        this.speedTrapMinimum = 150 + Math.random() * 100; // 150-250ms minimum

        // Show SAHUR with subtle blur hint
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.style.filter = 'blur(1px)'; // Subtle hint
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        // Play slightly lower pitch drum (audio hint)
        this.playDrumSoundLowPitch();

        // Fade out
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
            setTimeout(() => {
                this.elements.callIndicator.style.filter = 'none';
                this.currentCallIsSpeedTrap = false;
            }, 300);
        }, 1000);
    }

    /**
     * 5. TIME DILATION - Manipulate timer display speed
     */
    activateTimeDilation() {
        // Random speed multiplier for timer display
        this.timeDilationMultiplier = 0.6 + Math.random() * 1.2; // 0.6x - 1.8x

        // Show normal call (timer manipulation happens in startTimer)
        this.showNormalCall();
        this.playDrumSound();
    }

    /**
     * 6. PANIC MODE - Rapid-fire sequence
     */
    startPanicSequence() {
        this.panicSequenceActive = true;
        const sequenceLength = 3 + Math.floor(Math.random() * 3); // 3-5 calls
        this.panicSequenceCount = 0;

        // Flash screen border red
        this.elements.gameScreen.style.border = '10px solid #ff3333';
        this.elements.gameScreen.style.boxShadow = '0 0 50px rgba(255, 51, 51, 0.8)';

        // Start sequence
        this.executePanicCall(sequenceLength);
    }

    /**
     * Execute single call in panic sequence
     */
    executePanicCall(totalCalls) {
        if (this.panicSequenceCount >= totalCalls) {
            // Sequence complete - reset
            this.panicSequenceActive = false;
            this.elements.gameScreen.style.border = '5px solid #e94560';
            this.elements.gameScreen.style.boxShadow = '0 0 50px rgba(233, 69, 96, 0.5)';
            return;
        }

        // Show quick SAHUR
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        // Escalating drum volume
        const volume = 0.3 + (this.panicSequenceCount * 0.15);
        this.playDrumSoundWithVolume(volume);

        this.panicSequenceCount++;

        // Quick fade and next call
        this.safeSetTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';

            if (this.panicSequenceCount < totalCalls && this.panicSequenceActive) {
                // Next call in sequence
                this.safeSetTimeout(() => {
                    this.executePanicCall(totalCalls);
                }, 100 + Math.random() * 100);
            }
        }, 400 + Math.random() * 200);
    }

    /**
     * 7. DOUBLE-TAP DEMAND - Requires two taps
     */
    activateDoubleTap() {
        this.doubleTapRequired = true;
        this.doubleTapCount = 0;

        // Show SAHUR with ×2 indicator
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = '50%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR! ×2';
        this.elements.callIndicator.style.fontSize = '3.5rem';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        // Double drum beat
        this.playDrumSound();
        setTimeout(() => this.playDrumSound(), 150);

        // Stays visible during double-tap window
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
            setTimeout(() => {
                this.elements.callIndicator.style.fontSize = '4rem';
                this.doubleTapRequired = false;
            }, 300);
        }, 1500);
    }

    /**
     * 8. DECOY TEXT BARRAGE - Multiple SAHUR texts, only one real
     */
    showDecoyBarrage() {
        const decoyCount = 3 + Math.min(Math.floor((this.level - 26) / 5), 4); // 3-7 decoys
        const container = this.elements.gameScreen.getBoundingClientRect();

        // Create decoys
        const decoys = [];
        for (let i = 0; i < decoyCount; i++) {
            const decoy = document.createElement('div');
            decoy.className = 'decoy-sahur';
            decoy.textContent = 'SAHUR!';
            decoy.style.position = 'absolute';
            decoy.style.fontSize = '4rem';
            decoy.style.fontWeight = 'bold';
            decoy.style.color = '#ffd700';
            decoy.style.textShadow = '0 0 30px #ffd700';
            decoy.style.top = (20 + Math.random() * 60) + '%';
            decoy.style.left = (10 + Math.random() * 80) + '%';
            decoy.style.transform = 'translateX(-50%)';
            decoy.style.zIndex = '15';
            decoy.style.pointerEvents = 'none';

            // One is real (has golden outline)
            if (i === Math.floor(Math.random() * decoyCount)) {
                decoy.style.textShadow = '0 0 30px #ffd700, 0 0 2px #ffd700'; // Subtle glow
                decoy.dataset.real = 'true';
            }

            this.elements.characterArea.appendChild(decoy);
            decoys.push(decoy);
        }

        this.playDrumSound();

        // Remove all decoys after timeout
        setTimeout(() => {
            decoys.forEach(d => d.remove());
        }, 1500);
    }

    /**
     * 9. MIRROR MODE - SAHUR and button on opposite sides
     */
    activateMirrorMode() {
        this.mirrorModeActive = true;

        // Show SAHUR on one side
        const sahurLeft = Math.random() < 0.5;
        this.elements.callIndicator.classList.remove('fake-button');
        this.elements.callIndicator.style.top = '20%';
        this.elements.callIndicator.style.left = sahurLeft ? '20%' : '80%';
        this.elements.callIndicator.style.transform = 'translateX(-50%)';
        this.elements.callIndicator.textContent = 'SAHUR!';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        this.playDrumSound();

        // Move button to opposite side
        const buttonLeft = sahurLeft ? '80%' : '20%';
        this.elements.tapArea.style.left = buttonLeft;
        this.elements.tapArea.style.transform = 'translateX(-50%)';

        // Level 30+: Hide button behind character
        if (this.level >= 30) {
            this.elements.tapArea.style.opacity = '0.7';
            this.elements.tapArea.style.zIndex = '1';
        }

        // Fade out and reset
        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';

            // Reset button position after call
            setTimeout(() => {
                this.mirrorModeActive = false;
                this.elements.tapArea.style.opacity = '1';
                this.elements.tapArea.style.zIndex = '10';
            }, 300);
        }, 1000);
    }

    /**
     * 10. MORPHING BUTTON - Button changes shape during tap window
     */
    activateMorphingButton() {
        const shapes = ['circle', 'square', 'triangle', 'star'];
        let shapeIndex = 0;

        // Show normal call
        this.showNormalCall();
        this.playDrumSound();

        // Start morphing animation
        const morphInterval = this.safeSetInterval(() => {
            this.elements.tapArea.className = '';
            this.elements.tapArea.classList.add(`shape-${shapes[shapeIndex]}`);

            shapeIndex = (shapeIndex + 1) % shapes.length;

            if (!this.isWaiting) {
                clearInterval(morphInterval);
                this.activeIntervals.delete(morphInterval);
                // Reset to circle
                this.elements.tapArea.className = '';
            }
        }, 500);

        // Size pulse animation
        this.elements.tapArea.style.animation = 'sizePulse 1s infinite';

        // Cleanup on timeout
        this.safeSetTimeout(() => {
            this.elements.tapArea.className = '';
            this.elements.tapArea.style.animation = '';
            clearInterval(morphInterval);
            this.activeIntervals.delete(morphInterval);
        }, this.responseWindow + 500);
    }

    /* ============================================
       CHAOS TRICKS - 15 NEW INSANE MECHANICS!
       ============================================ */

    /**
     * SPIN CYCLE - Button rotates rapidly
     */
    activateSpinCycle() {
        this.showNormalCall();
        this.playDrumSound();
        this.elements.tapArea.classList.add('spin-cycle');

        this.safeSetTimeout(() => {
            this.elements.tapArea.classList.remove('spin-cycle');
        }, this.responseWindow + 500);
    }

    /**
     * SIZE CHAOS - Button randomly changes size
     */
    activateSizeChaos() {
        this.showNormalCall();
        this.playDrumSound();
        this.elements.tapArea.classList.add('size-chaos');

        this.safeSetTimeout(() => {
            this.elements.tapArea.classList.remove('size-chaos');
        }, this.responseWindow + 500);
    }

    /**
     * GRAVITY DROP - Button falls from top of screen
     */
    activateGravityDrop() {
        this.showNormalCall();
        this.playDrumSound();

        this.elements.tapArea.style.bottom = 'auto';
        this.elements.tapArea.classList.add('gravity-drop');

        this.safeSetTimeout(() => {
            this.elements.tapArea.classList.remove('gravity-drop');
            this.elements.tapArea.style.bottom = '10%';
            this.elements.tapArea.style.top = '';
        }, this.responseWindow + 500);
    }

    /**
     * ORBIT MODE - Button orbits around character
     */
    activateOrbitMode() {
        this.showNormalCall();
        this.playDrumSound();

        this.elements.tapArea.style.bottom = 'auto';
        this.elements.tapArea.classList.add('orbit-mode');

        this.safeSetTimeout(() => {
            this.elements.tapArea.classList.remove('orbit-mode');
            this.elements.tapArea.style.bottom = '10%';
            this.elements.tapArea.style.top = '';
            this.elements.tapArea.style.left = '50%';
        }, this.responseWindow + 500);
    }

    /**
     * BOUNCE MADNESS - Button bounces around screen edges
     */
    activateBounceMadness() {
        this.showNormalCall();
        this.playDrumSound();

        this.elements.tapArea.style.bottom = 'auto';
        this.elements.tapArea.classList.add('bounce-madness');

        this.safeSetTimeout(() => {
            this.elements.tapArea.classList.remove('bounce-madness');
            this.elements.tapArea.style.bottom = '10%';
            this.elements.tapArea.style.top = '';
            this.elements.tapArea.style.left = '50%';
        }, this.responseWindow + 500);
    }

    /**
     * CORNER AMBUSH - Button appears in random corner
     */
    activateCornerAmbush() {
        this.showNormalCall();
        this.playDrumSound();

        const corners = ['corner-top-left', 'corner-top-right', 'corner-bottom-left', 'corner-bottom-right'];
        const corner = corners[Math.floor(Math.random() * corners.length)];
        this.elements.tapArea.classList.add(corner);

        this.safeSetTimeout(() => {
            this.elements.tapArea.classList.remove(corner);
            this.elements.tapArea.style.left = '50%';
            this.elements.tapArea.style.bottom = '10%';
            this.elements.tapArea.style.top = '';
        }, this.responseWindow + 500);
    }

    /**
     * FAKE OUT - Shows fake MISS text then reveals real button
     */
    activateFakeOut() {
        const fakeMiss = document.createElement('div');
        fakeMiss.className = 'fake-miss-text';
        fakeMiss.textContent = 'MISS!';
        this.elements.characterArea.appendChild(fakeMiss);

        this.safeSetTimeout(() => {
            fakeMiss.remove();
            this.showNormalCall();
            this.playDrumSound();
        }, 800);
    }

    /**
     * INVISIBLE BUTTON - Button fades to invisible, must remember location
     */
    activateInvisibleButton() {
        this.showNormalCall();
        this.playDrumSound();

        this.safeSetTimeout(() => {
            this.elements.tapArea.classList.add('invisible-fade');
        }, 500);

        this.safeSetTimeout(() => {
            this.elements.tapArea.classList.remove('invisible-fade');
            this.elements.tapArea.style.opacity = '1';
        }, this.responseWindow + 500);
    }

    /**
     * COUNTDOWN BOMB - Must tap exactly when countdown hits 0
     */
    activateCountdownBomb() {
        this.countdownBombActive = true;
        this.countdownBombSuccess = false;

        let count = 3;
        const showCount = () => {
            document.querySelectorAll('.countdown-display').forEach(el => el.remove());

            const display = document.createElement('div');
            display.className = count > 0 ? 'countdown-display' : 'countdown-display countdown-go';
            display.textContent = count > 0 ? count : 'TAP!';
            this.elements.characterArea.appendChild(display);

            if (count > 0) {
                this.playDrumSoundWithVolume(0.2);
                count--;
                this.safeSetTimeout(showCount, 700);
            } else {
                this.playDrumSound();
                this.safeSetTimeout(() => {
                    display.remove();
                    this.countdownBombActive = false;
                }, 1000);
            }
        };

        showCount();
    }

    /**
     * CLONE ARMY - Multiple buttons appear, only one is real
     */
    activateCloneArmy() {
        this.showNormalCall();
        this.playDrumSound();

        this.elements.tapArea.style.display = 'none';

        const cloneCount = 4 + Math.min(Math.floor((this.level - 30) / 5), 4);
        const realIndex = Math.floor(Math.random() * cloneCount);
        const clones = [];

        for (let i = 0; i < cloneCount; i++) {
            const clone = document.createElement('div');
            clone.className = i === realIndex ? 'clone-button real-button' : 'clone-button fake-button';
            clone.textContent = 'TAP!';
            clone.style.top = (15 + Math.random() * 60) + '%';
            clone.style.left = (15 + Math.random() * 70) + '%';

            if (i === realIndex) {
                clone.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (this.isWaiting) {
                        this.handleTap();
                        clones.forEach(c => c.remove());
                        this.elements.tapArea.style.display = '';
                    }
                });
                clone.addEventListener('touchend', (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    if (this.isWaiting) {
                        this.handleTap();
                        clones.forEach(c => c.remove());
                        this.elements.tapArea.style.display = '';
                    }
                }, { passive: false });
            } else {
                clone.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (this.isWaiting) {
                        this.handleEarlyClick();
                    }
                });
            }

            this.elements.gameScreen.appendChild(clone);
            clones.push(clone);
        }

        this.safeSetTimeout(() => {
            clones.forEach(c => c.remove());
            this.elements.tapArea.style.display = '';
        }, this.responseWindow + 500);
    }

    /**
     * STROBE LIGHT - Screen flashes rapidly, button only visible during flash
     */
    activateStrobeLight() {
        this.showNormalCall();
        this.playDrumSound();

        const container = document.getElementById('game-container');
        container.classList.add('strobe-effect');

        this.safeSetTimeout(() => {
            container.classList.remove('strobe-effect');
        }, this.responseWindow + 500);
    }

    /**
     * SCREEN FLIP - Entire game screen flips upside down
     */
    activateScreenFlip() {
        this.showNormalCall();
        this.playDrumSound();

        const container = document.getElementById('game-container');
        container.classList.add('screen-flip');

        this.safeSetTimeout(() => {
            container.classList.remove('screen-flip');
        }, this.responseWindow + 500);
    }

    /**
     * BLUR VISION - Screen becomes blurry, slowly clears
     */
    activateBlurVision() {
        this.showNormalCall();
        this.playDrumSound();

        const container = document.getElementById('game-container');
        container.classList.add('blur-vision');

        this.safeSetTimeout(() => {
            container.classList.remove('blur-vision');
        }, this.responseWindow + 500);
    }

    /**
     * WHISPER MODE - Drum plays at very low volume
     */
    activateWhisperMode() {
        this.showNormalCall();
        this.playDrumSoundWithVolume(0.05);
    }

    /**
     * CHAOS STORM - Combines 3 random tricks! THE ULTIMATE!
     */
    activateChaosStorm() {
        const container = document.getElementById('game-container');
        container.classList.add('chaos-storm');

        const chaosTricks = ['spin_cycle', 'size_chaos', 'blur_vision', 'strobe_light', 'bounce_madness'];
        const selectedTricks = [];
        while (selectedTricks.length < 3) {
            const trick = chaosTricks[Math.floor(Math.random() * chaosTricks.length)];
            if (!selectedTricks.includes(trick)) {
                selectedTricks.push(trick);
            }
        }

        this.showNormalCall();
        this.playDrumSound();

        selectedTricks.forEach(trick => {
            switch (trick) {
                case 'spin_cycle':
                    this.elements.tapArea.classList.add('spin-cycle');
                    break;
                case 'size_chaos':
                    this.elements.tapArea.classList.add('size-chaos');
                    break;
                case 'blur_vision':
                    container.classList.add('blur-vision');
                    break;
                case 'strobe_light':
                    container.classList.add('strobe-effect');
                    break;
                case 'bounce_madness':
                    this.elements.tapArea.style.bottom = 'auto';
                    this.elements.tapArea.classList.add('bounce-madness');
                    break;
            }
        });

        this.safeSetTimeout(() => {
            container.classList.remove('chaos-storm', 'blur-vision', 'strobe-effect');
            this.elements.tapArea.classList.remove('spin-cycle', 'size-chaos', 'bounce-madness');
            this.elements.tapArea.style.bottom = '10%';
            this.elements.tapArea.style.top = '';
            this.elements.tapArea.style.left = '50%';
        }, this.responseWindow + 500);
    }

    /**
     * Helper: Play drum sound with custom volume
     */
    playDrumSoundWithVolume(customVolume) {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const volume = Math.min(customVolume, 1.0);

        const bass = this.audioContext.createOscillator();
        const bassGain = this.audioContext.createGain();
        bass.connect(bassGain);
        bassGain.connect(this.audioContext.destination);
        bass.frequency.value = Math.max(100 - (this.level * 1.5), 50);
        bass.type = 'sine';
        bassGain.gain.setValueAtTime(volume, now);
        bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        bass.start(now);
        bass.stop(now + 0.25);
    }

    /**
     * Helper: Play drum sound with lower pitch (for speed trap)
     */
    playDrumSoundLowPitch() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const baseVolume = Math.min(0.12 + (this.level * 0.04), 1.0);

        const bass = this.audioContext.createOscillator();
        const bassGain = this.audioContext.createGain();
        bass.connect(bassGain);
        bassGain.connect(this.audioContext.destination);
        bass.frequency.value = Math.max(100 - (this.level * 1.5), 50) * 0.8; // 20% lower
        bass.type = 'sine';
        bassGain.gain.setValueAtTime(baseVolume, now);
        bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        bass.start(now);
        bass.stop(now + 0.25);
    }

    /* ============================================
       TIMER MANAGEMENT
       ============================================ */

    /**
     * Start the visual countdown timer
     * NEW: Apply time dilation if active
     */
    startTimer() {
        // Show timer container
        this.elements.timerContainer.classList.remove('hidden');

        // Reset timer state
        this.timerStartTime = Date.now();
        this.timerDuration = this.responseWindow;

        // Reset timer bar styling
        this.elements.timerBar.classList.remove('warning', 'critical');
        this.elements.timerText.classList.remove('critical');

        // Disable transition, reset to 100%, force reflow, then enable transition
        this.elements.timerBar.style.transition = 'none';
        this.elements.timerBar.style.width = '100%';
        void this.elements.timerBar.offsetWidth; // Force reflow

        // Apply time dilation to visual timer (not actual response window!)
        const visualDuration = this.responseWindow / this.timeDilationMultiplier;
        this.elements.timerBar.style.transition = `width ${visualDuration}ms linear`;

        // Reset time dilation for next call
        if (this.timeDilationMultiplier !== 1.0) {
            this.safeSetTimeout(() => {
                this.timeDilationMultiplier = 1.0;
            }, this.responseWindow);
        }

        // Start countdown animation
        this.safeRequestAnimationFrame(() => {
            this.elements.timerBar.style.width = '0%';
        });

        // Update timer text display
        this.updateTimer();
    }

    /**
     * Update timer text and styling based on remaining time
     */
    updateTimer() {
        if (!this.isWaiting) {
            return;
        }

        const elapsed = Date.now() - this.timerStartTime;
        const remaining = Math.max(this.timerDuration - elapsed, 0);
        const percentage = (remaining / this.timerDuration) * 100;

        // Update text display (show in seconds with 2 decimals)
        this.elements.timerText.textContent = (remaining / 1000).toFixed(2) + 's';

        // Apply warning styling when < 60% remaining
        if (percentage < 60 && percentage >= 30) {
            this.elements.timerBar.classList.add('warning');
            this.elements.timerBar.classList.remove('critical');
            this.elements.timerText.classList.remove('critical');
        }
        // Apply critical styling when < 30% remaining
        else if (percentage < 30) {
            this.elements.timerBar.classList.add('critical');
            this.elements.timerBar.classList.remove('warning');
            this.elements.timerText.classList.add('critical');
        }

        // Continue updating if still waiting
        if (this.isWaiting && remaining > 0) {
            this.timerInterval = this.safeRequestAnimationFrame(() => this.updateTimer());
        }
    }

    /**
     * Stop and hide the timer
     */
    stopTimer() {
        if (this.timerInterval) {
            cancelAnimationFrame(this.timerInterval);
            this.timerInterval = null;
        }

        this.elements.timerContainer.classList.add('hidden');
        this.elements.timerBar.classList.remove('warning', 'critical');
        this.elements.timerText.classList.remove('critical');
    }

    /* ============================================
       COMBO & MULTIPLIER SYSTEM
       ============================================ */

    /**
     * Update combo system based on reaction time
     */
    updateComboSystem(reactionTime) {
        // Check if this qualifies as a fast tap (under 400ms)
        const isFastTap = reactionTime < 400;

        // Check if beat personal best
        const beatPersonalBest = reactionTime < this.fastestReaction;

        if (isFastTap) {
            this.comboCount++;
            this.consecutiveSuccesses++;

            // Update combo multiplier based on count
            if (this.comboCount >= 10) {
                this.comboMultiplier = 10;
                this.showComboNotification('SAHUR LEGEND!', 10);
                this.screenPulse(3);
            } else if (this.comboCount >= 7) {
                this.comboMultiplier = 5;
                this.showComboNotification('UNSTOPPABLE!', 5);
                this.screenPulse(2);
            } else if (this.comboCount >= 5) {
                this.comboMultiplier = 3;
                this.showComboNotification('DRUM MASTER!', 3);
                this.screenPulse(1.5);
            } else if (this.comboCount >= 3) {
                this.comboMultiplier = 2;
                this.showComboNotification('ON A ROLL!', 2);
            }

            // Track personal best streaks
            if (beatPersonalBest) {
                this.personalBestBeats++;
                if (this.personalBestBeats >= 3) {
                    // Bonus multiplier for beating personal best 3 times
                    this.comboMultiplier = Math.min(this.comboMultiplier * 2, 10);
                    this.showComboNotification('PERSONAL BEST STREAK!', this.comboMultiplier);
                }
            }
        } else {
            // Reset combo on slow tap
            this.comboCount = 0;
            this.comboMultiplier = 1;
            this.personalBestBeats = 0;
            this.hideComboDisplay();
        }

        // Update score multiplier display
        if (this.comboMultiplier > 1) {
            this.elements.scoreMultiplier.textContent = `x${this.comboMultiplier}`;
            this.elements.scoreMultiplier.classList.remove('hidden');
        } else {
            this.elements.scoreMultiplier.classList.add('hidden');
        }
    }

    /**
     * Show combo notification with animation
     */
    showComboNotification(message, multiplier) {
        this.elements.comboText.textContent = message;
        this.elements.comboCount.textContent = `x${multiplier}`;
        this.elements.comboDisplay.classList.remove('hidden');
        this.elements.comboDisplay.style.animation = 'comboFloat 2s ease-out';

        // Play combo sound
        this.playComboSound(multiplier);

        // Reset animation
        setTimeout(() => {
            this.elements.comboDisplay.style.animation = '';
        }, 2000);
    }

    /**
     * Hide combo display
     */
    hideComboDisplay() {
        setTimeout(() => {
            if (this.comboMultiplier === 1) {
                this.elements.comboDisplay.classList.add('hidden');
            }
        }, 2000);
    }

    showFloatingScore(points, isFast = false) {
        const existing = document.querySelectorAll('.floating-score');
        if (existing.length > 3) existing[0].remove();

        const popup = document.createElement('div');
        popup.className = 'floating-score' + (isFast ? ' fast-bonus' : '');
        popup.textContent = `+${points}`;

        const tapRect = this.elements.tapArea.getBoundingClientRect();
        popup.style.left = `${tapRect.left + tapRect.width / 2}px`;
        popup.style.top = `${tapRect.top}px`;

        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 800);
    }

    showNearMiss() {
        const existing = this.elements.characterArea.querySelector('.near-miss-hint');
        if (existing) existing.remove();

        const hint = document.createElement('div');
        hint.className = 'near-miss-hint';
        hint.textContent = 'FAST!';
        this.elements.characterArea.appendChild(hint);
        setTimeout(() => hint.remove(), 500);
    }

    showReactionFeedback(reactionTime) {
        const existing = this.elements.characterArea.querySelector('.reaction-feedback');
        if (existing) existing.remove();

        let text, colorClass;
        if (reactionTime < 200) {
            text = 'PERFECT!';
            colorClass = 'feedback-perfect';
        } else if (reactionTime < 350) {
            text = 'GREAT!';
            colorClass = 'feedback-great';
        } else if (reactionTime < 600) {
            text = 'GOOD!';
            colorClass = 'feedback-good';
        } else {
            return; // No feedback for slower reactions
        }

        const feedback = document.createElement('div');
        feedback.className = `reaction-feedback ${colorClass}`;
        feedback.textContent = text;
        this.elements.characterArea.appendChild(feedback);

        // Haptic feedback on mobile
        if (navigator.vibrate && reactionTime < 200) {
            navigator.vibrate(50);
        }

        setTimeout(() => feedback.remove(), 600);
    }

    screenPulse(intensity = 1) {
        const container = document.getElementById('game-container');
        container.classList.add('screen-pulse');
        container.style.setProperty('--pulse-intensity', intensity);
        setTimeout(() => container.classList.remove('screen-pulse'), 300);
    }

    /* ============================================
       ENHANCED VISUAL EFFECTS
       ============================================ */

    screenFlash(type = 'success') {
        const container = document.getElementById('game-container');
        container.classList.add(`flash-${type}`);
        setTimeout(() => container.classList.remove(`flash-${type}`), type === 'miss' ? 400 : 300);
    }

    screenShake() {
        const container = document.getElementById('game-container');
        container.classList.add('screen-shake');
        setTimeout(() => container.classList.remove('screen-shake'), 400);
    }

    createRipple(x, y) {
        const ripple = document.createElement('div');
        ripple.className = 'tap-ripple';
        ripple.style.left = `${x - 50}px`;
        ripple.style.top = `${y - 50}px`;
        ripple.style.width = '100px';
        ripple.style.height = '100px';
        this.elements.gameScreen.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }

    triggerSuccessEffects(reactionTime) {
        const tapRect = this.elements.tapArea.getBoundingClientRect();
        const x = tapRect.left + tapRect.width / 2;
        const y = tapRect.top + tapRect.height / 2;
        this.createRipple(x, y);
        this.screenFlash('success');
        this.elements.tapArea.classList.add('success-burst');
        setTimeout(() => this.elements.tapArea.classList.remove('success-burst'), 400);
        if (this.particleSystem) {
            const type = reactionTime < 200 ? 'fast' : 'success';
            const count = reactionTime < 200 ? 25 : 15;
            this.particleSystem.emit(x, y, type, count);
            if (reactionTime < 150) {
                this.particleSystem.burstRing(x, y, '#00fff7', 20);
            }
        }
        this.elements.tungChar.classList.add('happy');
        setTimeout(() => this.elements.tungChar.classList.remove('happy'), 500);
    }

    triggerMissEffects() {
        const tapRect = this.elements.tapArea.getBoundingClientRect();
        const x = tapRect.left + tapRect.width / 2;
        const y = tapRect.top + tapRect.height / 2;
        this.screenFlash('miss');
        this.screenShake();
        if (this.particleSystem) {
            this.particleSystem.emit(x, y, 'miss', 20);
        }
        this.elements.tungChar.classList.add('sad');
        setTimeout(() => this.elements.tungChar.classList.remove('sad'), 500);
    }

    triggerLevelUpEffects() {
        const container = document.getElementById('game-container');
        container.classList.add('level-up-celebration');
        setTimeout(() => container.classList.remove('level-up-celebration'), 1000);
        if (this.particleSystem) {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            this.particleSystem.emit(centerX, centerY, 'levelUp', 40);
            this.particleSystem.burstRing(centerX, centerY, '#ffd700', 30);
        }
        this.elements.tungChar.classList.add('excited');
        setTimeout(() => this.elements.tungChar.classList.remove('excited'), 1000);
    }

    updateComboEffects() {
        const container = document.getElementById('game-container');
        container.classList.remove('combo-lightning', 'combo-rainbow');
        if (this.comboFireElement) {
            this.comboFireElement.remove();
            this.comboFireElement = null;
        }
        if (this.comboMultiplier >= 10) {
            container.classList.add('combo-rainbow');
            this.elements.tungChar.classList.add('excited');
        } else if (this.comboMultiplier >= 5) {
            container.classList.add('combo-lightning');
            if (!this.comboFireElement) {
                this.comboFireElement = document.createElement('div');
                this.comboFireElement.className = 'combo-fire';
                this.elements.gameScreen.appendChild(this.comboFireElement);
            }
        } else if (this.comboMultiplier >= 3) {
            if (!this.comboFireElement) {
                this.comboFireElement = document.createElement('div');
                this.comboFireElement.className = 'combo-fire';
                this.comboFireElement.style.height = '80px';
                this.comboFireElement.style.opacity = '0.5';
                this.elements.gameScreen.appendChild(this.comboFireElement);
            }
        }
        if (this.comboMultiplier < 3) {
            this.elements.tungChar.classList.remove('excited');
        }
    }

    updateTierBackground() {
        const tier = this.getDifficultyTier();
        const tierClasses = ['tier-gentle', 'tier-morning', 'tier-serious', 'tier-master', 'tier-speed', 'tier-challenge', 'tier-legendary'];
        tierClasses.forEach(c => this.elements.gameScreen.classList.remove(c));
        const tierClass = tier.class.replace('difficulty-', '');
        this.elements.gameScreen.classList.add(tierClass);
    }

    triggerCheckpointEffects() {
        const container = document.getElementById('game-container');
        container.classList.add('checkpoint-celebration');
        setTimeout(() => container.classList.remove('checkpoint-celebration'), 1500);
        if (this.particleSystem) {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 3;
            this.particleSystem.emit(centerX, centerY, 'success', 30);
            this.particleSystem.burstRing(centerX, centerY, '#ffd700', 24);
        }
    }

    /* ============================================
       CHECKPOINT SYSTEM
       ============================================ */

    /**
     * Check and save checkpoint if conditions met - multiple triggers
     */
    checkAndSaveCheckpoint() {
        const currentCheckpoint = this.loadCheckpoint();
        const currentScore = this.score;
        const currentLevel = this.level;

        // Only save if this is a BETTER checkpoint than existing
        const isBetter = !currentCheckpoint ||
            currentScore > currentCheckpoint.score ||
            currentLevel > currentCheckpoint.level;

        if (!isBetter) return;

        // Trigger 1: Every 5 successful taps
        if (this.successfulTapsCount >= 5) {
            this.saveCheckpoint();
            return;
        }

        // Trigger 2: Score milestones (500, 1000, 2000, 3000, 5000, then every 2500)
        const scoreMilestones = [500, 1000, 2000, 3000, 5000];
        for (const milestone of scoreMilestones) {
            if (currentScore >= milestone && (!currentCheckpoint || currentCheckpoint.score < milestone)) {
                this.saveCheckpoint();
                return;
            }
        }
        if (currentScore >= 5000) {
            const nextMilestone = Math.floor(currentScore / 2500) * 2500;
            if (!currentCheckpoint || currentCheckpoint.score < nextMilestone) {
                this.saveCheckpoint();
                return;
            }
        }
    }

    /**
     * Save checkpoint on level up
     */
    saveCheckpointOnLevelUp() {
        const currentCheckpoint = this.loadCheckpoint();
        if (!currentCheckpoint || this.level > currentCheckpoint.level) {
            this.saveCheckpoint();
        }
    }

    /**
     * Save checkpoint on tier change
     */
    saveCheckpointOnTierChange(oldTier, newTier) {
        if (oldTier.name !== newTier.name) {
            this.saveCheckpoint();
        }
    }

    /**
     * Save current game state as checkpoint
     */
    saveCheckpoint() {
        const tier = this.getDifficultyTier();

        this.currentCheckpoint = {
            level: this.level,
            score: this.score,
            coins: this.coins,
            difficultyTier: tier.name,
            difficultyMultiplier: this.difficultyMultiplier,
            fastestReaction: this.fastestReaction,
            timestamp: Date.now()
        };

        // Save to localStorage
        try {
            localStorage.setItem('tungSahurCheckpoint', JSON.stringify(this.currentCheckpoint));
        } catch (e) {
            console.log('Failed to save checkpoint');
        }

        // Show checkpoint saved notification
        this.showCheckpointSaved();
        this.triggerCheckpointEffects();

        // Update checkpoint indicator
        this.checkpointReady = true;
        this.elements.checkpointIndicator.classList.remove('hidden');
        this.elements.checkpointStatus.textContent = 'Saved!';
        this.elements.checkpointIndicator.classList.add('checkpoint-pulse');

        setTimeout(() => {
            this.elements.checkpointIndicator.classList.remove('checkpoint-pulse');
        }, 2000);

        // Reset counter for next checkpoint
        this.successfulTapsCount = 0;
    }

    /**
     * Show checkpoint saved message
     */
    showCheckpointSaved() {
        // Temporarily show in call indicator
        const originalText = this.elements.callIndicator.textContent;
        const originalColor = this.elements.callIndicator.style.color;

        this.elements.callIndicator.textContent = '💾 CHECKPOINT SAVED!';
        this.elements.callIndicator.style.color = '#ffd700';
        this.elements.callIndicator.style.fontSize = '2.5rem';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
            setTimeout(() => {
                this.elements.callIndicator.classList.add('hidden');
                this.elements.callIndicator.textContent = originalText;
                this.elements.callIndicator.style.color = originalColor;
                this.elements.callIndicator.style.fontSize = '4rem';
            }, 300);
        }, 2000);
    }

    /**
     * Load checkpoint from localStorage
     */
    loadCheckpoint() {
        try {
            const saved = localStorage.getItem('tungSahurCheckpoint');
            if (saved) {
                this.currentCheckpoint = JSON.parse(saved);
                return this.currentCheckpoint;
            }
        } catch (e) {
            console.log('Failed to load checkpoint');
        }
        return null;
    }

    /**
     * Resume game from checkpoint
     */
    resumeFromCheckpoint() {
        if (!this.currentCheckpoint) {
            this.currentCheckpoint = this.loadCheckpoint();
        }

        if (this.currentCheckpoint) {
            // Restore game state
            this.level = this.currentCheckpoint.level;
            this.score = this.currentCheckpoint.score;
            this.coins = this.currentCheckpoint.coins;
            this.difficultyMultiplier = this.currentCheckpoint.difficultyMultiplier;
            this.fastestReaction = this.currentCheckpoint.fastestReaction;

            // Reset other state
            this.misses = 0;
            this.penalties = 0;
            this.comboCount = 0;
            this.comboMultiplier = 1;
            this.successfulTapsCount = 0;
            this.consecutiveSuccesses = 0;

            // ENHANCED: Reset lives with bonus for higher levels
            const bonusLives = Math.floor(this.level / 10);
            this.maxMissLives = Math.min(5 + bonusLives, 8);
            this.maxPenaltyLives = Math.min(5 + bonusLives, 8);
            this.missLives = this.maxMissLives;
            this.penaltyLives = this.maxPenaltyLives;

            // Update displays
            this.elements.scoreDisplay.textContent = this.score;
            this.elements.coinsDisplay.textContent = this.coins;
            this.elements.levelDisplay.textContent = this.level;
            this.elements.missesDisplay.textContent = '0';
            this.elements.penaltiesDisplay.textContent = '0';
            this.elements.fastestFingerDisplay.textContent = `${this.fastestReaction}ms`;
            this.updateLivesDisplay();

            // Update difficulty tier
            this.updateDifficultyTier();

            // Adjust game parameters based on level (min 400ms for harder late game)
            this.responseWindow = Math.max(3000 - (this.level * 15), 400);
            this.buttonSize = Math.max(200 - (this.level * 3), 100);

            // Hide game over screen, show game
            this.elements.gameOverScreen.classList.add('hidden');
            this.elements.gameScreen.style.display = 'block';

            // Resume audio context
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }

            // Start game
            this.startFadeCycle();
            this.scheduleNextCall();
        }
    }

    /**
     * Show checkpoint info on game over screen
     */
    showCheckpointInfo() {
        const checkpoint = this.loadCheckpoint();
        if (checkpoint) {
            this.elements.checkpointInfo.classList.remove('hidden');
            this.elements.checkpointTierName.textContent = checkpoint.difficultyTier;
            this.elements.checkpointLevel.textContent = checkpoint.level;
            this.elements.checkpointScore.textContent = checkpoint.score;
            this.elements.resumeCheckpointBtn.classList.remove('hidden');
        } else {
            this.elements.checkpointInfo.classList.add('hidden');
            this.elements.resumeCheckpointBtn.classList.add('hidden');
        }
    }

    /* ============================================
       PLAYER INPUT HANDLING
       ============================================ */

    /**
     * Handle successful tap on the tap button
     * NEW: Check for advanced tricks (reverse psychology, speed trap, double-tap)
     */
    handleTap() {
        // Ignore if not waiting or debouncing
        if (!this.isWaiting || this.isDebouncing) return;

        // NEW: Check for reverse psychology - DON'T TAP!
        if (this.currentCallIsDontTap) {
            this.currentCallIsDontTap = false;
            return this.handleEarlyClick(); // Tapping during DON'T TAP = penalty
        }

        // Calculate reaction time first
        const reactionTime = Date.now() - this.currentReactionStart;

        // NEW: Check for speed trap - too fast = miss
        if (this.currentCallIsSpeedTrap && reactionTime < this.speedTrapMinimum) {
            this.currentCallIsSpeedTrap = false;
            return this.missCall(); // Too fast!
        }

        // NEW: Handle double-tap requirement
        if (this.doubleTapRequired) {
            this.doubleTapCount++;

            // Check if taps are too close together (spam protection)
            const timeSinceLastTap = Date.now() - this.lastTapTime;
            if (this.doubleTapCount > 1 && timeSinceLastTap < 200) {
                this.doubleTapRequired = false;
                this.doubleTapCount = 0;
                return this.handleEarlyClick(); // Spam = penalty
            }

            this.lastTapTime = Date.now();

            if (this.doubleTapCount === 1) {
                // First tap - show counter
                this.elements.callIndicator.textContent = 'SAHUR! ×2 (1/2)';
                this.elements.tapArea.classList.add('glow');
                setTimeout(() => this.elements.tapArea.classList.remove('glow'), 200);
                return; // Wait for second tap
            } else if (this.doubleTapCount >= 2) {
                // Second tap successful - continue to normal handling
                this.doubleTapRequired = false;
                this.doubleTapCount = 0;
                // Fall through to normal success handling
            }
        }

        // Set flags and stop timer
        this.isWaiting = false;
        this.isDebouncing = true;
        clearTimeout(this.responseTimeout);
        this.stopTimer();  // Stop the timer display

        // Update fastest finger (reactionTime already calculated above)
        this.updateFastestFinger(reactionTime);

        // NEW: Update adaptive difficulty based on reaction time
        this.updateDifficultyMultiplier(reactionTime);

        // NEW: Update combo system
        this.updateComboSystem(reactionTime);

        // Reset debounce after delay
        setTimeout(() => {
            this.isDebouncing = false;
        }, this.debounceTime);

        // NEW: Track successful taps for checkpoint
        this.successfulTapsCount++;
        this.checkAndSaveCheckpoint();

        // Award points (scales with level AND combo multiplier)
        const coinReward = this.level;
        this.coins += coinReward;
        const baseScore = 10 * this.level;
        const scoredPoints = Math.floor(baseScore * this.comboMultiplier);
        this.score += scoredPoints;

        // Update displays
        this.updateDisplay('coins', this.coins);
        this.updateDisplay('score', this.score);

        // Floating score popup (addictive feedback)
        const isFast = reactionTime < 300;
        this.showFloatingScore(scoredPoints, isFast);

        // Reaction time feedback (PERFECT/GREAT/GOOD) - shows different text based on speed
        this.showReactionFeedback(reactionTime);

        // Visual feedback (enhanced)
        this.triggerSuccessEffects(reactionTime);
        this.updateComboEffects();

        // Play success sound with dynamic intensity
        this.playSuccessSound();

        // Level up every 20 points (FASTER PROGRESSION for engaging gameplay)
        // BONUS: Extra level-ups for fast consecutive successes
        const pointsPerLevel = 20;
        const shouldLevelUp = this.score % pointsPerLevel === 0 || 
                             (this.consecutiveSuccesses >= 10 && this.score % 10 === 0);
        
        if (shouldLevelUp) {
            const oldTier = this.getDifficultyTier();
            this.level++;

            // Bouncing animation for level display
            this.elements.levelDisplay.parentElement.classList.add('highlight');
            this.elements.levelDisplay.parentElement.style.animation = 'levelBounce 0.6s ease-out';
            setTimeout(() => {
                this.elements.levelDisplay.parentElement.style.animation = '';
                this.elements.levelDisplay.parentElement.classList.remove('highlight');
            }, 600);

            this.elements.levelDisplay.textContent = this.level;

            // Update difficulty tier display
            const newTier = this.getDifficultyTier();
            this.updateDifficultyTier();
            this.updateTierBackground();
            this.triggerLevelUpEffects();

            // ENHANCED: Check for life bonus at milestones (level 10, 20, 30, etc.)
            this.checkLifeBonus();

            // ENHANCED: Save checkpoint on level up and tier change
            this.saveCheckpointOnLevelUp();
            this.saveCheckpointOnTierChange(oldTier, newTier);

            // Response window decrease - minimum now 400ms for harder late game
            this.responseWindow = Math.max(this.responseWindow - 15, 400);

            this.shrinkButton();
            this.updateFadeCycle();

            // Invisible duration only starts at level 6
            if (this.level >= 6) {
                this.invisibleDuration = Math.min(this.invisibleDuration + 80, 800);
            }
        }

        // ENHANCED: Check for life regeneration on sustained success
        this.checkLifeRegeneration();

        // Make button invisible temporarily (only level 6+)
        if (this.level >= 6) {
            this.makeButtonInvisible();
        }

        // Move button to new position (only after level 3)
        if (this.level > 3) {
            this.moveTapButton();
        }

        // Schedule next call
        this.scheduleNextCall();
    }

    /**
     * Handle early click (clicking before SAHUR appears)
     * NEW: Penalty system for impatient clicking
     */
    handleEarlyClick() {
        // Ignore if debouncing
        if (this.isDebouncing) return;

        this.isDebouncing = true;
        setTimeout(() => {
            this.isDebouncing = false;
        }, this.debounceTime);

        // ENHANCED: Use penalty lives pool
        this.penaltyLives--;
        this.penalties++;  // Legacy counter for display
        this.elements.penaltiesDisplay.textContent = this.penalties;
        this.updateLivesDisplay();

        // Reset successful taps and combo
        this.successfulTapsCount = 0;
        this.consecutiveSuccesses = 0;
        this.comboCount = 0;
        this.comboMultiplier = 1;
        this.hideComboDisplay();

        // Visual feedback - shake button, screen shake, and miss effects
        this.elements.tapArea.classList.add('shake');
        setTimeout(() => this.elements.tapArea.classList.remove('shake'), 500);
        this.screenShake();  // Add screen shake on early tap
        this.triggerMissEffects();
        this.updateComboEffects();

        // Update penalty display styling
        const penaltyItem = this.elements.penaltiesDisplay.parentElement;
        penaltyItem.classList.add('highlight');

        // Add danger styling if low on penalty lives
        if (this.penaltyLives <= 2) {
            penaltyItem.classList.add('danger');
        }

        setTimeout(() => {
            penaltyItem.classList.remove('highlight');
        }, 300);

        // Play penalty sound
        this.playPenaltySound();

        // Game over if penalty lives depleted
        if (this.penaltyLives <= 0) {
            this.gameOver();
        }
    }

    /**
     * Update fastest finger display
     * NEW: Track and display fastest reaction time
     */
    updateFastestFinger(reactionTime) {
        const fastestFingerItem = this.elements.fastestFingerDisplay.parentElement;

        // Update if this is a new record
        if (reactionTime < this.fastestReaction) {
            this.fastestReaction = reactionTime;

            // Show as new record with animation
            fastestFingerItem.classList.add('new-record');
            setTimeout(() => {
                fastestFingerItem.classList.remove('new-record');
            }, 500);
        }

        // Update display
        this.elements.fastestFingerDisplay.textContent = `${this.fastestReaction}ms`;
    }

    /**
     * Make the tap button invisible for a duration
     * This adds difficulty at higher levels
     */
    makeButtonInvisible() {
        if (this.level < 2) return;

        // Duration increases with level
        const duration = Math.min(200 + (this.level * 80), 1200);

        this.elements.tapArea.classList.add('invisible');

        setTimeout(() => {
            this.elements.tapArea.classList.remove('invisible');
        }, duration);
    }

    /**
     * Update fade cycle when level changes
     */
    updateFadeCycle() {
        if (this.fadeInterval) {
            clearInterval(this.fadeInterval);
        }
        this.startFadeCycle();
    }

    /**
     * Handle miss-click (clicking wrong area during call)
     */
    handleMissClick() {
        // Ignore if not waiting or debouncing
        if (!this.isWaiting || this.isDebouncing) return;

        // Set flags
        this.isWaiting = false;
        this.isDebouncing = true;
        clearTimeout(this.responseTimeout);

        // Reset debounce
        setTimeout(() => {
            this.isDebouncing = false;
        }, this.debounceTime);

        // Register miss
        this.missCall();
    }

    /* ============================================
       CHEAT CODE SYSTEM
       ============================================ */

    /**
     * Toggle cheat code input visibility
     * NEW: Press 'C' three times to open
     */
    toggleCheatCode() {
        this.cheatCodeActive = !this.cheatCodeActive;

        if (this.cheatCodeActive) {
            this.elements.cheatContainer.classList.remove('hidden');
            this.elements.cheatInput.focus();
        } else {
            this.elements.cheatContainer.classList.add('hidden');
            this.elements.cheatInput.value = '';
        }
    }

    /**
     * Submit and validate cheat code
     * NEW: "tralalala" adds +3 lives to each category
     */
    submitCheatCode() {
        const code = this.elements.cheatInput.value.toLowerCase().trim();

        if (code === 'tralalala') {
            // Grant extra lives!
            this.maxLives += 3;

            // Reset current misses/penalties to give breathing room
            const livesAdded = Math.min(3, this.misses) + Math.min(3, this.penalties);
            this.misses = Math.max(0, this.misses - 3);
            this.penalties = Math.max(0, this.penalties - 3);

            // Update displays
            this.elements.missesDisplay.textContent = this.misses;
            this.elements.penaltiesDisplay.textContent = this.penalties;

            // Remove danger styling if applicable
            if (this.penalties < 2) {
                this.elements.penaltiesDisplay.parentElement.classList.remove('danger');
            }

            // Visual celebration!
            this.playCheatSuccessSound();
            this.showCheatSuccessMessage();

            // Clear and hide input
            this.elements.cheatInput.value = '';
            this.toggleCheatCode();
        } else {
            // Wrong code - shake input
            this.elements.cheatInput.style.animation = 'shake 0.5s';
            setTimeout(() => {
                this.elements.cheatInput.style.animation = '';
            }, 500);

            this.playPenaltySound();
        }
    }

    /**
     * Show cheat code success message
     */
    showCheatSuccessMessage() {
        // Temporarily show success in call indicator
        this.elements.callIndicator.textContent = '✨ +3 LIVES! ✨';
        this.elements.callIndicator.style.color = '#00ff88';
        this.elements.callIndicator.style.fontSize = '3rem';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
            setTimeout(() => {
                this.elements.callIndicator.classList.add('hidden');
                this.elements.callIndicator.style.color = '#ffd700';
                this.elements.callIndicator.style.fontSize = '4rem';
            }, 300);
        }, 2000);
    }

    /**
     * Play celebration sound for cheat code success
     */
    playCheatSuccessSound() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        // Ascending celebration tones
        [0, 0.15, 0.3].forEach((delay, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.frequency.value = 800 + (i * 200);
            osc.type = 'sine';

            gain.gain.setValueAtTime(0.4, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.2);

            osc.start(now + delay);
            osc.stop(now + delay + 0.2);
        });
    }

    /* ============================================
       UI UPDATES
       ============================================ */

    /**
     * Update a HUD display with highlight animation
     * @param {string} id - Element ID to update
     * @param {number} value - New value to display
     */
    updateDisplay(id, value) {
        const elem = document.getElementById(id);
        elem.textContent = value;
        elem.parentElement.classList.add('highlight');
        setTimeout(() => {
            elem.parentElement.classList.remove('highlight');
        }, 300);
    }

    /**
     * Shrink the tap button as difficulty increases
     * NEW: Much more gradual shrinking
     */
    shrinkButton() {
        // Much gentler shrinking: starts at 200px, minimum 100px
        // Only shrinks 3px per level (was 8px)
        this.buttonSize = Math.max(this.buttonSize - 3, 100);

        // Gentler font size reduction
        const fontSize = Math.max(2.5 - (this.level * 0.04), 1.5);

        this.elements.tapArea.style.width = `${this.buttonSize}px`;
        this.elements.tapArea.style.height = `${this.buttonSize}px`;
        this.elements.tapArea.style.fontSize = `${fontSize}rem`;

        // Gentler transition speed change
        const transitionSpeed = Math.max(0.3 - (this.level * 0.008), 0.12);
        this.elements.tapArea.style.transitionDuration = `${transitionSpeed}s`;
    }

    /**
     * Move tap button to random position on screen
     */
    moveTapButton() {
        const container = this.elements.gameScreen.getBoundingClientRect();
        const btnSize = this.buttonSize;
        const minMargin = 25;

        // Calculate valid position ranges
        const maxLeft = container.width - btnSize - minMargin;
        const maxBottom = container.height - btnSize - minMargin;

        // Generate random position
        const newLeft = minMargin + Math.random() * (maxLeft - minMargin);
        const newBottom = minMargin + Math.random() * (maxBottom - minMargin * 2);

        // Apply new position
        this.elements.tapArea.style.left = `${newLeft}px`;
        this.elements.tapArea.style.bottom = `${newBottom}px`;
        this.elements.tapArea.style.transform = 'translateX(0)';
    }

    /* ============================================
       MISS HANDLING
       ============================================ */

    /**
     * Handle missed call (player didn't respond in time)
     * NEW: Added timer stop and reset combos/checkpoints
     */
    missCall() {
        this.isWaiting = false;
        this.stopTimer();

        // ENHANCED: Use miss lives pool
        this.missLives--;
        this.misses++;  // Legacy counter for display
        this.elements.missesDisplay.textContent = this.misses;
        this.updateLivesDisplay();

        // Reset successful taps and combo
        this.successfulTapsCount = 0;
        this.consecutiveSuccesses = 0;
        this.comboCount = 0;
        this.comboMultiplier = 1;
        this.hideComboDisplay();

        // Shake character area and screen as feedback
        this.elements.characterArea.classList.add('shake');
        setTimeout(() => this.elements.characterArea.classList.remove('shake'), 500);
        this.screenShake();  // Screen shake on miss
        this.triggerMissEffects();
        this.updateComboEffects();

        // Play miss sound with dynamic intensity
        this.playMissSound();

        // Game over if miss lives depleted
        if (this.missLives <= 0) {
            this.gameOver();
        } else {
            this.scheduleNextCall();
        }
    }

    /**
     * Handle successful wait (player correctly didn't tap on a wait trick)
     */
    successfulWait() {
        this.isWaiting = false;
        this.stopTimer();

        // Reset wait flag
        this.currentCallShouldWait = false;
        this.currentCallIsDontTap = false;

        // Award points for patience
        const waitBonus = 50 + (this.level * 5);
        this.score += waitBonus;
        this.elements.scoreDisplay.textContent = this.score;

        // Show success feedback
        this.showFloatingScore(waitBonus, false);
        this.elements.callIndicator.textContent = 'NICE WAIT!';
        this.elements.callIndicator.style.color = '#00ff88';
        this.elements.callIndicator.classList.remove('hidden');
        this.elements.callIndicator.style.opacity = '1';

        setTimeout(() => {
            this.elements.callIndicator.style.opacity = '0';
            this.elements.callIndicator.style.color = '#ffd700';
        }, 800);

        // Play success sound
        this.playSuccessSound();

        // Increment consecutive successes
        this.consecutiveSuccesses++;
        this.successfulTapsCount++;

        // Check high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
            this.updateHighScoreDisplay();
        }

        // Schedule next call
        this.scheduleNextCall();
    }

    /* ============================================
       AUDIO/SOUND EFFECTS
       Uses Web Audio API to generate sounds
       ============================================ */

    /**
     * Play drum sound when "SAHUR!" appears
     * NEW: Dynamic intensity based on level - starts SOFT, gets LOUD and INTENSE
     */
    playDrumSound() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        // PROGRESSIVE VOLUME: Starts very soft (0.12), builds to LOUD (1.0)
        // Level 1-5: Gentle and soft (0.12 - 0.25)
        // Level 6-15: Moderate (0.3 - 0.6)
        // Level 16+: LOUD and INTENSE (0.7 - 1.0)
        const baseVolume = Math.min(0.12 + (this.level * 0.04), 1.0);

        // PROGRESSIVE BASS: Gets deeper and more powerful at higher levels
        const bass = this.audioContext.createOscillator();
        const bassGain = this.audioContext.createGain();
        bass.connect(bassGain);
        bassGain.connect(this.audioContext.destination);

        // Bass frequency drops at higher levels (more powerful)
        bass.frequency.value = Math.max(100 - (this.level * 1.5), 50);
        bass.type = 'sine';
        bassGain.gain.setValueAtTime(baseVolume, now);
        bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        bass.start(now);
        bass.stop(now + 0.25);

        // MID-RANGE: Gets more aggressive at higher levels
        const mid = this.audioContext.createOscillator();
        const midGain = this.audioContext.createGain();
        mid.connect(midGain);
        midGain.connect(this.audioContext.destination);

        // Frequency increases with level (more aggressive)
        mid.frequency.value = 180 + (this.level * 10);
        mid.type = this.level > 10 ? 'sawtooth' : 'triangle'; // Harsher at high levels
        midGain.gain.setValueAtTime(baseVolume * 0.6, now);
        midGain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        mid.start(now);
        mid.stop(now + 0.18);

        // HIGH-FREQUENCY NOISE: Becomes more prominent and harsh at high levels
        const noise = this.audioContext.createBufferSource();
        const noiseBuffer = this.audioContext.createBuffer(1, 4410, 44100);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < 4410; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        noise.buffer = noiseBuffer;

        const noiseFilter = this.audioContext.createBiquadFilter();
        noiseFilter.type = 'highpass';
        // Filter becomes more aggressive at higher levels
        noiseFilter.frequency.value = 800 + (this.level * 30);

        const noiseGain = this.audioContext.createGain();
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.audioContext.destination);
        noiseGain.gain.setValueAtTime(baseVolume * 0.4, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        noise.start(now);
        noise.stop(now + 0.12);

        // EXTRA PRESSURE at high levels: Add distortion and extra hits
        if (this.level > 15) {
            // Extra bass thump for PRESSURE
            const extraBass = this.audioContext.createOscillator();
            const extraBassGain = this.audioContext.createGain();
            extraBass.connect(extraBassGain);
            extraBassGain.connect(this.audioContext.destination);
            extraBass.frequency.value = 40;
            extraBass.type = 'sine';
            extraBassGain.gain.setValueAtTime(baseVolume * 0.8, now);
            extraBassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            extraBass.start(now + 0.05);
            extraBass.stop(now + 0.35);
        }
    }

    /**
     * Play success sound when player taps correctly
     * NEW: Scales with level - gentle at first, more triumphant at higher levels
     */
    playSuccessSound() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        // Volume scales gently with level
        const volume = Math.min(0.2 + (this.level * 0.015), 0.5);

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        // Rising pitch for positive feedback - gets higher at advanced levels
        const startFreq = 700 + (this.level * 20);
        const endFreq = 1000 + (this.level * 40);
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.12);
        osc.type = 'sine';

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc.start(now);
        osc.stop(now + 0.12);

        // Add second harmonic at higher levels for richness
        if (this.level > 8) {
            const osc2 = this.audioContext.createOscillator();
            const gain2 = this.audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(this.audioContext.destination);
            osc2.frequency.setValueAtTime(startFreq * 1.5, now);
            osc2.frequency.exponentialRampToValueAtTime(endFreq * 1.5, now + 0.12);
            osc2.type = 'sine';
            gain2.gain.setValueAtTime(volume * 0.3, now);
            gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
            osc2.start(now);
            osc2.stop(now + 0.12);
        }
    }

    /**
     * Play miss sound when player fails
     * NEW: Scales from gentle to HARSH and LOUD
     */
    playMissSound() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        // Volume increases dramatically: gentle warning to LOUD punishment
        const volume = Math.min(0.25 + (this.level * 0.05), 1.0);

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        // Gets lower and harsher at higher levels
        osc.frequency.value = Math.max(220 - (this.level * 5), 100);
        osc.type = this.level > 10 ? 'square' : 'sawtooth'; // Harsher at high levels

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

        osc.start(now);
        osc.stop(now + 0.5);

        // Add dissonant second tone at higher levels for STRESS
        if (this.level > 8) {
            const osc2 = this.audioContext.createOscillator();
            const gain2 = this.audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(this.audioContext.destination);
            osc2.frequency.value = Math.max(220 - (this.level * 5), 100) * 1.3; // Dissonant interval
            osc2.type = 'square';
            gain2.gain.setValueAtTime(volume * 0.6, now);
            gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
            osc2.start(now + 0.05);
            osc2.stop(now + 0.55);
        }
    }

    /**
     * Play penalty sound for early clicks
     * NEW: Harsh warning sound
     */
    playPenaltySound() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        // Quick harsh buzzer sound
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        // Buzzer frequency
        osc.frequency.value = 150;
        osc.type = 'square';

        // Quick burst
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

        osc.start(now);
        osc.stop(now + 0.15);

        // Second burst for emphasis
        const osc2 = this.audioContext.createOscillator();
        const gain2 = this.audioContext.createGain();
        osc2.connect(gain2);
        gain2.connect(this.audioContext.destination);
        osc2.frequency.value = 130;
        osc2.type = 'square';
        gain2.gain.setValueAtTime(0.3, now + 0.08);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.2);
    }

    /**
     * Play warning sound before fake tricks (escalating with level)
     * NEW: Subtle to obvious based on level
     */
    playWarningSound() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        // Level-based warning intensity
        let frequency, volume, duration;

        if (this.level < 16) {
            // Levels 10-15: Very subtle pitch variation
            frequency = 180 + Math.random() * 20; // Slight variation
            volume = 0.08; // Very quiet
            duration = 0.05;
        } else if (this.level < 26) {
            // Levels 16-25: Distinct pre-warning beep
            frequency = 300;
            volume = 0.15;
            duration = 0.1;
        } else {
            // Level 26+: Clear warning beep
            frequency = 400;
            volume = 0.25;
            duration = 0.15;
        }

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.frequency.value = frequency;
        osc.type = 'sine';

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

        osc.start(now);
        osc.stop(now + duration);
    }

    /**
     * Play combo celebration sound
     * NEW: Different sounds for different multiplier levels
     */
    playComboSound(multiplier) {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        if (multiplier >= 10) {
            // Legendary - triumphant chord sequence
            const frequencies = [523, 659, 784, 1047]; // C major chord up
            frequencies.forEach((freq, i) => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                osc.frequency.value = freq;
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.3, now + (i * 0.1));
                gain.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.1) + 0.3);
                osc.start(now + (i * 0.1));
                osc.stop(now + (i * 0.1) + 0.3);
            });
        } else if (multiplier >= 5) {
            // High multiplier - ascending tones
            [600, 800, 1000].forEach((freq, i) => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                osc.frequency.value = freq;
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.25, now + (i * 0.08));
                gain.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.08) + 0.2);
                osc.start(now + (i * 0.08));
                osc.stop(now + (i * 0.08) + 0.2);
            });
        } else {
            // Basic combo - simple ascending tone
            [700, 900].forEach((freq, i) => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                osc.frequency.value = freq;
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.2, now + (i * 0.1));
                gain.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.1) + 0.15);
                osc.start(now + (i * 0.1));
                osc.stop(now + (i * 0.1) + 0.15);
            });
        }
    }

    /**
     * Play game over sound sequence
     */
    playGameOverSound() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        // Play three descending tones
        for (let i = 0; i < 3; i++) {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.frequency.value = 150 - (i * 30);
            osc.type = 'sawtooth';

            gain.gain.setValueAtTime(0.5, now + (i * 0.15));
            gain.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.15) + 0.3);

            osc.start(now + (i * 0.15));
            osc.stop(now + (i * 0.15) + 0.3);
        }
    }

    /* ============================================
       GAME OVER AND RESTART
       ============================================ */

    /**
     * End the game and show game over screen
     * Comprehensive resource cleanup to prevent leaks
     */
    gameOver() {
        // FIRST: Cleanup all resources immediately
        this.cleanupAllResources();

        // Update high score if beaten
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
            this.updateHighScoreDisplay();
        }

        // Resume audio context ONLY for game over sound
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        // Change character to angry
        this.setCharacterImage(SVG_ANGRY);
        this.playGameOverSound();

        // Show game over screen after delay
        setTimeout(() => {
            this.elements.gameScreen.style.display = 'none';
            this.elements.finalScore.textContent = this.score;
            document.getElementById('final-high-score').textContent = this.highScore;

            // Show checkpoint info if available
            this.showCheckpointInfo();

            this.elements.gameOverScreen.classList.remove('hidden');

            // Suspend audio again after game over sound finishes
            if (this.audioContext) {
                setTimeout(() => {
                    this.audioContext.suspend();
                }, 1500);
            }
        }, 1000);
    }

    pauseGame() {
        if (this.isPaused) return;
        this.isPaused = true;

        this.clearAllTimeouts();
        this.stopTimer();

        if (this.elements.pauseScreen) {
            this.elements.pauseScreen.classList.remove('hidden');
        }
    }

    resumeGame() {
        if (!this.isPaused) return;
        this.isPaused = false;

        if (this.elements.pauseScreen) {
            this.elements.pauseScreen.classList.add('hidden');
        }

        this.scheduleNextCall();
    }

    quitToMenu() {
        this.isPaused = false;
        this.clearAllTimeouts();
        this.stopTimer();

        if (this.elements.pauseScreen) {
            this.elements.pauseScreen.classList.add('hidden');
        }

        this.elements.gameScreen.style.display = 'none';
        this.elements.startScreen.style.display = 'flex';
    }

    /**
     * Restart the game with fresh state
     * NEW: Reset penalties, fastest finger, and starting difficulty
     */
    restart() {
        // Reset all game state
        this.score = 0;
        this.coins = 0;
        this.misses = 0;
        this.penalties = 0;
        this.level = 1;
        this.isWaiting = false;
        this.isDebouncing = false;

        // NEW: Reset fastest finger tracking
        this.fastestReaction = Infinity;
        this.elements.fastestFingerDisplay.textContent = '0ms';

        // NEW: Reset adaptive difficulty
        this.reactionTimeHistory = [];
        this.averageReactionTime = 0;
        this.difficultyMultiplier = 1.0;

        // NEW: Reset combo system
        this.comboCount = 0;
        this.comboMultiplier = 1;
        this.personalBestBeats = 0;
        this.consecutiveSuccesses = 0;

        // Reset checkpoint tracking
        this.successfulTapsCount = 0;
        this.checkpointReady = false;

        // ENHANCED: Reset lives to full
        this.missLives = 5;
        this.penaltyLives = 5;
        this.maxMissLives = 5;
        this.maxPenaltyLives = 5;

        // NEW: Reset advanced trick flags
        this.currentCallIsDontTap = false;
        this.currentCallIsSpeedTrap = false;
        this.speedTrapMinimum = 0;
        this.panicSequenceActive = false;
        this.panicSequenceCount = 0;
        this.doubleTapRequired = false;
        this.doubleTapCount = 0;
        this.lastTapTime = 0;
        this.timeDilationMultiplier = 1.0;
        this.mirrorModeActive = false;

        // NEW: Keep maxLives from cheat code (don't reset)
        // This way the cheat code persists across restarts

        // NEW: Reset to easy starting difficulty
        this.baseDelay = 3500;
        this.responseWindow = 3000;
        this.buttonSize = 200;
        this.invisibleDuration = 0;

        // Reset displays
        this.elements.scoreDisplay.textContent = '0';
        this.elements.coinsDisplay.textContent = '0';
        this.elements.missesDisplay.textContent = '0';
        this.elements.penaltiesDisplay.textContent = '0';
        this.elements.levelDisplay.textContent = '1';
        this.updateLivesDisplay();

        // Remove penalty danger styling
        const penaltyItem = this.elements.penaltiesDisplay.parentElement;
        penaltyItem.classList.remove('danger');

        // NEW: Reset difficulty tier display
        this.updateDifficultyTier();

        // NEW: Hide combo and checkpoint displays
        this.elements.comboDisplay.classList.add('hidden');
        this.elements.checkpointIndicator.classList.add('hidden');
        this.elements.scoreMultiplier.classList.add('hidden');
        this.elements.reactionTrend.textContent = '';

        // Reset character image
        if (this.cachedImageUrl) {
            this.setCharacterImage(this.cachedImageUrl);
        } else {
            this.setCharacterImage(SVG_NORMAL);
        }

        // Reset tap button position and size (NEW: bigger starting size)
        this.elements.tapArea.style.left = '50%';
        this.elements.tapArea.style.bottom = '10%';
        this.elements.tapArea.style.transform = 'translateX(-50%)';
        this.elements.tapArea.style.width = '200px';   // NEW: Start bigger
        this.elements.tapArea.style.height = '200px';  // NEW: Start bigger
        this.elements.tapArea.style.fontSize = '2.5rem';
        this.elements.tapArea.style.transitionDuration = '0.3s';
        this.elements.tapArea.classList.remove('invisible');

        // Reset screen animations
        this.elements.gameScreen.classList.remove('fade-out', 'fade-in');

        // Hide timer
        this.stopTimer();

        // Show game screen
        this.elements.gameOverScreen.classList.add('hidden');
        this.elements.gameScreen.style.display = 'block';

        // Resume audio context for new game
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        // Start new game
        this.startFadeCycle();
        this.scheduleNextCall();
    }
}

/* ============================================
   INITIALIZE GAME
   Create game instance when page loads
   ============================================ */
const game = new Game();

