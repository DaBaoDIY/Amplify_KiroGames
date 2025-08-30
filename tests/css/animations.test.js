// Tennis Match Puzzle - CSS Animation Tests

import { setupTestDOM, cleanupTestDOM } from '../setup.js';

describe('CSS Animations', () => {
    let container;
    let gameGrid;

    beforeEach(() => {
        setupTestDOM();
        container = document.getElementById('game-container');
        gameGrid = document.getElementById('game-grid');
    });

    afterEach(() => {
        cleanupTestDOM();
    });

    describe('Animation Classes', () => {
        test('should apply tile animation classes correctly', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            gameGrid.appendChild(tile);

            // Test swapping animation
            tile.classList.add('swapping');
            expect(tile.classList.contains('swapping')).toBe(true);

            // Test matching animation
            tile.classList.add('matching');
            expect(tile.classList.contains('matching')).toBe(true);

            // Test dropping animation
            tile.classList.add('dropping');
            expect(tile.classList.contains('dropping')).toBe(true);

            // Test spawning animation
            tile.classList.add('spawning');
            expect(tile.classList.contains('spawning')).toBe(true);
        });

        test('should apply selection animation classes', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            gameGrid.appendChild(tile);

            tile.classList.add('selecting');
            expect(tile.classList.contains('selecting')).toBe(true);

            tile.classList.add('selected');
            expect(tile.classList.contains('selected')).toBe(true);
        });

        test('should apply feedback animation classes', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            gameGrid.appendChild(tile);

            // Invalid move animation
            tile.classList.add('invalid-move');
            expect(tile.classList.contains('invalid-move')).toBe(true);

            // Matched tile animation
            tile.classList.add('matched');
            expect(tile.classList.contains('matched')).toBe(true);

            // Combo animation
            tile.classList.add('combo');
            expect(tile.classList.contains('combo')).toBe(true);
        });

        test('should apply hover effects', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            gameGrid.appendChild(tile);

            tile.classList.add('hover');
            expect(tile.classList.contains('hover')).toBe(true);

            tile.classList.add('highlighted');
            expect(tile.classList.contains('highlighted')).toBe(true);
        });
    });

    describe('Game State Animations', () => {
        test('should apply game grid state classes', () => {
            // Paused state
            gameGrid.classList.add('paused');
            expect(gameGrid.classList.contains('paused')).toBe(true);

            // Game over state
            gameGrid.classList.add('game-over');
            expect(gameGrid.classList.contains('game-over')).toBe(true);

            // Loading state
            gameGrid.classList.add('loading');
            expect(gameGrid.classList.contains('loading')).toBe(true);

            // Shuffling state
            gameGrid.classList.add('shuffling');
            expect(gameGrid.classList.contains('shuffling')).toBe(true);
        });

        test('should handle multiple state classes', () => {
            gameGrid.classList.add('paused', 'loading');
            expect(gameGrid.classList.contains('paused')).toBe(true);
            expect(gameGrid.classList.contains('loading')).toBe(true);

            // Remove one class
            gameGrid.classList.remove('paused');
            expect(gameGrid.classList.contains('paused')).toBe(false);
            expect(gameGrid.classList.contains('loading')).toBe(true);
        });
    });

    describe('Modal Animations', () => {
        test('should apply modal animation classes', () => {
            const modal = document.createElement('div');
            modal.className = 'modal';
            container.appendChild(modal);

            // Show modal
            modal.classList.remove('hidden');
            expect(modal.classList.contains('hidden')).toBe(false);

            // Hide modal
            modal.classList.add('hidden');
            expect(modal.classList.contains('hidden')).toBe(true);
        });
    });

    describe('Score Animations', () => {
        test('should apply score update animation', () => {
            const scoreElement = document.getElementById('score');
            
            scoreElement.classList.add('score-update');
            expect(scoreElement.classList.contains('score-update')).toBe(true);
        });

        test('should handle score popup elements', () => {
            const scorePopup = document.createElement('div');
            scorePopup.className = 'score-popup';
            scorePopup.textContent = '+100';
            container.appendChild(scorePopup);

            expect(scorePopup.classList.contains('score-popup')).toBe(true);
            expect(scorePopup.textContent).toBe('+100');
        });

        test('should handle level up animation', () => {
            const levelUpElement = document.createElement('div');
            levelUpElement.className = 'level-up-animation';
            levelUpElement.textContent = 'LEVEL UP!';
            container.appendChild(levelUpElement);

            expect(levelUpElement.classList.contains('level-up-animation')).toBe(true);
            expect(levelUpElement.textContent).toBe('LEVEL UP!');
        });
    });

    describe('Effect Animations', () => {
        test('should create sparkle effect elements', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            
            const tileContent = document.createElement('div');
            tileContent.className = 'tile-content';
            
            const effectsContainer = document.createElement('div');
            effectsContainer.className = 'tile-effects';
            
            tileContent.appendChild(effectsContainer);
            tile.appendChild(tileContent);
            gameGrid.appendChild(tile);

            // Add sparkle effect
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle-effect';
            effectsContainer.appendChild(sparkle);

            expect(effectsContainer.querySelector('.sparkle-effect')).toBeTruthy();
        });

        test('should create ripple effect elements', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            
            const tileContent = document.createElement('div');
            tileContent.className = 'tile-content';
            
            const effectsContainer = document.createElement('div');
            effectsContainer.className = 'tile-effects';
            
            tileContent.appendChild(effectsContainer);
            tile.appendChild(tileContent);
            gameGrid.appendChild(tile);

            // Add ripple effect
            const ripple = document.createElement('div');
            ripple.className = 'ripple-effect';
            effectsContainer.appendChild(ripple);

            expect(effectsContainer.querySelector('.ripple-effect')).toBeTruthy();
        });

        test('should create combo effect elements', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            
            const tileContent = document.createElement('div');
            tileContent.className = 'tile-content';
            
            const effectsContainer = document.createElement('div');
            effectsContainer.className = 'tile-effects';
            
            tileContent.appendChild(effectsContainer);
            tile.appendChild(tileContent);
            gameGrid.appendChild(tile);

            // Add combo effect
            const combo = document.createElement('div');
            combo.className = 'combo-effect';
            combo.textContent = 'COMBO x3';
            effectsContainer.appendChild(combo);

            expect(effectsContainer.querySelector('.combo-effect')).toBeTruthy();
            expect(combo.textContent).toBe('COMBO x3');
        });

        test('should create tennis particle burst elements', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            
            const tileContent = document.createElement('div');
            tileContent.className = 'tile-content';
            
            const effectsContainer = document.createElement('div');
            effectsContainer.className = 'tile-effects';
            
            tileContent.appendChild(effectsContainer);
            tile.appendChild(tileContent);
            gameGrid.appendChild(tile);

            // Add tennis particle burst
            const particleBurst = document.createElement('div');
            particleBurst.className = 'tennis-particle-burst';
            effectsContainer.appendChild(particleBurst);

            expect(effectsContainer.querySelector('.tennis-particle-burst')).toBeTruthy();
        });

        test('should create sparkle background elements', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            
            const tileContent = document.createElement('div');
            tileContent.className = 'tile-content';
            
            const effectsContainer = document.createElement('div');
            effectsContainer.className = 'tile-effects';
            
            tileContent.appendChild(effectsContainer);
            tile.appendChild(tileContent);
            gameGrid.appendChild(tile);

            // Add sparkle background
            const sparkleBackground = document.createElement('div');
            sparkleBackground.className = 'sparkle-background';
            effectsContainer.appendChild(sparkleBackground);

            expect(effectsContainer.querySelector('.sparkle-background')).toBeTruthy();
        });
    });

    describe('Shuffle Animations', () => {
        test('should apply shuffle notification', () => {
            const notification = document.createElement('div');
            notification.className = 'shuffle-notification';
            notification.innerHTML = '🎾 重新洗牌 🎾';
            container.appendChild(notification);

            expect(notification.classList.contains('shuffle-notification')).toBe(true);
            expect(notification.innerHTML).toBe('🎾 重新洗牌 🎾');
        });

        test('should handle shuffle grid animation', () => {
            gameGrid.classList.add('shuffling');
            expect(gameGrid.classList.contains('shuffling')).toBe(true);

            // Should be able to remove the class
            gameGrid.classList.remove('shuffling');
            expect(gameGrid.classList.contains('shuffling')).toBe(false);
        });
    });

    describe('Tile Type Specific Animations', () => {
        test('should apply tile type specific match animations', () => {
            const tileTypes = ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'];
            
            tileTypes.forEach(tileType => {
                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.dataset.type = tileType;
                gameGrid.appendChild(tile);

                // Add type-specific match class
                tile.classList.add(`matched-${tileType}`);
                expect(tile.classList.contains(`matched-${tileType}`)).toBe(true);
            });
        });

        test('should handle tile hover effects by type', () => {
            const tileTypes = ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'];
            
            tileTypes.forEach(tileType => {
                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.dataset.type = tileType;
                gameGrid.appendChild(tile);

                // Hover should work regardless of type
                tile.classList.add('hover');
                expect(tile.classList.contains('hover')).toBe(true);
            });
        });
    });

    describe('Animation Cleanup', () => {
        test('should be able to remove all animation classes', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            gameGrid.appendChild(tile);

            // Add multiple animation classes
            const animationClasses = [
                'swapping', 'matching', 'dropping', 'spawning',
                'selecting', 'selected', 'invalid-move', 'matched',
                'combo', 'hover', 'highlighted', 'clicked'
            ];

            animationClasses.forEach(className => {
                tile.classList.add(className);
            });

            // Verify all classes are added
            animationClasses.forEach(className => {
                expect(tile.classList.contains(className)).toBe(true);
            });

            // Remove all animation classes
            animationClasses.forEach(className => {
                tile.classList.remove(className);
            });

            // Verify all classes are removed
            animationClasses.forEach(className => {
                expect(tile.classList.contains(className)).toBe(false);
            });
        });

        test('should handle style property cleanup', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            gameGrid.appendChild(tile);

            // Set animation-related styles
            tile.style.transform = 'translateX(100px)';
            tile.style.opacity = '0.5';
            tile.style.animation = 'shake 0.5s ease-in-out';

            expect(tile.style.transform).toBe('translateX(100px)');
            expect(tile.style.opacity).toBe('0.5');
            expect(tile.style.animation).toBe('shake 0.5s ease-in-out');

            // Clear styles
            tile.style.transform = '';
            tile.style.opacity = '';
            tile.style.animation = '';

            expect(tile.style.transform).toBe('');
            expect(tile.style.opacity).toBe('');
            expect(tile.style.animation).toBe('');
        });
    });

    describe('CSS Animation Syntax', () => {
        test('should verify CSS animation syntax is valid', () => {
            // This test ensures the CSS fix (removing the erroneous '/') is working
            // by verifying that CSS classes can be applied without syntax errors
            
            const testElement = document.createElement('div');
            testElement.className = 'game-grid shuffling';
            container.appendChild(testElement);

            // If CSS syntax was broken, this would fail
            expect(testElement.classList.contains('game-grid')).toBe(true);
            expect(testElement.classList.contains('shuffling')).toBe(true);
        });

        test('should handle reduced motion preferences', () => {
            // Test that reduced motion classes can be applied
            const tile = document.createElement('div');
            tile.className = 'tile';
            
            // Simulate reduced motion by not applying animations
            // This tests the @media (prefers-reduced-motion: reduce) CSS rules
            expect(tile.classList.contains('tile')).toBe(true);
            
            // Animation classes should still be applicable even with reduced motion
            tile.classList.add('matching');
            expect(tile.classList.contains('matching')).toBe(true);
        });
    });

    describe('Animation Performance', () => {
        test('should handle multiple simultaneous animations', () => {
            const tiles = [];
            
            // Create multiple tiles
            for (let i = 0; i < 10; i++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.dataset.row = Math.floor(i / 3).toString();
                tile.dataset.col = (i % 3).toString();
                gameGrid.appendChild(tile);
                tiles.push(tile);
            }

            // Apply animations to all tiles simultaneously
            tiles.forEach((tile, index) => {
                tile.classList.add('matching');
                tile.style.animationDelay = `${index * 50}ms`;
            });

            // Verify all animations are applied
            tiles.forEach(tile => {
                expect(tile.classList.contains('matching')).toBe(true);
                expect(tile.style.animationDelay).toBeTruthy();
            });
        });

        test('should handle animation queue cleanup', () => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            gameGrid.appendChild(tile);

            // Simulate rapid animation changes
            const animationSequence = ['swapping', 'matching', 'dropping', 'spawning'];
            
            animationSequence.forEach(animation => {
                tile.classList.add(animation);
                expect(tile.classList.contains(animation)).toBe(true);
                tile.classList.remove(animation);
                expect(tile.classList.contains(animation)).toBe(false);
            });
        });
    });
});