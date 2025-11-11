/* ============================================
   GAME CONFIGURATION
   All constants and game balance settings
   ============================================ */

// Character image URL - change this to use your own image
export const IMAGE_URL = './tung_tung_tung_sahur.jpeg';

// SVG fallback images for the Tung Sahur character
export const SVG_NORMAL = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect x="70" y="20" width="60" height="120" fill="%23d4a574" rx="5"/><circle cx="85" cy="60" r="12" fill="%23000"/><circle cx="115" cy="60" r="12" fill="%23000"/><circle cx="87" cy="62" r="5" fill="%23fff"/><circle cx="117" cy="62" r="5" fill="%23fff"/><ellipse cx="100" cy="90" rx="8" ry="12" fill="%23000"/><path d="M 80 110 Q 100 120 120 110" stroke="%23000" stroke-width="3" fill="none"/><rect x="60" y="140" width="15" height="60" fill="%23d4a574" rx="3"/><rect x="125" y="140" width="15" height="60" fill="%23d4a574" rx="3"/><rect x="75" y="200" width="15" height="80" fill="%23d4a574" rx="3"/><rect x="110" y="200" width="15" height="80" fill="%23d4a574" rx="3"/><ellipse cx="82.5" cy="285" rx="12" ry="8" fill="%23a67c52"/><ellipse cx="117.5" cy="285" rx="12" ry="8" fill="%23a67c52"/><rect x="130" y="160" width="10" height="80" fill="%238b4513" transform="rotate(-30 135 200)"/></svg>';

export const SVG_ANGRY = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect x="70" y="20" width="60" height="120" fill="%23d4a574" rx="5"/><circle cx="85" cy="60" r="12" fill="%23000"/><circle cx="115" cy="60" r="12" fill="%23000"/><circle cx="87" cy="62" r="3" fill="%23f00"/><circle cx="117" cy="62" r="3" fill="%23f00"/><path d="M 80 110 Q 100 100 120 110" stroke="%23000" stroke-width="3" fill="none"/><rect x="60" y="140" width="15" height="60" fill="%23d4a574" rx="3"/><rect x="125" y="140" width="15" height="60" fill="%23d4a574" rx="3"/><rect x="75" y="200" width="15" height="80" fill="%23d4a574" rx="3"/><rect x="110" y="200" width="15" height="80" fill="%23d4a574" rx="3"/><rect x="150" y="80" width="15" height="120" fill="%238b4513" transform="rotate(45 157 140)"/></svg>';

// Difficulty tier definitions
export const DIFFICULTY_TIERS = [
    { name: 'Gentle Wake-Up', min: 1, max: 5, class: 'difficulty-tier-gentle' },
    { name: 'Morning Stretch', min: 6, max: 10, class: 'difficulty-tier-morning' },
    { name: 'Getting Serious', min: 11, max: 15, class: 'difficulty-tier-serious' },
    { name: 'Drum Master', min: 16, max: 20, class: 'difficulty-tier-master' },
    { name: 'Speed Demon', min: 21, max: 30, class: 'difficulty-tier-speed' },
    { name: "Tung Sahur's Challenge", min: 31, max: 40, class: 'difficulty-tier-challenge' },
    { name: 'Legendary Drummer', min: 41, max: Infinity, class: 'difficulty-tier-legendary' }
];

// Game balance constants
export const GAME_CONFIG = {
    // Lives and penalties
    MAX_MISSES: 3,
    MAX_PENALTIES: 3,
    
    // Initial difficulty settings
    INITIAL_RESPONSE_TIME: 3000,        // 3 seconds for level 1
    INITIAL_CALL_DELAY_MIN: 2500,
    INITIAL_CALL_DELAY_MAX: 4500,
    
    // Difficulty scaling (endless mode - keeps getting harder)
    DIFFICULTY_INCREASE_PER_LEVEL: 25,   // Decrease response time by 25ms per level
    MIN_RESPONSE_TIME: 400,               // Never go below 400ms (superhuman territory)
    MIN_CALL_DELAY: 800,                  // Minimum delay between calls
    
    // Button sizing
    INITIAL_BUTTON_SIZE: 200,
    MIN_BUTTON_SIZE: 80,
    BUTTON_SIZE_DECREASE_PER_LEVEL: 2,
    
    // Audio volume levels
    AUDIO_VOLUME_SOFT: 0.12,
    AUDIO_VOLUME_MEDIUM: 0.4,
    AUDIO_VOLUME_LOUD: 0.8,
    AUDIO_VOLUME_MAX: 1.0,
    
    // Combo system
    COMBO_FAST_THRESHOLD: 400,           // Under 400ms counts as "fast"
    COMBO_THRESHOLDS: [3, 5, 7, 10],     // Combo levels
    COMBO_MULTIPLIERS: [2, 3, 5, 10],    // Score multipliers
    
    // Adaptive difficulty
    REACTION_HISTORY_SIZE: 15,
    FAST_REACTION_THRESHOLD: 300,
    SLOW_REACTION_THRESHOLD: 800,
    DIFFICULTY_MULTIPLIER_MIN: 0.5,
    DIFFICULTY_MULTIPLIER_MAX: 3.0,
    
    // Checkpoint system
    CHECKPOINT_INTERVAL: 20,              // Save every 20 successful taps
    
    // Trick activation levels
    TRICK_LEVELS: {
        DELAYED: 10,
        WRONG_COLOR: 15,
        SILENT: 15,
        DOUBLE: 20,
        MOVING: 20,
        FLICKERING: 25,
        REVERSE_PSYCHOLOGY: 18,
        PHANTOM_DRUM: 19,
        GHOST_INPUT: 20,
        MORPHING_BUTTON: 21,
        SPEED_TRAP: 22,
        MIRROR_MODE: 23,
        PANIC_MODE: 24,
        TIME_DILATION: 25,
        DECOY_BARRAGE: 26,
        DOUBLE_TAP: 27
    },
    
    // Trick combination levels
    COMBO_TRICKS_LEVEL: 30,               // Two tricks can combine
    TRIPLE_TRICKS_LEVEL: 41               // Three tricks can combine
};

// Cheat codes
export const CHEAT_CODES = {
    'tralalala': { type: 'lives', value: 3, description: 'Add 3 extra lives' }
};

// LocalStorage keys
export const STORAGE_KEYS = {
    HIGH_SCORE: 'tungSahurHighScore',
    CHECKPOINT: 'tungSahurCheckpoint',
    LEADERBOARD: 'tungSahurLeaderboard',
    SETTINGS: 'tungSahurSettings',
    ANALYTICS: 'tungSahurAnalytics'
};

