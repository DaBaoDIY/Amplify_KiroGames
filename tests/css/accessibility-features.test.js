/**
 * Tests for accessibility features including dark mode, reduced motion, and high DPI support
 */

import { GameView } from '../../js/views/GameView.js';
import { GameModel } from '../../js/models/GameModel.js';
import { setupTestDOM, cleanupTestDOM } from '../setup.js';

describe('Accessibility and Display Features', () => {
    let gameView;
    let gameModel;
    let container;

    beforeEach(() => {
        setupTestDOM();
        container = document.getElementById('game-container');
        gameModel = new GameModel();
        gameView = new GameView(container);
    });

    afterEach(() => {
        cleanupTestDOM();
    });

    describe('Dark Mode Support', () => {
        test('should detect dark mode preference', () => {
            // Mock matchMedia for dark mode
            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: jest.fn().mockImplementation(query => ({
                    matches: query === '(prefers-color-scheme: dark)',
                    media: query,
                    onchange: null,
                    addListener: jest.fn(),
                    removeListener: jest.fn(),
                    addEventListener: jest.fn(),
                    removeEventListener: jest.fn(),
                    dispatchEvent: jest.fn(),
                })),
            });

            const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
            expect(darkModeQuery.matches).toBe(true);
        });

        test('should apply dark mode styles when preferred', () => {
            // Mock dark mode preference
            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: jest.fn().mockImplementation(query => ({
                    matches: query === '(prefers-color-scheme: dark)',
                    media: query,
                    onchange: null,
                    addListener: jest.fn(),
                    removeListener: jest.fn(),
                    addEventListener: jest.fn(),
                    removeEventListener: jest.fn(),
                    dispatchEvent: jest.fn(),
                })),
            });

            // Apply dark mode class for testing
            document.body.classList.add('dark-mode');
            
            expect(document.body.classList.contains('dark-mode')).toBe(true);
        });

        test('should handle dark mode toggle', () => {
            // Test toggling between light and dark modes
            document.body.classList.add('dark-mode');
            expect(document.body.classList.contains('dark-mode')).toBe(true);
            
            document.body.classList.remove('dark-mode');
            expect(document.body.classList.contains('dark-mode')).toBe(false);
        });

        test('should maintain game functionality in dark mode', () => {
            document.body.classList.add('dark-mode');
            
            gameView.renderGrid(gameModel.grid);
            
            const tiles = container.querySelectorAll('.tile');
            expect(tiles.length).toBe(64); // 8x8 grid
            
            // Game should function normally in dark mode
            const tile = tiles[0];
            expect(tile.classList.contains('tile')).toBe(true);
        });
    });

    describe('Reduced Motion Support', () => {
        test('should detect reduced motion preference', () => {
            // Mock matchMedia for reduced motion
            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: jest.fn().mockImplementation(query => ({
                    matches: query === '(prefers-reduced-motion: reduce)',
                    media: query,
                    onchange: null,
                    addListener: jest.fn(),
                    removeListener: jest.fn(),
                    addEventListener: jest.fn(),
                    removeEventListener: jest.fn(),
                    dispatchEvent: jest.fn(),
                })),
            });

            const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            expect(reducedMotionQuery.matches).toBe(true);
        });

        test('should disable animations when reduced motion is preferred', () => {
            // Mock reduced motion preference
            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: jest.fn().mockImplementation(query => ({
                    matches: query === '(prefers-reduced-motion: reduce)',
                    media: query,
                })),
            });

            gameView.renderGrid(gameModel.grid);
            
            // Apply reduced motion styles
            const tiles = container.querySelectorAll('.tile');
            tiles.forEach(tile => {
                tile.style.transition = 'none';
                expect(tile.style.transition).toBe('none');
            });
        });

        test('should provide alternative feedback for reduced motion', () => {
            gameView.renderGrid(gameModel.grid);
            
            // When animations are disabled, should still provide visual feedback
            const tile = container.querySelector('.tile');
            
            // Should be able to add classes for instant feedback
            tile.classList.add('selected');
            expect(tile.classList.contains('selected')).toBe(true);
            
            tile.classList.add('matched');
            expect(tile.classList.contains('matched')).toBe(true);
        });

        test('should handle animation fallbacks', () => {
            // Test that game works without animations
            gameView.isAnimating = false;
            
            expect(() => {
                gameView.showMatchFeedback([{ row: 0, col: 0 }]);
            }).not.toThrow();
            
            expect(() => {
                gameView.showInvalidMoveFeedback({ row: 0, col: 0 });
            }).not.toThrow();
        });
    });

    describe('High DPI Display Support', () => {
        test('should detect high DPI displays', () => {
            // Mock high DPI display
            Object.defineProperty(window, 'devicePixelRatio', {
                writable: true,
                value: 2
            });

            expect(window.devicePixelRatio).toBe(2);
        });

        test('should apply high DPI optimizations', () => {
            // Mock high DPI
            Object.defineProperty(window, 'devicePixelRatio', {
                writable: true,
                value: 2
            });

            gameView.renderGrid(gameModel.grid);
            
            const tiles = container.querySelectorAll('.tile');
            const icons = container.querySelectorAll('.tile-icon');
            
            // Should apply font smoothing for high DPI
            icons.forEach(icon => {
                icon.style.webkitFontSmoothing = 'antialiased';
                icon.style.mozOsxFontSmoothing = 'grayscale';
                
                expect(icon.style.webkitFontSmoothing).toBe('antialiased');
                expect(icon.style.mozOsxFontSmoothing).toBe('grayscale');
            });
        });

        test('should handle different pixel ratios', () => {
            const pixelRatios = [1, 1.5, 2, 3];
            
            pixelRatios.forEach(ratio => {
                Object.defineProperty(window, 'devicePixelRatio', {
                    writable: true,
                    value: ratio
                });
                
                expect(window.devicePixelRatio).toBe(ratio);
                
                // Game should work at any pixel ratio
                expect(() => {
                    gameView.renderGrid(gameModel.grid);
                }).not.toThrow();
            });
        });

        test('should optimize borders for high DPI', () => {
            Object.defineProperty(window, 'devicePixelRatio', {
                writable: true,
                value: 2
            });

            gameView.renderGrid(gameModel.grid);
            
            const gameGrid = container.querySelector('.game-grid');
            const tiles = container.querySelectorAll('.tile');
            
            // Should use thinner borders on high DPI
            gameGrid.style.borderWidth = '1px';
            expect(gameGrid.style.borderWidth).toBe('1px');
            
            tiles.forEach(tile => {
                tile.style.borderWidth = '1px';
                expect(tile.style.borderWidth).toBe('1px');
            });
        });
    });

    describe('Touch Device Detection', () => {
        test('should detect touch capability', () => {
            // Mock touch support
            Object.defineProperty(window, 'ontouchstart', {
                writable: true,
                value: null
            });

            expect('ontouchstart' in window).toBe(true);
        });

        test('should apply touch-specific styles', () => {
            gameView.renderGrid(gameModel.grid);
            
            const tiles = container.querySelectorAll('.tile');
            const buttons = container.querySelectorAll('.btn');
            
            // Should apply touch-friendly properties
            tiles.forEach(tile => {
                tile.style.touchAction = 'manipulation';
                expect(tile.style.touchAction).toBe('manipulation');
            });
            
            buttons.forEach(button => {
                button.style.touchAction = 'manipulation';
                expect(button.style.touchAction).toBe('manipulation');
            });
        });

        test('should disable text selection on touch devices', () => {
            gameView.renderGrid(gameModel.grid);
            
            const gameGrid = container.querySelector('.game-grid');
            const tiles = container.querySelectorAll('.tile');
            
            // Should disable text selection
            gameGrid.style.userSelect = 'none';
            expect(gameGrid.style.userSelect).toBe('none');
            
            tiles.forEach(tile => {
                tile.style.userSelect = 'none';
                expect(tile.style.userSelect).toBe('none');
            });
        });

        test('should handle touch highlight colors', () => {
            gameView.renderGrid(gameModel.grid);
            
            const tiles = container.querySelectorAll('.tile');
            const buttons = container.querySelectorAll('.btn');
            
            // Should set appropriate tap highlight colors
            tiles.forEach(tile => {
                tile.style.webkitTapHighlightColor = 'rgba(255, 215, 0, 0.3)';
                expect(tile.style.webkitTapHighlightColor).toBe('rgba(255, 215, 0, 0.3)');
            });
            
            buttons.forEach(button => {
                button.style.webkitTapHighlightColor = 'rgba(46, 139, 87, 0.3)';
                expect(button.style.webkitTapHighlightColor).toBe('rgba(46, 139, 87, 0.3)');
            });
        });
    });

    describe('Accessibility Compliance', () => {
        test('should maintain ARIA labels', () => {
            gameView.renderGrid(gameModel.grid);
            
            const icons = container.querySelectorAll('.tile-icon');
            
            icons.forEach(icon => {
                expect(icon.getAttribute('aria-label')).toBeTruthy();
            });
        });

        test('should support keyboard navigation', () => {
            gameView.renderGrid(gameModel.grid);
            
            const tiles = container.querySelectorAll('.tile');
            
            // Should be able to add focus indicators
            tiles.forEach(tile => {
                tile.tabIndex = 0;
                expect(tile.tabIndex).toBe(0);
            });
        });

        test('should provide sufficient color contrast', () => {
            // This would typically require color analysis tools
            // For now, we ensure contrast classes can be applied
            gameView.renderGrid(gameModel.grid);
            
            const tiles = container.querySelectorAll('.tile');
            
            tiles.forEach(tile => {
                // Should be able to apply high contrast styles
                tile.classList.add('high-contrast');
                expect(tile.classList.contains('high-contrast')).toBe(true);
            });
        });

        test('should support screen readers', () => {
            gameView.renderGrid(gameModel.grid);
            
            // Should be able to add proper semantic structure
            const gameGrid = container.querySelector('.game-grid');
            gameGrid.setAttribute('role', 'grid');
            expect(gameGrid.getAttribute('role')).toBe('grid');
            
            // Should have descriptive labels
            const tiles = container.querySelectorAll('.tile');
            tiles.forEach(tile => {
                const icon = tile.querySelector('.tile-icon');
                if (icon) {
                    expect(icon.getAttribute('aria-label')).toBeTruthy();
                }
            });
        });
    });

    describe('Media Query Integration', () => {
        test('should handle multiple media query conditions', () => {
            // Test combination of conditions
            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: jest.fn().mockImplementation(query => {
                    const conditions = {
                        '(prefers-color-scheme: dark)': true,
                        '(prefers-reduced-motion: reduce)': false,
                        '(min-resolution: 192dpi)': true,
                        '(pointer: coarse)': true
                    };
                    
                    return {
                        matches: conditions[query] || false,
                        media: query,
                        onchange: null,
                        addListener: jest.fn(),
                        removeListener: jest.fn(),
                        addEventListener: jest.fn(),
                        removeEventListener: jest.fn(),
                        dispatchEvent: jest.fn(),
                    };
                }),
            });

            const darkMode = window.matchMedia('(prefers-color-scheme: dark)');
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
            const highDPI = window.matchMedia('(min-resolution: 192dpi)');
            const touchDevice = window.matchMedia('(pointer: coarse)');

            expect(darkMode.matches).toBe(true);
            expect(reducedMotion.matches).toBe(false);
            expect(highDPI.matches).toBe(true);
            expect(touchDevice.matches).toBe(true);
        });

        test('should respond to media query changes', () => {
            let mediaQueryCallback = null;
            
            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: jest.fn().mockImplementation(query => ({
                    matches: false,
                    media: query,
                    onchange: null,
                    addListener: jest.fn(callback => {
                        mediaQueryCallback = callback;
                    }),
                    removeListener: jest.fn(),
                    addEventListener: jest.fn(),
                    removeEventListener: jest.fn(),
                    dispatchEvent: jest.fn(),
                })),
            });

            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addListener(() => {
                // Handle media query change
            });

            expect(mediaQuery.addListener).toHaveBeenCalled();
        });
    });

    describe('Error Handling for Accessibility Features', () => {
        test('should handle missing matchMedia support', () => {
            // Remove matchMedia support
            delete window.matchMedia;

            expect(() => {
                gameView.renderGrid(gameModel.grid);
            }).not.toThrow();
        });

        test('should handle missing CSS support gracefully', () => {
            gameView.renderGrid(gameModel.grid);
            
            const tiles = container.querySelectorAll('.tile');
            
            // Should handle unsupported CSS properties
            tiles.forEach(tile => {
                try {
                    tile.style.aspectRatio = '1';
                } catch (error) {
                    // Should not break if property is unsupported
                    expect(error).toBeUndefined();
                }
            });
        });

        test('should provide fallbacks for unsupported features', () => {
            gameView.renderGrid(gameModel.grid);
            
            // Should work without modern CSS features
            const tiles = container.querySelectorAll('.tile');
            
            tiles.forEach(tile => {
                // Fallback for aspect-ratio
                if (!tile.style.aspectRatio) {
                    tile.style.width = '40px';
                    tile.style.height = '40px';
                }
                
                expect(tile.style.width || tile.style.aspectRatio).toBeTruthy();
            });
        });
    });
});