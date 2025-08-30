// Tennis Match Puzzle - Visual Feedback Manager

import { GameConfig } from './constants.js';
import { errorHandler } from './errors.js';

/**
 * Visual feedback and particle effects manager
 */
export class FeedbackManager {
    constructor(container) {
        this.container = container;
        this.particleContainer = null;
        this.activeEffects = new Set();
        this.isEnabled = true;
        
        this.initializeParticleContainer();
        this.loadSettings();
    }

    /**
     * Initialize particle effects container
     */
    initializeParticleContainer() {
        this.particleContainer = document.createElement('div');
        this.particleContainer.className = 'particle-container';
        this.particleContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1000;
            overflow: hidden;
        `;
        
        this.container.appendChild(this.particleContainer);
    }

    /**
     * Create tennis ball particle effect
     */
    createTennisBallParticles(centerX, centerY, count = 8) {
        if (!this.isEnabled) return;

        const particles = [];
        
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.innerHTML = '🎾';
            particle.style.cssText = `
                position: absolute;
                font-size: 12px;
                pointer-events: none;
                z-index: 1001;
                left: ${centerX}px;
                top: ${centerY}px;
                transform: translate(-50%, -50%);
                opacity: 1;
                transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            `;
            
            this.particleContainer.appendChild(particle);
            particles.push(particle);
            
            // Animate particle
            const angle = (i / count) * Math.PI * 2;
            const distance = 50 + Math.random() * 30;
            const targetX = centerX + Math.cos(angle) * distance;
            const targetY = centerY + Math.sin(angle) * distance;
            
            requestAnimationFrame(() => {
                particle.style.transform = `translate(-50%, -50%) translate(${targetX - centerX}px, ${targetY - centerY}px) rotate(${angle * 180 / Math.PI}deg)`;
                particle.style.opacity = '0';
                particle.style.fontSize = '8px';
            });
        }
        
        // Clean up particles
        setTimeout(() => {
            particles.forEach(particle => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            });
        }, 800);
    }

    /**
     * Create sparkle effect for matches
     */
    createSparkleEffect(element, intensity = 1) {
        if (!this.isEnabled || !element) return;

        const rect = element.getBoundingClientRect();
        const containerRect = this.container.getBoundingClientRect();
        
        const centerX = rect.left - containerRect.left + rect.width / 2;
        const centerY = rect.top - containerRect.top + rect.height / 2;
        
        const sparkleCount = Math.floor(6 * intensity);
        const sparkles = [];
        
        for (let i = 0; i < sparkleCount; i++) {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle-particle';
            sparkle.innerHTML = '✨';
            sparkle.style.cssText = `
                position: absolute;
                font-size: ${8 + Math.random() * 6}px;
                pointer-events: none;
                z-index: 1002;
                left: ${centerX + (Math.random() - 0.5) * 40}px;
                top: ${centerY + (Math.random() - 0.5) * 40}px;
                transform: translate(-50%, -50%) scale(0);
                opacity: 1;
                animation: sparkleAnimation 0.6s ease-out;
            `;
            
            this.particleContainer.appendChild(sparkle);
            sparkles.push(sparkle);
        }
        
        // Add sparkle animation keyframes if not already added
        this.ensureSparkleAnimation();
        
        // Clean up sparkles
        setTimeout(() => {
            sparkles.forEach(sparkle => {
                if (sparkle.parentNode) {
                    sparkle.parentNode.removeChild(sparkle);
                }
            });
        }, 600);
    }

    /**
     * Create combo burst effect
     */
    createComboBurst(element, comboCount) {
        if (!this.isEnabled || !element || comboCount < 2) return;

        const rect = element.getBoundingClientRect();
        const containerRect = this.container.getBoundingClientRect();
        
        const centerX = rect.left - containerRect.left + rect.width / 2;
        const centerY = rect.top - containerRect.top + rect.height / 2;
        
        // Create combo text
        const comboText = document.createElement('div');
        comboText.className = 'combo-burst-text';
        comboText.textContent = `COMBO x${comboCount}!`;
        comboText.style.cssText = `
            position: absolute;
            left: ${centerX}px;
            top: ${centerY - 30}px;
            transform: translate(-50%, -50%);
            font-weight: bold;
            font-size: 14px;
            color: #FFD700;
            text-shadow: 
                0 0 10px rgba(255, 215, 0, 0.8),
                0 0 20px rgba(255, 215, 0, 0.6),
                0 0 30px rgba(255, 215, 0, 0.4);
            pointer-events: none;
            z-index: 1003;
            animation: comboBurstAnimation 1.2s ease-out;
        `;
        
        this.particleContainer.appendChild(comboText);
        
        // Create energy rings
        for (let i = 0; i < 3; i++) {
            const ring = document.createElement('div');
            ring.className = 'energy-ring';
            ring.style.cssText = `
                position: absolute;
                left: ${centerX}px;
                top: ${centerY}px;
                width: 20px;
                height: 20px;
                border: 2px solid #FFD700;
                border-radius: 50%;
                transform: translate(-50%, -50%);
                pointer-events: none;
                z-index: 1001;
                animation: energyRingAnimation 0.8s ease-out;
                animation-delay: ${i * 0.1}s;
            `;
            
            this.particleContainer.appendChild(ring);
            
            setTimeout(() => {
                if (ring.parentNode) {
                    ring.parentNode.removeChild(ring);
                }
            }, 800 + i * 100);
        }
        
        // Create trophy particles for high combos
        if (comboCount >= 4) {
            this.createTrophyParticles(centerX, centerY, Math.min(comboCount, 8));
        }
        
        this.ensureComboAnimations();
        
        // Clean up combo text
        setTimeout(() => {
            if (comboText.parentNode) {
                comboText.parentNode.removeChild(comboText);
            }
        }, 1200);
    }

    /**
     * Create trophy particles for special achievements
     */
    createTrophyParticles(centerX, centerY, count = 4) {
        const particles = [];
        
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.innerHTML = '🏆';
            particle.style.cssText = `
                position: absolute;
                font-size: 16px;
                pointer-events: none;
                z-index: 1002;
                left: ${centerX}px;
                top: ${centerY}px;
                transform: translate(-50%, -50%);
                opacity: 1;
                animation: trophyParticleAnimation 1.5s ease-out;
                animation-delay: ${i * 0.1}s;
            `;
            
            this.particleContainer.appendChild(particle);
            particles.push(particle);
        }
        
        this.ensureTrophyAnimation();
        
        // Clean up particles
        setTimeout(() => {
            particles.forEach(particle => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            });
        }, 1500);
    }

    /**
     * Create screen shake effect
     */
    createScreenShake(intensity = 1, duration = 300) {
        if (!this.isEnabled) return;

        const gameGrid = this.container.querySelector('.game-grid');
        if (!gameGrid) return;

        const shakeDistance = Math.min(intensity * 3, 10);
        
        gameGrid.style.animation = `screenShake ${duration}ms ease-in-out`;
        gameGrid.style.setProperty('--shake-distance', `${shakeDistance}px`);
        
        this.ensureShakeAnimation();
        
        setTimeout(() => {
            gameGrid.style.animation = '';
        }, duration);
    }

    /**
     * Create ripple effect
     */
    createRippleEffect(element, color = '#FFD700') {
        if (!this.isEnabled || !element) return;

        const rect = element.getBoundingClientRect();
        const containerRect = this.container.getBoundingClientRect();
        
        const centerX = rect.left - containerRect.left + rect.width / 2;
        const centerY = rect.top - containerRect.top + rect.height / 2;
        
        const ripple = document.createElement('div');
        ripple.className = 'ripple-effect';
        ripple.style.cssText = `
            position: absolute;
            left: ${centerX}px;
            top: ${centerY}px;
            width: 10px;
            height: 10px;
            border: 2px solid ${color};
            border-radius: 50%;
            transform: translate(-50%, -50%);
            pointer-events: none;
            z-index: 999;
            animation: rippleAnimation 0.6s ease-out;
        `;
        
        this.particleContainer.appendChild(ripple);
        
        this.ensureRippleAnimation();
        
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }

    /**
     * Create floating score text
     */
    createFloatingScore(element, score, color = '#FFD700') {
        if (!this.isEnabled || !element) return;

        const rect = element.getBoundingClientRect();
        const containerRect = this.container.getBoundingClientRect();
        
        const centerX = rect.left - containerRect.left + rect.width / 2;
        const centerY = rect.top - containerRect.top + rect.height / 2;
        
        const scoreText = document.createElement('div');
        scoreText.className = 'floating-score';
        scoreText.textContent = `+${score}`;
        scoreText.style.cssText = `
            position: absolute;
            left: ${centerX}px;
            top: ${centerY}px;
            transform: translate(-50%, -50%);
            font-weight: bold;
            font-size: 18px;
            color: ${color};
            text-shadow: 0 0 8px rgba(0, 0, 0, 0.8);
            pointer-events: none;
            z-index: 1004;
            animation: floatingScoreAnimation 1s ease-out;
        `;
        
        this.particleContainer.appendChild(scoreText);
        
        this.ensureFloatingScoreAnimation();
        
        setTimeout(() => {
            if (scoreText.parentNode) {
                scoreText.parentNode.removeChild(scoreText);
            }
        }, 1000);
    }

    /**
     * Ensure sparkle animation keyframes exist
     */
    ensureSparkleAnimation() {
        if (!document.querySelector('#sparkle-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'sparkle-animation-styles';
            style.textContent = `
                @keyframes sparkleAnimation {
                    0% {
                        transform: translate(-50%, -50%) scale(0) rotate(0deg);
                        opacity: 1;
                    }
                    50% {
                        transform: translate(-50%, -50%) scale(1.2) rotate(180deg);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(-50%, -50%) scale(0) rotate(360deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Ensure combo animation keyframes exist
     */
    ensureComboAnimations() {
        if (!document.querySelector('#combo-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'combo-animation-styles';
            style.textContent = `
                @keyframes comboBurstAnimation {
                    0% {
                        transform: translate(-50%, -50%) scale(0);
                        opacity: 0;
                    }
                    20% {
                        transform: translate(-50%, -50%) scale(1.3);
                        opacity: 1;
                    }
                    80% {
                        transform: translate(-50%, -50%) scale(1) translateY(-20px);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(-50%, -50%) scale(0.8) translateY(-40px);
                        opacity: 0;
                    }
                }
                
                @keyframes energyRingAnimation {
                    0% {
                        transform: translate(-50%, -50%) scale(0);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(-50%, -50%) scale(4);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Ensure trophy animation keyframes exist
     */
    ensureTrophyAnimation() {
        if (!document.querySelector('#trophy-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'trophy-animation-styles';
            style.textContent = `
                @keyframes trophyParticleAnimation {
                    0% {
                        transform: translate(-50%, -50%) scale(0) rotate(0deg);
                        opacity: 1;
                    }
                    30% {
                        transform: translate(-50%, -50%) scale(1.2) rotate(120deg) translateY(-30px);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(-50%, -50%) scale(0.5) rotate(360deg) translateY(-60px);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Ensure screen shake animation keyframes exist
     */
    ensureShakeAnimation() {
        if (!document.querySelector('#shake-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'shake-animation-styles';
            style.textContent = `
                @keyframes screenShake {
                    0%, 100% { transform: translateX(0); }
                    10% { transform: translateX(var(--shake-distance, 5px)); }
                    20% { transform: translateX(calc(-1 * var(--shake-distance, 5px))); }
                    30% { transform: translateX(var(--shake-distance, 5px)); }
                    40% { transform: translateX(calc(-1 * var(--shake-distance, 5px))); }
                    50% { transform: translateX(var(--shake-distance, 5px)); }
                    60% { transform: translateX(calc(-1 * var(--shake-distance, 5px))); }
                    70% { transform: translateX(var(--shake-distance, 5px)); }
                    80% { transform: translateX(calc(-1 * var(--shake-distance, 5px))); }
                    90% { transform: translateX(var(--shake-distance, 5px)); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Ensure ripple animation keyframes exist
     */
    ensureRippleAnimation() {
        if (!document.querySelector('#ripple-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'ripple-animation-styles';
            style.textContent = `
                @keyframes rippleAnimation {
                    0% {
                        transform: translate(-50%, -50%) scale(0);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(-50%, -50%) scale(6);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Ensure floating score animation keyframes exist
     */
    ensureFloatingScoreAnimation() {
        if (!document.querySelector('#floating-score-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'floating-score-animation-styles';
            style.textContent = `
                @keyframes floatingScoreAnimation {
                    0% {
                        transform: translate(-50%, -50%) scale(0);
                        opacity: 0;
                    }
                    20% {
                        transform: translate(-50%, -50%) scale(1.2);
                        opacity: 1;
                    }
                    80% {
                        transform: translate(-50%, -50%) scale(1) translateY(-40px);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(-50%, -50%) scale(0.8) translateY(-60px);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Toggle visual effects on/off
     */
    toggleEffects() {
        this.isEnabled = !this.isEnabled;
        this.saveSettings();
        return this.isEnabled;
    }

    /**
     * Load feedback settings from localStorage
     */
    loadSettings() {
        try {
            const settings = localStorage.getItem('tennis-puzzle-feedback-settings');
            if (settings) {
                const parsed = JSON.parse(settings);
                this.isEnabled = parsed.effectsEnabled !== false;
            }
        } catch (error) {
            console.warn('Could not load feedback settings:', error);
        }
    }

    /**
     * Save feedback settings to localStorage
     */
    saveSettings() {
        try {
            const settings = {
                effectsEnabled: this.isEnabled
            };
            localStorage.setItem('tennis-puzzle-feedback-settings', JSON.stringify(settings));
        } catch (error) {
            console.warn('Could not save feedback settings:', error);
        }
    }

    /**
     * Clear all active effects
     */
    clearEffects() {
        if (this.particleContainer) {
            this.particleContainer.innerHTML = '';
        }
        this.activeEffects.clear();
    }

    /**
     * Get current feedback status
     */
    getStatus() {
        return {
            isEnabled: this.isEnabled,
            activeEffectsCount: this.activeEffects.size
        };
    }

    /**
     * Cleanup feedback resources
     */
    cleanup() {
        this.clearEffects();
        
        if (this.particleContainer && this.particleContainer.parentNode) {
            this.particleContainer.parentNode.removeChild(this.particleContainer);
        }
        
        this.particleContainer = null;
        this.activeEffects.clear();
    }
}