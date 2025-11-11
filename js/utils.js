/* ============================================
   UTILITY FUNCTIONS MODULE
   Leaderboard, Analytics, LocalStorage helpers
   ============================================ */

import { STORAGE_KEYS } from './config.js';

/**
 * LocalStorage helper functions
 */
export const Storage = {
    /**
     * Save data to localStorage
     */
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Storage save failed:', error);
            return false;
        }
    },
    
    /**
     * Load data from localStorage
     */
    load(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error('Storage load failed:', error);
            return defaultValue;
        }
    },
    
    /**
     * Remove data from localStorage
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Storage remove failed:', error);
            return false;
        }
    }
};

/**
 * Leaderboard manager for single-player runs
 */
export class Leaderboard {
    constructor(maxEntries = 50) {
        this.maxEntries = maxEntries;
        this.entries = this.load();
    }
    
    /**
     * Load leaderboard from storage
     */
    load() {
        return Storage.load(STORAGE_KEYS.LEADERBOARD, []);
    }
    
    /**
     * Save leaderboard to storage
     */
    save() {
        return Storage.save(STORAGE_KEYS.LEADERBOARD, this.entries);
    }
    
    /**
     * Add a new run to the leaderboard
     */
    addRun(runData) {
        const entry = {
            ...runData,
            timestamp: Date.now(),
            id: `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        };
        
        this.entries.unshift(entry);
        
        // Keep only max entries
        if (this.entries.length > this.maxEntries) {
            this.entries = this.entries.slice(0, this.maxEntries);
        }
        
        this.save();
        return entry;
    }
    
    /**
     * Get sorted leaderboard by specific metric
     */
    getSorted(sortBy = 'score', order = 'desc') {
        const sorted = [...this.entries].sort((a, b) => {
            if (order === 'desc') {
                return b[sortBy] - a[sortBy];
            } else {
                return a[sortBy] - b[sortBy];
            }
        });
        
        return sorted;
    }
    
    /**
     * Get top N runs
     */
    getTop(n = 10, sortBy = 'score') {
        return this.getSorted(sortBy).slice(0, n);
    }
    
    /**
     * Get personal best for a metric
     */
    getPersonalBest(metric = 'score') {
        if (this.entries.length === 0) return null;
        
        return this.entries.reduce((best, entry) => {
            if (!best || entry[metric] > best[metric]) {
                return entry;
            }
            return best;
        }, null);
    }
    
    /**
     * Get statistics for all runs
     */
    getStats() {
        if (this.entries.length === 0) {
            return {
                totalRuns: 0,
                averageScore: 0,
                highestScore: 0,
                highestLevel: 0,
                totalPlayTime: 0,
                fastestReaction: Infinity
            };
        }
        
        const stats = {
            totalRuns: this.entries.length,
            averageScore: 0,
            highestScore: 0,
            highestLevel: 0,
            totalPlayTime: 0,
            fastestReaction: Infinity
        };
        
        this.entries.forEach(entry => {
            stats.averageScore += entry.score || 0;
            stats.highestScore = Math.max(stats.highestScore, entry.score || 0);
            stats.highestLevel = Math.max(stats.highestLevel, entry.level || 0);
            stats.totalPlayTime += entry.playTime || 0;
            if (entry.fastestReaction && entry.fastestReaction < stats.fastestReaction) {
                stats.fastestReaction = entry.fastestReaction;
            }
        });
        
        stats.averageScore = Math.round(stats.averageScore / this.entries.length);
        
        return stats;
    }
    
    /**
     * Clear all entries
     */
    clear() {
        this.entries = [];
        this.save();
    }
}

/**
 * Analytics tracker for game events
 */
export class Analytics {
    constructor() {
        this.sessionData = this.initSession();
        this.historicalData = this.load();
    }
    
    /**
     * Initialize new session
     */
    initSession() {
        return {
            sessionStart: Date.now(),
            gamesPlayed: 0,
            totalTaps: 0,
            successfulTaps: 0,
            missedTaps: 0,
            penalties: 0,
            tricksEncountered: {},
            tricksSucceeded: {},
            tricksFailed: {},
            averageReactionTime: 0,
            reactionTimes: [],
            levelsReached: [],
            combos: {
                total: 0,
                byMultiplier: {}
            }
        };
    }
    
    /**
     * Load historical analytics
     */
    load() {
        return Storage.load(STORAGE_KEYS.ANALYTICS, {
            totalSessions: 0,
            totalGames: 0,
            totalTaps: 0,
            favoriteTimeOfDay: null,
            lastPlayed: null
        });
    }
    
    /**
     * Save analytics
     */
    save() {
        Storage.save(STORAGE_KEYS.ANALYTICS, this.historicalData);
    }
    
    /**
     * Track game start
     */
    trackGameStart() {
        this.sessionData.gamesPlayed++;
        this.historicalData.totalGames++;
    }
    
    /**
     * Track tap event
     */
    trackTap(success, reactionTime = null) {
        this.sessionData.totalTaps++;
        this.historicalData.totalTaps++;
        
        if (success) {
            this.sessionData.successfulTaps++;
            if (reactionTime !== null) {
                this.sessionData.reactionTimes.push(reactionTime);
            }
        } else {
            this.sessionData.missedTaps++;
        }
    }
    
    /**
     * Track penalty
     */
    trackPenalty() {
        this.sessionData.penalties++;
    }
    
    /**
     * Track trick encounter
     */
    trackTrick(trickType, success) {
        // Initialize if needed
        if (!this.sessionData.tricksEncountered[trickType]) {
            this.sessionData.tricksEncountered[trickType] = 0;
            this.sessionData.tricksSucceeded[trickType] = 0;
            this.sessionData.tricksFailed[trickType] = 0;
        }
        
        this.sessionData.tricksEncountered[trickType]++;
        
        if (success) {
            this.sessionData.tricksSucceeded[trickType]++;
        } else {
            this.sessionData.tricksFailed[trickType]++;
        }
    }
    
    /**
     * Track combo
     */
    trackCombo(multiplier) {
        this.sessionData.combos.total++;
        if (!this.sessionData.combos.byMultiplier[multiplier]) {
            this.sessionData.combos.byMultiplier[multiplier] = 0;
        }
        this.sessionData.combos.byMultiplier[multiplier]++;
    }
    
    /**
     * Track level reached
     */
    trackLevel(level) {
        this.sessionData.levelsReached.push(level);
    }
    
    /**
     * End session and save
     */
    endSession() {
        this.historicalData.totalSessions++;
        this.historicalData.lastPlayed = Date.now();
        this.save();
    }
    
    /**
     * Get session stats summary
     */
    getSessionSummary() {
        const avgReaction = this.sessionData.reactionTimes.length > 0
            ? this.sessionData.reactionTimes.reduce((a, b) => a + b, 0) / this.sessionData.reactionTimes.length
            : 0;
        
        const successRate = this.sessionData.totalTaps > 0
            ? (this.sessionData.successfulTaps / this.sessionData.totalTaps) * 100
            : 0;
        
        return {
            gamesPlayed: this.sessionData.gamesPlayed,
            totalTaps: this.sessionData.totalTaps,
            successRate: successRate.toFixed(1),
            averageReactionTime: Math.round(avgReaction),
            tricksEncountered: Object.keys(this.sessionData.tricksEncountered).length,
            combosAchieved: this.sessionData.combos.total
        };
    }
}

/**
 * Format time duration to readable string
 */
export function formatDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
        return `${minutes}m ${seconds % 60}s`;
    } else {
        return `${seconds}s`;
    }
}

/**
 * Format timestamp to readable date
 */
export function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return `Today ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (error) {
                document.body.removeChild(textArea);
                return false;
            }
        }
    } catch (error) {
        console.error('Copy to clipboard failed:', error);
        return false;
    }
}

/**
 * Generate shareable score text
 */
export function generateShareText(score, level, fastestReaction) {
    return `🥁 Tung Tung Tung Sahur! 🥁\n\n` +
           `Score: ${score.toLocaleString()}\n` +
           `Level: ${level}\n` +
           `⚡ Fastest: ${fastestReaction}ms\n\n` +
           `Can you beat my score?`;
}

