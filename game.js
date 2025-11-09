/* ============================================
   TUNG TUNG SAHUR GAME - GAME LOGIC
   ============================================ */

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
        
        // Lives system for cheat code
        this.maxLives = 3;  // Can be increased with cheat code
        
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
        
        // NEW: Difficulty tiers
        this.difficultyTiers = [
            { name: 'Gentle Wake-Up', min: 1, max: 5, class: 'difficulty-tier-gentle' },
            { name: 'Morning Stretch', min: 6, max: 10, class: 'difficulty-tier-morning' },
            { name: 'Getting Serious', min: 11, max: 15, class: 'difficulty-tier-serious' },
            { name: 'Drum Master', min: 16, max: 20, class: 'difficulty-tier-master' },
            { name: 'Speed Demon', min: 21, max: 30, class: 'difficulty-tier-speed' },
            { name: "Tung Sahur's Challenge", min: 31, max: 40, class: 'difficulty-tier-challenge' },
            { name: 'Legendary Drummer', min: 41, max: Infinity, class: 'difficulty-tier-legendary' }
        ];
        
        // Game flow control flags
        this.isWaiting = false;        // Waiting for player to tap
        this.isDebouncing = false;     // Preventing double-taps
        this.cheatCodeActive = false;  // Cheat code input visibility
        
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
            reactionTrend: document.getElementById('reaction-trend')
        };
        
        // Audio context for sound generation
        this.audioContext = null;
        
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
        } catch {}
    }
    
    /**
     * Update high score display in HUD
     */
    updateHighScoreDisplay() {
        this.elements.highScoreDisplay.textContent = this.highScore;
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
        
        // Tap area (main game button)
        this.elements.tapArea.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            
            // NEW: Check if player clicked too early (before SAHUR appears)
            if (!this.isWaiting && !this.isDebouncing) {
                this.handleEarlyClick();
            } else if (this.isWaiting) {
                this.handleTap();
            }
        });
        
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
        
        // Adjust multiplier based on average
        if (this.averageReactionTime < 300) {
            // Very fast - increase difficulty
            this.difficultyMultiplier = Math.min(this.difficultyMultiplier + 0.1, 3.0);
        } else if (this.averageReactionTime > 800) {
            // Slow - ease difficulty
            this.difficultyMultiplier = Math.max(this.difficultyMultiplier - 0.05, 0.5);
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
        const baseDelay = Math.max(this.baseDelay - (this.level * 25), 800);
        const delay = baseDelay / this.difficultyMultiplier; // Faster multiplier = shorter delay
        this.callTimeout = this.safeSetTimeout(() => this.makeCall(), delay);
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
        
        // NEW: Progressive trick system starts at level 10
        const trickChance = this.level >= 10 ? Math.min((this.level - 10) * 0.02 + 0.1, 0.4) : 0;
        const useTrick = this.level >= 10 && Math.random() < trickChance;
        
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
                this.missCall();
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
        
        // Basic tricks (Level 10+)
        if (this.level >= 10) {
            tricks.push('delayed');
        }
        if (this.level >= 15) {
            tricks.push('wrong_color', 'silent');
        }
        
        // Advanced tricks unlock progressively
        if (this.level >= 18) {
            tricks.push('reverse_psychology');
        }
        if (this.level >= 19) {
            tricks.push('phantom_drum');
        }
        if (this.level >= 20) {
            tricks.push('double', 'moving', 'ghost_input');
        }
        if (this.level >= 21) {
            tricks.push('morphing_button');
        }
        if (this.level >= 22) {
            tricks.push('speed_trap');
        }
        if (this.level >= 23) {
            tricks.push('mirror_mode');
        }
        if (this.level >= 24) {
            tricks.push('panic_mode');
        }
        if (this.level >= 25) {
            tricks.push('flickering', 'time_dilation');
        }
        if (this.level >= 26) {
            tricks.push('decoy_barrage');
        }
        if (this.level >= 27) {
            tricks.push('double_tap');
        }
        
        // Level 30+: Possibility of trick combinations
        if (this.level >= 30 && Math.random() < 0.2) {
            return this.selectTrickCombination();
        }
        
        // Level 41+: Higher chance of combinations
        if (this.level >= 41 && Math.random() < 0.3) {
            return this.selectTrickCombination();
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
        // Handle trick combinations (array)
        if (Array.isArray(trickType)) {
            trickType.forEach(trick => this.executeSingleTrick(trick));
            return;
        }
        
        // Handle single trick
        this.executeSingleTrick(trickType);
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
        this.elements.timerBar.style.width = '100%';
        
        // NEW: Apply time dilation to visual timer (not actual response window!)
        const visualDuration = this.responseWindow / this.timeDilationMultiplier;
        this.elements.timerBar.style.transitionDuration = `${visualDuration}ms`;
        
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
            } else if (this.comboCount >= 7) {
                this.comboMultiplier = 5;
                this.showComboNotification('UNSTOPPABLE!', 5);
            } else if (this.comboCount >= 5) {
                this.comboMultiplier = 3;
                this.showComboNotification('DRUM MASTER!', 3);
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
    
    /* ============================================
       CHECKPOINT SYSTEM
       ============================================ */
    
    /**
     * Check and save checkpoint if conditions met
     */
    checkAndSaveCheckpoint() {
        // Save checkpoint every 20 successful taps without misses/penalties
        if (this.successfulTapsCount >= 20 && !this.checkpointReady) {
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
            
            // Update displays
            this.elements.scoreDisplay.textContent = this.score;
            this.elements.coinsDisplay.textContent = this.coins;
            this.elements.levelDisplay.textContent = this.level;
            this.elements.missesDisplay.textContent = '0';
            this.elements.penaltiesDisplay.textContent = '0';
            this.elements.fastestFingerDisplay.textContent = `${this.fastestReaction}ms`;
            
            // Update difficulty tier
            this.updateDifficultyTier();
            
            // Adjust game parameters based on level
            this.responseWindow = Math.max(3000 - (this.level * 15), 600);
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
        const scoredPoints = Math.floor(baseScore * this.comboMultiplier); // Exponential with multiplier
        this.score += scoredPoints;
        
        // Update displays
        this.updateDisplay('coins', this.coins);
        this.updateDisplay('score', this.score);
        
        // Visual feedback
        this.elements.tapArea.classList.add('glow');
        setTimeout(() => this.elements.tapArea.classList.remove('glow'), 500);
        
        // Play success sound with dynamic intensity
        this.playSuccessSound();
        
        // Level up every 50 points (MORE GRADUAL DIFFICULTY)
        if (this.score % 50 === 0) {
            this.level++;
            
            // NEW: Bouncing animation for level display
            this.elements.levelDisplay.parentElement.classList.add('highlight');
            this.elements.levelDisplay.parentElement.style.animation = 'levelBounce 0.6s ease-out';
            setTimeout(() => {
                this.elements.levelDisplay.parentElement.style.animation = '';
                this.elements.levelDisplay.parentElement.classList.remove('highlight');
            }, 600);
            
            this.elements.levelDisplay.textContent = this.level;
            
            // NEW: Update difficulty tier display
            this.updateDifficultyTier();
            
            // VERY gradual response window decrease (even slower!)
            // Starts at 3000ms, decreases by only 15ms per level
            // Minimum 600ms at very high levels
            this.responseWindow = Math.max(this.responseWindow - 15, 600);
            
            this.shrinkButton();
            this.updateFadeCycle();
            
            // Invisible duration only starts at level 6
            if (this.level >= 6) {
                this.invisibleDuration = Math.min(this.invisibleDuration + 80, 800);
            }
        }
        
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
        
        // Increment penalty counter
        this.penalties++;
        this.elements.penaltiesDisplay.textContent = this.penalties;
        
        // NEW: Reset successful taps and combo
        this.successfulTapsCount = 0;
        this.comboCount = 0;
        this.comboMultiplier = 1;
        this.hideComboDisplay();
        
        // Visual feedback - shake button
        this.elements.tapArea.classList.add('shake');
        setTimeout(() => this.elements.tapArea.classList.remove('shake'), 500);
        
        // Update penalty display styling
        const penaltyItem = this.elements.penaltiesDisplay.parentElement;
        penaltyItem.classList.add('highlight');
        
        // Add danger styling if at 2+ penalties
        if (this.penalties >= 2) {
            penaltyItem.classList.add('danger');
        }
        
        setTimeout(() => {
            penaltyItem.classList.remove('highlight');
        }, 300);
        
        // Play penalty sound
        this.playPenaltySound();
        
        // Game over if 3 penalties reached
        if (this.penalties >= 3) {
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
        this.stopTimer();  // Stop the timer display
        this.misses++;
        this.elements.missesDisplay.textContent = this.misses;
        
        // NEW: Reset successful taps and combo
        this.successfulTapsCount = 0;
        this.comboCount = 0;
        this.comboMultiplier = 1;
        this.hideComboDisplay();
        
        // Shake character area as feedback
        this.elements.characterArea.classList.add('shake');
        setTimeout(() => this.elements.characterArea.classList.remove('shake'), 500);
        
        // Play miss sound with dynamic intensity
        this.playMissSound();
        
        // Game over after 3 misses
        if (this.misses >= 3) {
            this.gameOver();
        } else {
            this.scheduleNextCall();
        }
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
        
        // NEW: Reset checkpoint tracking
        this.successfulTapsCount = 0;
        this.checkpointReady = false;
        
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
        this.elements.penaltiesDisplay.textContent = '0';  // NEW
        this.elements.levelDisplay.textContent = '1';
        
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

