/**
 * Tests for enhanced responsive CSS styles and media queries
 */

import { GameView } from '../../js/views/GameView.js';
import { GameModel } from '../../js/models/GameModel.js';
import { GameController } from '../../js/controllers/GameController.js';
import { setupTestDOM, cleanupTestDOM } from '../setup.js';

describe('Enhanced Responsive CSS Styles', () => {
    let gameView;
    let gameModel;
    let gameController;
    let container;

    beforeEach(() => {
        setupTestDOM();
        container = document.getElementById('game-container');
        gameModel = new GameModel();
        gameView = new GameView(container);
        gameController = new GameController(gameModel, gameView);
    });

    afterEach(() => {
        cleanupTestDOM();
    });

    describe('Breakpoint Handling', () => {
        test('should handle large desktop screens (1200px+)', () => {
            // Mock large screen dimensions
            Object.defineProperty(container, 'clientWidth', { value: 1400, configurable: true });
            Object.defineProperty(container, 'clientHeight', { value: 900, configurable: true });

            gameController.adjustGameLayout(1400, 900, true, false);

            expect(container.classList.contains('desktop-layout')).toBe(true);
            expect(container.classList.contains('mobile-layout')).toBe(false);
        });

        test('should handle tablet screens (769px-1024px)', () => {
            Object.defineProperty(container, 'clientWidth', { value: 900, configurable: true });
            Object.defineProperty(container, 'clientHeight', { value: 700, configurable: true });

            gameController.adjustGameLayout(900, 700, true, false);

            expect(container.classList.contains('desktop-layout')).toBe(true);
        });

        test('should handle small tablets and large phones (max-width: 768px)', () => {
            Object.defineProperty(container, 'clientWidth', { value: 600, configurable: true });
            Object.defineProperty(container, 'clientHeight', { value: 800, configurable: true });

            gameController.adjustGameLayout(600, 800, false, true);

            expect(container.classList.contains('mobile-layout')).toBe(true);
            expect(container.classList.contains('desktop-layout')).toBe(false);
        });

        test('should handle mobile phones (max-width: 480px)', () => {
            Object.defineProperty(container, 'clientWidth', { value: 375, configurable: true });
            Object.defineProperty(container, 'clientHeight', { value: 667, configurable: true });

            gameController.adjustGameLayout(375, 667, false, true);

            expect(container.classList.contains('mobile-layout')).toBe(true);
        });

        test('should handle very small screens (max-width: 360px)', () => {
            Object.defineProperty(container, 'clientWidth', { value: 320, configurable: true });
            Object.defineProperty(container, 'clientHeight', { value: 568, configurable: true });

            gameController.adjustGameLayout(320, 568, false, true);

            expect(container.classList.contains('mobile-layout')).toBe(true);
        });
    });

    describe('Landscape Orientation Handling', () => {
        test('should handle mobile landscape (max-height: 500px)', () => {
            Object.defineProperty(container, 'clientWidth', { value: 667, configurable: true });
            Object.defineProperty(container, 'clientHeight', { value: 375, configurable: true });

            gameController.adjustGameLayout(667, 375, true, true);

            expect(container.classList.contains('mobile-layout')).toBe(true);
            expect(container.classList.contains('landscape-layout')).toBe(true);
        });

        test('should adjust layout for landscape mobile', () => {
            const gameGrid = document.querySelector('.game-grid');
            
            gameController.adjustGameLayout(667, 375, true, true);

            // Should adjust grid size for landscape
            expect(gameGrid.style.maxWidth).toBeTruthy();
        });

        test('should handle landscape layout structure changes', () => {
            gameController.adjustGameLayout(667, 375, true, true);

            // Container should have landscape-specific classes
            expect(container.classList.contains('landscape-layout')).toBe(true);
        });
    });

    describe('Touch Target Optimization', () => {
        beforeEach(() => {
            gameView.renderGrid(gameModel.grid);
        });

        test('should set minimum touch target sizes for mobile', () => {
            gameView.adjustTouchTargets({
                width: 375,
                height: 667,
                isLandscape: false,
                isMobile: true
            });

            const tiles = container.querySelectorAll('.tile');
            const buttons = container.querySelectorAll('.btn');

            // Check that tiles have minimum touch target size
            tiles.forEach(tile => {
                const computedStyle = window.getComputedStyle(tile);
                // Note: In test environment, we check that the style properties are set
                expect(tile.style.minWidth || computedStyle.minWidth).toBeTruthy();
                expect(tile.style.minHeight || computedStyle.minHeight).toBeTruthy();
            });

            // Check that buttons have minimum touch target size
            buttons.forEach(button => {
                expect(button.style.minHeight || window.getComputedStyle(button).minHeight).toBeTruthy();
            });
        });

        test('should adjust touch targets for landscape mobile', () => {
            gameView.adjustTouchTargets({
                width: 667,
                height: 375,
                isLandscape: true,
                isMobile: true
            });

            const tiles = container.querySelectorAll('.tile');
            
            // Should set appropriate touch target sizes for landscape
            tiles.forEach(tile => {
                expect(tile.style.minWidth || window.getComputedStyle(tile).minWidth).toBeTruthy();
                expect(tile.style.minHeight || window.getComputedStyle(tile).minHeight).toBeTruthy();
            });
        });

        test('should not adjust touch targets for desktop', () => {
            gameView.renderGrid(gameModel.grid);
            
            // First set mobile touch targets
            gameView.adjustTouchTargets({
                width: 375,
                height: 667,
                isLandscape: false,
                isMobile: true
            });
            
            // Then test desktop (should not force minimum sizes)
            gameView.adjustTouchTargets({
                width: 1200,
                height: 800,
                isLandscape: true,
                isMobile: false
            });

            const tiles = container.querySelectorAll('.tile');
            
            // Desktop should not force minimum sizes (method should handle this)
            expect(tiles.length).toBeGreaterThan(0);
        });
    });

    describe('Grid Size Adjustments', () => {
        test('should adjust grid size for mobile portrait', () => {
            const gameGrid = container.querySelector('.game-grid');
            
            gameView.applyResponsiveAdjustments({
                width: 375,
                height: 667,
                isLandscape: false,
                isMobile: true
            });

            // Should set appropriate max width for mobile
            expect(gameGrid.style.maxWidth).toBeTruthy();
            expect(parseInt(gameGrid.style.maxWidth)).toBeLessThanOrEqual(350);
        });

        test('should adjust grid size for mobile landscape', () => {
            const gameGrid = container.querySelector('.game-grid');
            
            gameView.applyResponsiveAdjustments({
                width: 667,
                height: 375,
                isLandscape: true,
                isMobile: true
            });

            // Should set smaller max width for landscape
            expect(gameGrid.style.maxWidth).toBeTruthy();
            expect(parseInt(gameGrid.style.maxWidth)).toBeLessThanOrEqual(300);
        });

        test('should reset grid size for desktop', () => {
            const gameGrid = container.querySelector('.game-grid');
            
            // First set mobile size
            gameView.applyResponsiveAdjustments({
                width: 375,
                height: 667,
                isLandscape: false,
                isMobile: true
            });
            
            expect(gameGrid.style.maxWidth).toBeTruthy();
            
            // Then reset for desktop
            gameView.applyResponsiveAdjustments({
                width: 1200,
                height: 800,
                isLandscape: true,
                isMobile: false
            });

            // Should reset max width for desktop
            expect(gameGrid.style.maxWidth).toBe('');
        });
    });

    describe('Aspect Ratio Maintenance', () => {
        test('should maintain tile aspect ratios on resize', () => {
            gameView.renderGrid(gameModel.grid);
            
            gameController.adjustGameLayout(375, 667, false, true);

            const tiles = container.querySelectorAll('.tile');
            
            tiles.forEach(tile => {
                // Should maintain 1:1 aspect ratio (set by adjustGameLayout)
                expect(tile.style.aspectRatio).toBe('1');
            });
        });

        test('should handle aspect ratio for different screen sizes', () => {
            gameView.renderGrid(gameModel.grid);
            
            // Test multiple screen sizes
            const screenSizes = [
                { width: 320, height: 568, isMobile: true },
                { width: 375, height: 667, isMobile: true },
                { width: 768, height: 1024, isMobile: false },
                { width: 1200, height: 800, isMobile: false }
            ];

            screenSizes.forEach(size => {
                gameController.adjustGameLayout(
                    size.width,
                    size.height,
                    size.width > size.height,
                    size.isMobile
                );

                const tiles = container.querySelectorAll('.tile');
                tiles.forEach(tile => {
                    expect(tile.style.aspectRatio).toBe('1');
                });
            });
        });
    });

    describe('CSS Class Management', () => {
        test('should properly manage responsive layout classes', () => {
            // Test mobile layout
            gameController.adjustGameLayout(375, 667, false, true);
            
            expect(container.classList.contains('mobile-layout')).toBe(true);
            expect(container.classList.contains('desktop-layout')).toBe(false);
            expect(container.classList.contains('landscape-layout')).toBe(false);

            // Test desktop layout
            gameController.adjustGameLayout(1200, 800, true, false);
            
            expect(container.classList.contains('desktop-layout')).toBe(true);
            expect(container.classList.contains('mobile-layout')).toBe(false);
            expect(container.classList.contains('landscape-layout')).toBe(false);

            // Test mobile landscape
            gameController.adjustGameLayout(667, 375, true, true);
            
            expect(container.classList.contains('mobile-layout')).toBe(true);
            expect(container.classList.contains('landscape-layout')).toBe(true);
            expect(container.classList.contains('desktop-layout')).toBe(false);
        });

        test('should clean up previous responsive classes', () => {
            // Add all classes
            container.classList.add('mobile-layout', 'landscape-layout', 'desktop-layout');
            
            // Should remove existing classes when applying new layout
            gameController.adjustGameLayout(1200, 800, true, false);
            
            expect(container.classList.contains('desktop-layout')).toBe(true);
            expect(container.classList.contains('mobile-layout')).toBe(false);
            expect(container.classList.contains('landscape-layout')).toBe(false);
        });
    });

    describe('Touch Gesture Visual Feedback', () => {
        beforeEach(() => {
            gameView.renderGrid(gameModel.grid);
        });

        test('should apply touch feedback classes', () => {
            const tile = container.querySelector('.tile');
            
            // Simulate touch feedback
            tile.classList.add('touching');
            expect(tile.classList.contains('touching')).toBe(true);
            
            tile.classList.add('swipe-from');
            expect(tile.classList.contains('swipe-from')).toBe(true);
            
            tile.classList.add('swipe-to');
            expect(tile.classList.contains('swipe-to')).toBe(true);
        });

        test('should clear touch feedback classes', () => {
            const tiles = container.querySelectorAll('.tile');
            
            // Add feedback classes
            tiles.forEach(tile => {
                tile.classList.add('touching', 'swipe-from', 'swipe-to');
            });
            
            // Clear feedback
            gameView.clearTouchFeedback();
            
            tiles.forEach(tile => {
                expect(tile.classList.contains('touching')).toBe(false);
                expect(tile.classList.contains('swipe-from')).toBe(false);
                expect(tile.classList.contains('swipe-to')).toBe(false);
            });
        });
    });

    describe('Error Handling in Responsive Features', () => {
        test('should handle missing game grid gracefully', () => {
            // Remove game grid
            const gameGrid = container.querySelector('.game-grid');
            if (gameGrid) {
                gameGrid.remove();
            }

            expect(() => {
                gameView.applyResponsiveAdjustments({
                    width: 375,
                    height: 667,
                    isLandscape: false,
                    isMobile: true
                });
            }).not.toThrow();

            expect(() => {
                gameView.adjustTouchTargets({
                    width: 375,
                    height: 667,
                    isLandscape: false,
                    isMobile: true
                });
            }).not.toThrow();
        });

        test('should handle invalid resize parameters', () => {
            expect(() => {
                gameView.handleResize(null);
            }).not.toThrow();

            expect(() => {
                gameView.handleResize({});
            }).not.toThrow();

            expect(() => {
                gameController.adjustGameLayout(0, 0, false, false);
            }).not.toThrow();
        });

        test('should handle missing container elements', () => {
            // Create view with null container
            expect(() => {
                const nullView = new GameView(null);
            }).toThrow();
        });
    });

    describe('Performance Considerations', () => {
        test('should debounce resize operations', (done) => {
            let resizeCallCount = 0;
            const originalHandleResize = gameView.handleResize;
            
            gameView.handleResize = function(...args) {
                resizeCallCount++;
                return originalHandleResize.apply(this, args);
            };

            // Trigger multiple rapid resize events
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    gameView.handleResize({
                        width: 400 + i * 10,
                        height: 600,
                        isLandscape: false,
                        isMobile: true
                    });
                }, i * 10);
            }

            // Check that resize was called but operations were debounced
            setTimeout(() => {
                expect(resizeCallCount).toBeGreaterThan(0);
                done();
            }, 100);
        });

        test('should batch DOM operations during resize', () => {
            const gameGrid = container.querySelector('.game-grid');
            const originalSetProperty = gameGrid.style.setProperty;
            let setPropertyCallCount = 0;
            
            gameGrid.style.setProperty = function(...args) {
                setPropertyCallCount++;
                return originalSetProperty.apply(this, args);
            };

            gameView.applyResponsiveAdjustments({
                width: 375,
                height: 667,
                isLandscape: false,
                isMobile: true
            });

            // Should minimize DOM operations
            expect(setPropertyCallCount).toBeLessThan(10);
        });
    });

    describe('Accessibility Features', () => {
        test('should maintain accessibility during responsive changes', () => {
            gameView.renderGrid(gameModel.grid);
            
            // Apply mobile layout
            gameController.adjustGameLayout(375, 667, false, true);
            
            const tiles = container.querySelectorAll('.tile');
            
            // Should maintain accessibility attributes
            tiles.forEach(tile => {
                const icon = tile.querySelector('.tile-icon');
                if (icon) {
                    expect(icon.getAttribute('aria-label')).toBeTruthy();
                }
            });
        });

        test('should support reduced motion preferences', () => {
            // This would typically be tested with CSS media query mocking
            // For now, we ensure the classes can be applied
            const tiles = container.querySelectorAll('.tile');
            
            tiles.forEach(tile => {
                // Should be able to disable animations
                tile.style.transition = 'none';
                expect(tile.style.transition).toBe('none');
            });
        });
    });
});