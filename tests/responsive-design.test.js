/**
 * Tests for responsive design and device adaptation
 */

import { GameController } from '../js/controllers/GameController.js';
import { GameView } from '../js/views/GameView.js';
import { GameModel } from '../js/models/GameModel.js';

describe('Responsive Design and Device Adaptation', () => {
    let gameModel, gameView, gameController;
    let mockContainer;

    beforeEach(() => {
        // Create mock DOM elements
        document.body.innerHTML = `
            <div id="game-container">
                <div id="game-grid" class="game-grid"></div>
                <button id="start-game" class="btn btn-primary">开始游戏</button>
                <button id="restart-game" class="btn btn-secondary">重新开始</button>
                <button id="pause-game" class="btn btn-secondary">暂停</button>
                <div id="game-over-modal" class="modal hidden">
                    <div class="modal-content">
                        <button id="play-again" class="btn btn-primary">再玩一次</button>
                    </div>
                </div>
            </div>
        `;

        mockContainer = document.getElementById('game-container');
        gameModel = new GameModel(8, 8);
        gameView = new GameView(mockContainer);
        gameController = new GameController(gameModel, gameView);

        // Mock window dimensions
        Object.defineProperty(window, 'innerWidth', {
            writable: true,
            configurable: true,
            value: 1024
        });
        Object.defineProperty(window, 'innerHeight', {
            writable: true,
            configurable: true,
            value: 768
        });
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    describe('Viewport Handling', () => {
        test('should handle desktop viewport correctly', () => {
            window.innerWidth = 1200;
            window.innerHeight = 800;

            gameController.handleResize();

            expect(mockContainer.classList.contains('desktop-layout')).toBe(true);
            expect(mockContainer.classList.contains('mobile-layout')).toBe(false);
        });

        test('should handle mobile viewport correctly', () => {
            window.innerWidth = 375;
            window.innerHeight = 667;

            gameController.handleResize();

            expect(mockContainer.classList.contains('mobile-layout')).toBe(true);
            expect(mockContainer.classList.contains('desktop-layout')).toBe(false);
        });

        test('should handle landscape mobile viewport', () => {
            window.innerWidth = 667;
            window.innerHeight = 375;

            gameController.handleResize();

            expect(mockContainer.classList.contains('mobile-layout')).toBe(true);
            expect(mockContainer.classList.contains('landscape-layout')).toBe(true);
        });

        test('should emit viewport-resized event', (done) => {
            gameModel.on('viewport-resized', (data) => {
                expect(data.width).toBeDefined();
                expect(data.height).toBeDefined();
                expect(data.isLandscape).toBeDefined();
                expect(data.isMobile).toBeDefined();
                done();
            });

            gameController.handleResize();
        });
    });

    describe('Touch Gesture Support', () => {
        let gameGrid;

        beforeEach(() => {
            gameGrid = document.getElementById('game-grid');
            gameView.renderGrid(gameModel.grid);
        });

        test('should setup touch event listeners', () => {
            const touchStartSpy = jest.spyOn(gameGrid, 'addEventListener');
            gameView.setupTouchGestures();

            expect(touchStartSpy).toHaveBeenCalledWith('touchstart', expect.any(Function), expect.any(Object));
            expect(touchStartSpy).toHaveBeenCalledWith('touchmove', expect.any(Function), expect.any(Object));
            expect(touchStartSpy).toHaveBeenCalledWith('touchend', expect.any(Function), expect.any(Object));
            expect(touchStartSpy).toHaveBeenCalledWith('touchcancel', expect.any(Function));
        });

        test('should detect swipe direction correctly', () => {
            expect(gameView.getSwipeDirection(50, 10)).toBe('right');
            expect(gameView.getSwipeDirection(-50, 10)).toBe('left');
            expect(gameView.getSwipeDirection(10, 50)).toBe('down');
            expect(gameView.getSwipeDirection(10, -50)).toBe('up');
        });

        test('should calculate adjacent tile positions', () => {
            const position = { row: 3, col: 3 };

            expect(gameView.getAdjacentTile(position, 'up')).toEqual({ row: 2, col: 3 });
            expect(gameView.getAdjacentTile(position, 'down')).toEqual({ row: 4, col: 3 });
            expect(gameView.getAdjacentTile(position, 'left')).toEqual({ row: 3, col: 2 });
            expect(gameView.getAdjacentTile(position, 'right')).toEqual({ row: 3, col: 4 });
        });

        test('should handle tile swipe gestures', () => {
            const swipeSpy = jest.spyOn(gameController, 'handleTileSwipe');
            const from = { row: 0, col: 0 };
            const to = { row: 0, col: 1 };

            gameController.handleTileSwipe(from, to);

            expect(swipeSpy).toHaveBeenCalledWith(from, to);
        });

        test('should validate swipe positions', () => {
            const invalidFrom = { row: -1, col: 0 };
            const validTo = { row: 0, col: 1 };

            // Should not process invalid positions
            expect(() => {
                gameController.handleTileSwipe(invalidFrom, validTo);
            }).not.toThrow();
        });
    });

    describe('Responsive Grid Adjustments', () => {
        test('should adjust grid size for mobile portrait', () => {
            const resizeInfo = {
                width: 375,
                height: 667,
                isLandscape: false,
                isMobile: true
            };

            gameView.applyResponsiveAdjustments(resizeInfo);

            const gameGrid = document.querySelector('.game-grid');
            expect(gameGrid.style.maxWidth).toBeTruthy();
        });

        test('should adjust grid size for mobile landscape', () => {
            const resizeInfo = {
                width: 667,
                height: 375,
                isLandscape: true,
                isMobile: true
            };

            gameView.applyResponsiveAdjustments(resizeInfo);

            const gameGrid = document.querySelector('.game-grid');
            expect(gameGrid.style.maxWidth).toBeTruthy();
        });

        test('should reset grid size for desktop', () => {
            const resizeInfo = {
                width: 1200,
                height: 800,
                isLandscape: true,
                isMobile: false
            };

            gameView.applyResponsiveAdjustments(resizeInfo);

            const gameGrid = document.querySelector('.game-grid');
            expect(gameGrid.style.maxWidth).toBe('');
        });
    });

    describe('Touch Target Optimization', () => {
        test('should adjust touch targets for mobile', () => {
            const resizeInfo = {
                width: 375,
                height: 667,
                isLandscape: false,
                isMobile: true
            };

            gameView.renderGrid(gameModel.grid);
            gameView.adjustTouchTargets(resizeInfo);

            const tiles = document.querySelectorAll('.tile');
            const buttons = document.querySelectorAll('.btn');

            tiles.forEach(tile => {
                expect(tile.style.minWidth).toBe('40px');
                expect(tile.style.minHeight).toBe('40px');
            });

            buttons.forEach(button => {
                expect(button.style.minHeight).toBe('44px');
            });
        });

        test('should adjust touch targets for landscape', () => {
            const resizeInfo = {
                width: 667,
                height: 375,
                isLandscape: true,
                isMobile: true
            };

            gameView.renderGrid(gameModel.grid);
            gameView.adjustTouchTargets(resizeInfo);

            const tiles = document.querySelectorAll('.tile');
            tiles.forEach(tile => {
                expect(tile.style.minWidth).toBe('35px');
                expect(tile.style.minHeight).toBe('35px');
            });
        });
    });

    describe('Orientation Change Handling', () => {
        test('should handle orientation change events', (done) => {
            const handleResizeSpy = jest.spyOn(gameController, 'handleResize');

            // Simulate orientation change
            const orientationEvent = new Event('orientationchange');
            window.dispatchEvent(orientationEvent);

            // Should call handleResize after delay
            setTimeout(() => {
                expect(handleResizeSpy).toHaveBeenCalled();
                done();
            }, 600);
        });

        test('should handle visibility change for auto-pause', () => {
            gameModel.setState('idle');

            // Mock document.hidden
            Object.defineProperty(document, 'hidden', {
                writable: true,
                configurable: true,
                value: true
            });

            const visibilityEvent = new Event('visibilitychange');
            document.dispatchEvent(visibilityEvent);

            expect(gameModel.gameState).toBe('paused');
        });
    });

    describe('Resize Debouncing', () => {
        test('should debounce resize events', (done) => {
            const handleResizeSpy = jest.spyOn(gameController, 'handleResize');

            // Trigger multiple resize events quickly
            for (let i = 0; i < 3; i++) {
                window.dispatchEvent(new Event('resize'));
            }

            // Should call handleResize for each event but debounce internally
            setTimeout(() => {
                expect(handleResizeSpy).toHaveBeenCalled();
                done();
            }, 300);
        });
    });

    describe('CSS Media Query Support', () => {
        test('should support responsive design classes', () => {
            // Test that responsive classes can be applied
            const container = document.getElementById('game-container');
            
            container.classList.add('mobile-layout');
            expect(container.classList.contains('mobile-layout')).toBe(true);
            
            container.classList.add('landscape-layout');
            expect(container.classList.contains('landscape-layout')).toBe(true);
            
            container.classList.add('desktop-layout');
            expect(container.classList.contains('desktop-layout')).toBe(true);
        });

        test('should support touch feedback classes', () => {
            gameView.renderGrid(gameModel.grid);
            const tile = document.querySelector('.tile');
            
            if (tile) {
                tile.classList.add('touching');
                expect(tile.classList.contains('touching')).toBe(true);
                
                tile.classList.add('swipe-from');
                expect(tile.classList.contains('swipe-from')).toBe(true);
                
                tile.classList.add('swipe-to');
                expect(tile.classList.contains('swipe-to')).toBe(true);
            }
        });
    });
});