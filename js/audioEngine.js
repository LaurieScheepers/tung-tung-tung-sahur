/* ============================================
   AUDIO ENGINE MODULE
   Web Audio API sound generation and playback
   Enhanced with more variety and dynamic effects
   ============================================ */

/**
 * AudioEngine class handles all game sound effects
 * Uses Web Audio API for procedural sound synthesis
 */
export class AudioEngine {
    constructor() {
        this.audioContext = null;
        this.masterVolume = 1.0;
        this.isMuted = false;
    }
    
    /**
     * Initialize audio context (must be called after user interaction)
     */
    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } else if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
    
    /**
     * Suspend audio context (stops all sounds)
     */
    suspend() {
        if (this.audioContext && this.audioContext.state === 'running') {
            this.audioContext.suspend();
        }
    }
    
    /**
     * Resume audio context
     */
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
    
    /**
     * Set master volume (0.0 to 1.0)
     */
    setVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }
    
    /**
     * Toggle mute
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }
    
    /**
     * Helper to create oscillator with gain
     */
    createOscillator(frequency, type, volume, startTime, duration) {
        if (!this.audioContext || this.isMuted) return;
        
        const adjustedVolume = volume * this.masterVolume;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        
        osc.frequency.value = frequency;
        osc.type = type;
        
        gain.gain.setValueAtTime(adjustedVolume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
        
        return { osc, gain };
    }
    
    /**
     * Play main drum sound - progressive intensity based on level
     * ENHANCED with more variety
     */
    playDrumSound(level) {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const baseVolume = Math.min(0.12 + (level * 0.04), 1.0) * this.masterVolume;
        
        // Bass thump - varies slightly for variety
        const bassVariation = Math.random() * 10 - 5;
        const bass = this.audioContext.createOscillator();
        const bassGain = this.audioContext.createGain();
        bass.connect(bassGain);
        bassGain.connect(this.audioContext.destination);
        bass.frequency.value = Math.max(100 - (level * 1.5) + bassVariation, 45);
        bass.type = 'sine';
        bassGain.gain.setValueAtTime(baseVolume, now);
        bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        bass.start(now);
        bass.stop(now + 0.25);
        
        // Mid-range punch
        const mid = this.audioContext.createOscillator();
        const midGain = this.audioContext.createGain();
        mid.connect(midGain);
        midGain.connect(this.audioContext.destination);
        mid.frequency.value = 180 + (level * 10) + (Math.random() * 20 - 10);
        mid.type = level > 10 ? 'sawtooth' : 'triangle';
        midGain.gain.setValueAtTime(baseVolume * 0.6, now);
        midGain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        mid.start(now);
        mid.stop(now + 0.18);
        
        // High-frequency noise for attack
        const noise = this.audioContext.createBufferSource();
        const noiseBuffer = this.audioContext.createBuffer(1, 4410, 44100);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < 4410; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        noise.buffer = noiseBuffer;
        
        const noiseFilter = this.audioContext.createBiquadFilter();
        noiseFilter.type = 'highpass';
        noiseFilter.frequency.value = 800 + (level * 30);
        
        const noiseGain = this.audioContext.createGain();
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.audioContext.destination);
        noiseGain.gain.setValueAtTime(baseVolume * 0.4, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        noise.start(now);
        noise.stop(now + 0.12);
        
        // Extra pressure at high levels
        if (level > 15) {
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
     * Play speed trap drum sound (lower pitch hint)
     * NEW: Distinctive sound for speed trap calls
     */
    playSpeedTrapDrum(level) {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const baseVolume = Math.min(0.12 + (level * 0.04), 1.0) * this.masterVolume;
        
        // Lower, slower bass for speed trap
        const bass = this.audioContext.createOscillator();
        const bassGain = this.audioContext.createGain();
        bass.connect(bassGain);
        bassGain.connect(this.audioContext.destination);
        bass.frequency.value = 70; // Lower than normal
        bass.type = 'sine';
        bassGain.gain.setValueAtTime(baseVolume, now);
        bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35); // Longer decay
        bass.start(now);
        bass.stop(now + 0.35);
        
        // Slightly muted mid
        const mid = this.audioContext.createOscillator();
        const midGain = this.audioContext.createGain();
        mid.connect(midGain);
        midGain.connect(this.audioContext.destination);
        mid.frequency.value = 150;
        mid.type = 'triangle';
        midGain.gain.setValueAtTime(baseVolume * 0.4, now);
        midGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        mid.start(now);
        mid.stop(now + 0.25);
    }
    
    /**
     * Play phantom drum sound (audio-only trick)
     * NEW: Drum sound without visual cue
     */
    playPhantomDrum(level) {
        // Use regular drum sound but caller doesn't show visual
        this.playDrumSound(level);
    }
    
    /**
     * Play success sound - dynamic based on level
     */
    playSuccessSound(level) {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const volume = Math.min(0.2 + (level * 0.015), 0.5) * this.masterVolume;
        
        const startFreq = 700 + (level * 20);
        const endFreq = 1000 + (level * 40);
        
        this.createOscillator(startFreq, 'sine', volume, now, 0.12);
        
        // Add harmonic at higher levels
        if (level > 8) {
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
     * Play miss sound - escalates with level
     */
    playMissSound(level) {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const volume = Math.min(0.25 + (level * 0.05), 1.0) * this.masterVolume;
        
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        osc.frequency.value = Math.max(220 - (level * 5), 100);
        osc.type = level > 10 ? 'square' : 'sawtooth';
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
        
        // Dissonant second tone at higher levels
        if (level > 8) {
            const osc2 = this.audioContext.createOscillator();
            const gain2 = this.audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(this.audioContext.destination);
            osc2.frequency.value = Math.max(220 - (level * 5), 100) * 1.3;
            osc2.type = 'square';
            gain2.gain.setValueAtTime(volume * 0.6, now);
            gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
            osc2.start(now + 0.05);
            osc2.stop(now + 0.55);
        }
    }
    
    /**
     * Play penalty sound for early clicks
     */
    playPenaltySound() {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const volume = 0.4 * this.masterVolume;
        
        // Quick buzzer
        this.createOscillator(150, 'square', volume, now, 0.15);
        
        // Second burst
        setTimeout(() => {
            if (this.audioContext) {
                const now2 = this.audioContext.currentTime;
                this.createOscillator(130, 'square', volume * 0.75, now2, 0.15);
            }
        }, 80);
    }
    
    /**
     * Play warning sound before tricks - escalates with level
     */
    playWarningSound(level) {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        
        let frequency, volume, duration;
        
        if (level < 16) {
            frequency = 180 + Math.random() * 20;
            volume = 0.08 * this.masterVolume;
            duration = 0.05;
        } else if (level < 26) {
            frequency = 300;
            volume = 0.15 * this.masterVolume;
            duration = 0.1;
        } else {
            frequency = 400;
            volume = 0.25 * this.masterVolume;
            duration = 0.15;
        }
        
        this.createOscillator(frequency, 'sine', volume, now, duration);
    }
    
    /**
     * Play combo celebration sound - varies by multiplier
     */
    playComboSound(multiplier) {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const volume = 0.3 * this.masterVolume;
        
        if (multiplier >= 10) {
            // Legendary - triumphant chord
            const frequencies = [523, 659, 784, 1047];
            frequencies.forEach((freq, i) => {
                this.createOscillator(freq, 'sine', volume, now + (i * 0.1), 0.3);
            });
        } else if (multiplier >= 5) {
            // High - ascending tones
            [600, 800, 1000].forEach((freq, i) => {
                this.createOscillator(freq, 'sine', volume * 0.8, now + (i * 0.08), 0.2);
            });
        } else {
            // Basic - simple ascent
            [700, 900].forEach((freq, i) => {
                this.createOscillator(freq, 'sine', volume * 0.6, now + (i * 0.1), 0.15);
            });
        }
    }
    
    /**
     * Play game over sound sequence
     */
    playGameOverSound() {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const volume = 0.5 * this.masterVolume;
        
        // Three descending tones
        for (let i = 0; i < 3; i++) {
            this.createOscillator(
                150 - (i * 30),
                'sawtooth',
                volume,
                now + (i * 0.15),
                0.3
            );
        }
    }
    
    /**
     * Play pause sound
     * NEW: Sound for pause action
     */
    playPauseSound() {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const volume = 0.2 * this.masterVolume;
        
        // Two quick beeps
        this.createOscillator(800, 'sine', volume, now, 0.08);
        this.createOscillator(600, 'sine', volume, now + 0.1, 0.08);
    }
    
    /**
     * Play resume sound
     * NEW: Sound for resume action
     */
    playResumeSound() {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const volume = 0.2 * this.masterVolume;
        
        // Two ascending beeps
        this.createOscillator(600, 'sine', volume, now, 0.08);
        this.createOscillator(800, 'sine', volume, now + 0.1, 0.08);
    }
    
    /**
     * Play panic mode escalating drum roll
     * NEW: Sound for panic sequences
     */
    playPanicDrums(count, totalCount) {
        if (!this.audioContext || this.isMuted) return;
        
        const now = this.audioContext.currentTime;
        const volumeIncrease = (count / totalCount) * 0.5;
        const baseVolume = (0.3 + volumeIncrease) * this.masterVolume;
        
        // Quick drum hit
        const bass = this.audioContext.createOscillator();
        const bassGain = this.audioContext.createGain();
        bass.connect(bassGain);
        bassGain.connect(this.audioContext.destination);
        bass.frequency.value = 100;
        bass.type = 'sine';
        bassGain.gain.setValueAtTime(baseVolume, now);
        bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        bass.start(now);
        bass.stop(now + 0.15);
    }
}

