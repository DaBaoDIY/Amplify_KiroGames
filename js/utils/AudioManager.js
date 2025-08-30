// Tennis Match Puzzle - Audio Manager

import { GameConfig } from './constants.js';
import { errorHandler, GameErrors } from './errors.js';

/**
 * Audio management system for game sounds and music
 */
export class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = new Map();
        this.musicTrack = null;
        this.isEnabled = true;
        this.musicEnabled = true;
        this.volume = 0.7;
        this.musicVolume = 0.3;
        this.isInitialized = false;
        
        // Audio file paths (using data URLs for embedded sounds)
        this.soundPaths = {
            swap: this.generateToneDataURL(440, 0.1, 'sine'),
            match: this.generateToneDataURL(660, 0.2, 'triangle'),
            drop: this.generateToneDataURL(330, 0.15, 'sawtooth'),
            combo: this.generateToneDataURL(880, 0.3, 'square'),
            invalid: this.generateToneDataURL(220, 0.2, 'triangle'),
            gameOver: this.generateToneDataURL(165, 0.5, 'sine'),
            levelUp: this.generateToneDataURL(1320, 0.4, 'triangle'),
            select: this.generateToneDataURL(550, 0.05, 'sine')
        };
        
        this.loadSettings();
    }

    /**
     * Initialize audio system (must be called after user interaction)
     */
    async initialize() {
        if (this.isInitialized) {
            return;
        }

        try {
            // Create audio context
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.audioContext = new AudioContext();
                
                // Resume context if suspended (required by some browsers)
                if (this.audioContext.state === 'suspended') {
                    await this.audioContext.resume();
                }
                
                // Load all sound effects
                await this.loadSounds();
                
                this.isInitialized = true;
                console.log('Audio system initialized successfully');
            } else {
                console.warn('Web Audio API not supported');
                this.isEnabled = false;
            }
        } catch (error) {
            errorHandler.handle(error, { audioManager: this });
            this.isEnabled = false;
        }
    }

    /**
     * Generate tone data URL for embedded sounds
     */
    generateToneDataURL(frequency, duration, waveType = 'sine') {
        const sampleRate = 44100;
        const samples = Math.floor(sampleRate * duration);
        const buffer = new ArrayBuffer(44 + samples * 2);
        const view = new DataView(buffer);
        
        // WAV header
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };
        
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + samples * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, samples * 2, true);
        
        // Generate tone samples
        for (let i = 0; i < samples; i++) {
            const t = i / sampleRate;
            let sample = 0;
            
            switch (waveType) {
                case 'sine':
                    sample = Math.sin(2 * Math.PI * frequency * t);
                    break;
                case 'triangle':
                    sample = 2 * Math.abs(2 * (t * frequency - Math.floor(t * frequency + 0.5))) - 1;
                    break;
                case 'sawtooth':
                    sample = 2 * (t * frequency - Math.floor(t * frequency + 0.5));
                    break;
                case 'square':
                    sample = Math.sin(2 * Math.PI * frequency * t) > 0 ? 1 : -1;
                    break;
            }
            
            // Apply envelope (fade in/out)
            const envelope = Math.min(t * 10, (duration - t) * 10, 1);
            sample *= envelope * 0.3; // Reduce volume
            
            const intSample = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
            view.setInt16(44 + i * 2, intSample, true);
        }
        
        const blob = new Blob([buffer], { type: 'audio/wav' });
        return URL.createObjectURL(blob);
    }

    /**
     * Load all sound effects
     */
    async loadSounds() {
        const loadPromises = [];
        
        for (const [soundName, soundPath] of Object.entries(this.soundPaths)) {
            loadPromises.push(this.loadSound(soundName, soundPath));
        }
        
        await Promise.all(loadPromises);
        console.log('All sounds loaded successfully');
    }

    /**
     * Load a single sound effect
     */
    async loadSound(name, path) {
        try {
            const response = await fetch(path);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
            
            this.sounds.set(name, audioBuffer);
        } catch (error) {
            console.warn(`Failed to load sound: ${name}`, error);
        }
    }

    /**
     * Play a sound effect
     */
    playSound(soundName, options = {}) {
        if (!this.isEnabled || !this.isInitialized || !this.audioContext) {
            return;
        }

        const audioBuffer = this.sounds.get(soundName);
        if (!audioBuffer) {
            console.warn(`Sound not found: ${soundName}`);
            return;
        }

        try {
            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();
            
            source.buffer = audioBuffer;
            
            // Set volume
            const volume = (options.volume || 1) * this.volume;
            gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
            
            // Set playback rate (for pitch variation)
            if (options.pitch) {
                source.playbackRate.setValueAtTime(options.pitch, this.audioContext.currentTime);
            }
            
            // Connect nodes
            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Play sound
            source.start(0);
            
            // Clean up after playback
            source.onended = () => {
                source.disconnect();
                gainNode.disconnect();
            };
            
        } catch (error) {
            errorHandler.handle(error, { audioManager: this, soundName });
        }
    }

    /**
     * Play tile swap sound
     */
    playSwapSound() {
        this.playSound('swap', { volume: 0.8 });
    }

    /**
     * Play match sound with variation based on match length
     */
    playMatchSound(matchLength = 3, comboCount = 1) {
        const baseVolume = 0.9;
        const pitchVariation = 1 + (matchLength - 3) * 0.1;
        const volumeBoost = Math.min(1 + (comboCount - 1) * 0.2, 2);
        
        if (comboCount > 1) {
            this.playSound('combo', { 
                volume: baseVolume * volumeBoost, 
                pitch: pitchVariation 
            });
        } else {
            this.playSound('match', { 
                volume: baseVolume, 
                pitch: pitchVariation 
            });
        }
    }

    /**
     * Play tile drop sound
     */
    playDropSound(dropCount = 1) {
        // Vary pitch based on number of dropping tiles
        const pitch = 1 + (dropCount - 1) * 0.05;
        this.playSound('drop', { volume: 0.6, pitch });
    }

    /**
     * Play invalid move sound
     */
    playInvalidSound() {
        this.playSound('invalid', { volume: 0.7 });
    }

    /**
     * Play game over sound
     */
    playGameOverSound() {
        this.playSound('gameOver', { volume: 1.0 });
    }

    /**
     * Play level up sound
     */
    playLevelUpSound() {
        this.playSound('levelUp', { volume: 1.0 });
    }

    /**
     * Play tile selection sound
     */
    playSelectSound() {
        this.playSound('select', { volume: 0.5 });
    }

    /**
     * Start background music (simple ambient tone)
     */
    startBackgroundMusic() {
        if (!this.musicEnabled || !this.isInitialized || !this.audioContext) {
            return;
        }

        try {
            // Create a simple ambient background tone
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filterNode = this.audioContext.createBiquadFilter();
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(110, this.audioContext.currentTime); // Low A note
            
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(200, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(this.musicVolume * 0.1, this.audioContext.currentTime);
            
            oscillator.connect(filterNode);
            filterNode.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.start();
            
            this.musicTrack = { oscillator, gainNode, filterNode };
            
        } catch (error) {
            errorHandler.handle(error, { audioManager: this });
        }
    }

    /**
     * Stop background music
     */
    stopBackgroundMusic() {
        if (this.musicTrack) {
            try {
                this.musicTrack.oscillator.stop();
                this.musicTrack.oscillator.disconnect();
                this.musicTrack.gainNode.disconnect();
                this.musicTrack.filterNode.disconnect();
                this.musicTrack = null;
            } catch (error) {
                console.warn('Error stopping background music:', error);
            }
        }
    }

    /**
     * Toggle sound effects on/off
     */
    toggleSound() {
        this.isEnabled = !this.isEnabled;
        this.saveSettings();
        return this.isEnabled;
    }

    /**
     * Toggle background music on/off
     */
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        
        if (this.musicEnabled) {
            this.startBackgroundMusic();
        } else {
            this.stopBackgroundMusic();
        }
        
        this.saveSettings();
        return this.musicEnabled;
    }

    /**
     * Set master volume (0-1)
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        this.saveSettings();
    }

    /**
     * Set music volume (0-1)
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        
        if (this.musicTrack && this.musicTrack.gainNode) {
            this.musicTrack.gainNode.gain.setValueAtTime(
                this.musicVolume * 0.1, 
                this.audioContext.currentTime
            );
        }
        
        this.saveSettings();
    }

    /**
     * Load audio settings from localStorage
     */
    loadSettings() {
        try {
            const settings = localStorage.getItem('tennis-puzzle-audio-settings');
            if (settings) {
                const parsed = JSON.parse(settings);
                this.isEnabled = parsed.soundEnabled !== false;
                this.musicEnabled = parsed.musicEnabled !== false;
                this.volume = parsed.volume || 0.7;
                this.musicVolume = parsed.musicVolume || 0.3;
            }
        } catch (error) {
            console.warn('Could not load audio settings:', error);
        }
    }

    /**
     * Save audio settings to localStorage
     */
    saveSettings() {
        try {
            const settings = {
                soundEnabled: this.isEnabled,
                musicEnabled: this.musicEnabled,
                volume: this.volume,
                musicVolume: this.musicVolume
            };
            localStorage.setItem('tennis-puzzle-audio-settings', JSON.stringify(settings));
        } catch (error) {
            console.warn('Could not save audio settings:', error);
        }
    }

    /**
     * Get current audio status
     */
    getStatus() {
        return {
            isEnabled: this.isEnabled,
            musicEnabled: this.musicEnabled,
            volume: this.volume,
            musicVolume: this.musicVolume,
            isInitialized: this.isInitialized
        };
    }

    /**
     * Cleanup audio resources
     */
    cleanup() {
        this.stopBackgroundMusic();
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        // Clean up data URLs
        for (const url of Object.values(this.soundPaths)) {
            if (url.startsWith('blob:')) {
                URL.revokeObjectURL(url);
            }
        }
        
        this.sounds.clear();
        this.isInitialized = false;
    }
}