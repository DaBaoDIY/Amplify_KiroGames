// Tennis Match Puzzle - Error Handling and Recovery Tests

import { GameModel } from '../../js/models/GameModel.js';
import { GameView } from '../../js/views/GameView.js';
import { GameController } from '../../js/controllers/GameController.js';
import { 
    GameError, 
    PerformanceError, 
    NetworkError, 
    ErrorHandler, 
    ErrorRecovery,
    errorHandler 
} from '../../js/utils/errors.js';
import { ErrorCodes } from '../../js/utils/constants.js';
import { setupTestDOM, cleanupTestDOM } from '../setup.js';

describe('Error Handling and Recovery Tests', () => {
    let gameModel;
    let gameView;
    let gameController;
    let container;
    let testErrorHandler;

    beforeEach(() => {
        setupTestDOM();
        container = document.getElementById('game-container');
        
        gameModel = new GameModel();
        gameView = new GameView(container);
        gameController = new GameController(gameModel, gameView);
        testErrorHandler = new ErrorHandler();
    });

    afterEach(() => {
        cleanupTestDOM();
        testErrorHandler.clearLog();
    });

    describe('Error Classes', () => {
        test('should create GameError with proper properties', () => {
            const error = new GameError('Test error', ErrorCodes.INVALID_MOVE, {
                severity: 'warning',
                recoverable: true
            });
            
            expect(error.name).toBe('GameError');
            expect(error.message).toBe('Test error');
            expect(error.code).toBe(ErrorCodes.INVALID_MOVE);
            expect(error.severity).toBe('warning');
            expect(error.recoverable).toBe(true);
            expect(error.timestamp).toBeDefined();
        });

        test('should create PerformanceError', () => {
            const error = new PerformanceError('Performance issue', {
                fps: 15,
                threshold: 30
            });
            
            expect(error.name).toBe('PerformanceError');
            expect(error.code).toBe(ErrorCodes.PERFORMANCE_ERROR);
            expect(error.details.fps).toBe(15);
        });

        test('should create NetworkError', () => {
            const error = new NetworkError('Network failure', {
                url: '/api/save',
                status: 500
            });
            
            expect(error.name).toBe('NetworkError');
            expect(error.code).toBe(ErrorCodes.NETWORK_ERROR);
            expect(error.details.status).toBe(500);
        });

        test('should serialize errors to JSON', () => {
            const error = new GameError('Test error', ErrorCodes.INVALID_MOVE, {
                position: { row: 1, col: 2 }
            });
            
            const json = error.toJSON();
            
            expect(json.name).toBe('GameError');
            expect(json.message).toBe('Test error');
            expect(json.code).toBe(ErrorCodes.INVALID_MOVE);
            expect(json.details.position).toEqual({ row: 1, col: 2 });
            expect(json.timestamp).toBeDefined();
            expect(json.stack).toBeDefined();
        });
    });

    describe('Error Recovery System', () => {
        test('should register and execute recovery strategies', async () => {
            const recovery = new ErrorRecovery();
            let recoveryExecuted = false;
            
            const customStrategy = async (error, context) => {
                recoveryExecuted = true;
                return true;
            };
            
            recovery.addRecoveryStrategy('CUSTOM_ERROR', customStrategy);
            
            const error = new GameError('Custom error', 'CUSTOM_ERROR');
            const result = await recovery.attemptRecovery(error, {});
            
            expect(recoveryExecuted).toBe(true);
            expect(result).toBe(true);
        });

        test('should handle recovery failures gracefully', async () => {
            const recovery = new ErrorRecovery();
            
            const failingStrategy = async () => {
                throw new Error('Recovery failed');
            };
            
            recovery.addRecoveryStrategy('FAILING_ERROR', failingStrategy);
            
            const error = new GameError('Failing error', 'FAILING_ERROR');
            const result = await recovery.attemptRecovery(error, {});
            
            expect(result).toBe(false);
        });

        test('should respect retry limits', async () => {
            const recovery = new ErrorRecovery();
            let attemptCount = 0;
            
            const retryStrategy = async () => {
                attemptCount++;
                return false; // Always fail
            };
            
            recovery.addRecoveryStrategy('RETRY_ERROR', retryStrategy);
            recovery.maxRetries = 2;
            
            const error = new GameError('Retry error', 'RETRY_ERROR');
            const context = { test: 'context' };
            
            // First attempt
            await recovery.attemptRecovery(error, context);
            expect(attemptCount).toBe(1);
            
            // Second attempt
            await recovery.attemptRecovery(error, context);
            expect(attemptCount).toBe(2);
            
            // Third attempt should be blocked
            const result = await recovery.attemptRecovery(error, context);
            expect(attemptCount).toBe(2); // Should not increment
            expect(result).toBe(false);
        });

        test('should save and restore fallback states', () => {
            const recovery = new ErrorRecovery();
            const testState = { score: 1000, level: 5 };
            
            recovery.saveFallbackState('game-state', testState);
            const restored = recovery.restoreFallbackState('game-state');
            
            expect(restored).toEqual(testState);
            expect(restored).not.toBe(testState); // Should be a copy
        });
    });

    describe('Default Recovery Strategies', () => {
        test('should recover from invalid move errors', async () => {
            const recovery = new ErrorRecovery();
            const error = new GameError('Invalid move', ErrorCodes.INVALID_MOVE);
            
            gameModel.selectedTile = { row: 1, col: 1 };
            gameModel.setState('selecting');
            
            const result = await recovery.attemptRecovery(error, { model: gameModel });
            
            expect(result).toBe(true);
            expect(gameModel.selectedTile).toBeNull();
            expect(gameModel.gameState).toBe('idle');
        });

        test('should recover from animation errors', async () => {
            const recovery = new ErrorRecovery();
            const error = new GameError('Animation failed', ErrorCodes.ANIMATION_ERROR);
            
            // Mock view with clearAnimations method
            const mockView = {
                clearAnimations: jest.fn()
            };
            
            const result = await recovery.attemptRecovery(error, { 
                view: mockView, 
                model: gameModel 
            });
            
            expect(result).toBe(true);
            expect(mockView.clearAnimations).toHaveBeenCalled();
            expect(gameModel.gameState).toBe('idle');
        });

        test('should recover from state errors', async () => {
            const recovery = new ErrorRecovery();
            const error = new GameError('Invalid state', ErrorCodes.STATE_ERROR);
            
            gameModel.setState('invalid-state');
            gameModel.selectedTile = { row: 2, col: 3 };
            
            const result = await recovery.attemptRecovery(error, { model: gameModel });
            
            expect(result).toBe(true);
            expect(gameModel.gameState).toBe('idle');
            expect(gameModel.selectedTile).toBeNull();
        });

        test('should recover from grid errors', async () => {
            const recovery = new ErrorRecovery();
            const error = new GameError('Grid corrupted', ErrorCodes.GRID_ERROR);
            
            // Save a fallback grid
            const originalGrid = JSON.parse(JSON.stringify(gameModel.grid));
            recovery.saveFallbackState('grid', originalGrid);
            
            // Corrupt the grid
            gameModel.grid = null;
            
            const result = await recovery.attemptRecovery(error, { model: gameModel });
            
            expect(result).toBe(true);
            expect(gameModel.grid).toEqual(originalGrid);
        });

        test('should recover from performance errors', async () => {
            const recovery = new ErrorRecovery();
            const error = new PerformanceError('Low FPS detected');
            
            const mockView = {
                setLowPerformanceMode: jest.fn()
            };
            
            const result = await recovery.attemptRecovery(error, { view: mockView });
            
            expect(result).toBe(true);
            expect(mockView.setLowPerformanceMode).toHaveBeenCalledWith(true);
        });
    });

    describe('Enhanced Error Handler', () => {
        test('should handle errors and attempt recovery', async () => {
            const error = new GameError('Test error', ErrorCodes.INVALID_MOVE, {
                recoverable: true
            });
            
            gameModel.selectedTile = { row: 1, col: 1 };
            
            const recovered = await testErrorHandler.handle(error, { model: gameModel });
            
            expect(recovered).toBe(true);
            expect(gameModel.selectedTile).toBeNull();
            expect(testErrorHandler.errorLog.length).toBe(1);
            expect(testErrorHandler.errorLog[0].recovered).toBe(true);
        });

        test('should not attempt recovery for non-recoverable errors', async () => {
            const error = new GameError('Critical error', ErrorCodes.INVALID_MOVE, {
                recoverable: false
            });
            
            const recovered = await testErrorHandler.handle(error, { model: gameModel });
            
            expect(recovered).toBe(false);
            expect(testErrorHandler.errorLog[0].recovered).toBe(false);
        });

        test('should track error statistics', async () => {
            // Generate some errors
            await testErrorHandler.handle(new GameError('Error 1', ErrorCodes.INVALID_MOVE));
            await testErrorHandler.handle(new PerformanceError('Error 2'));
            await testErrorHandler.handle(new GameError('Error 3', ErrorCodes.ANIMATION_ERROR));
            
            const stats = testErrorHandler.getErrorStats();
            
            expect(stats.totalErrors).toBe(3);
            expect(stats.errorsByType.GameError).toBe(2);
            expect(stats.errorsByType.PerformanceError).toBe(1);
            expect(stats.recoveryRate).toBeGreaterThanOrEqual(0);
        });

        test('should emit error events', async () => {
            let eventEmitted = false;
            let eventDetail = null;
            
            window.addEventListener('game-error', (event) => {
                eventEmitted = true;
                eventDetail = event.detail;
            });
            
            const error = new GameError('Test error', ErrorCodes.INVALID_MOVE);
            await testErrorHandler.handle(error, { test: 'context' });
            
            expect(eventEmitted).toBe(true);
            expect(eventDetail.error).toBe(error);
            expect(eventDetail.context.test).toBe('context');
        });

        test('should show user feedback for different error types', async () => {
            let feedbackEvents = [];
            
            window.addEventListener('user-feedback', (event) => {
                feedbackEvents.push(event.detail);
            });
            
            // Test different error types
            await testErrorHandler.handle(new GameError('Invalid move', ErrorCodes.INVALID_MOVE));
            await testErrorHandler.handle(new GameError('Animation error', ErrorCodes.ANIMATION_ERROR));
            await testErrorHandler.handle(new PerformanceError('Performance issue'));
            
            expect(feedbackEvents.length).toBe(3);
            expect(feedbackEvents[0].message).toBe('无效移动');
            expect(feedbackEvents[1].message).toBe('动画错误');
            expect(feedbackEvents[2].message).toBe('性能问题检测到');
        });
    });

    describe('Function Wrapping', () => {
        test('should wrap functions with error handling', async () => {
            const originalFunction = (x, y) => {
                if (x < 0) throw new GameError('Negative input', ErrorCodes.INVALID_INPUT);
                return x + y;
            };
            
            const wrappedFunction = testErrorHandler.wrap(originalFunction, { 
                model: gameModel 
            });
            
            // Should work normally for valid input
            const result1 = await wrappedFunction(5, 3);
            expect(result1).toBe(8);
            
            // Should handle errors and attempt recovery
            const result2 = await wrappedFunction(-1, 3);
            expect(result2).toBe(2); // Should retry after recovery
            
            expect(testErrorHandler.errorLog.length).toBe(1);
        });

        test('should wrap async functions with error handling', async () => {
            const originalAsyncFunction = async (value) => {
                if (value === 'error') {
                    throw new GameError('Async error', ErrorCodes.INVALID_INPUT);
                }
                return `processed: ${value}`;
            };
            
            const wrappedFunction = testErrorHandler.wrapAsync(originalAsyncFunction, {
                model: gameModel
            });
            
            // Should work normally
            const result1 = await wrappedFunction('test');
            expect(result1).toBe('processed: test');
            
            // Should handle errors
            const result2 = await wrappedFunction('error');
            expect(result2).toBe('processed: error'); // Should retry after recovery
        });
    });

    describe('Error Log Management', () => {
        test('should maintain error log with size limit', async () => {
            testErrorHandler.maxLogSize = 5;
            
            // Generate more errors than the limit
            for (let i = 0; i < 10; i++) {
                await testErrorHandler.handle(new GameError(`Error ${i}`, ErrorCodes.INVALID_MOVE));
            }
            
            expect(testErrorHandler.errorLog.length).toBe(5);
            
            // Should contain the most recent errors
            const lastError = testErrorHandler.errorLog[4];
            expect(lastError.error.message).toBe('Error 9');
        });

        test('should provide recent errors for debugging', async () => {
            // Generate some errors
            for (let i = 0; i < 5; i++) {
                await testErrorHandler.handle(new GameError(`Error ${i}`, ErrorCodes.INVALID_MOVE));
            }
            
            const recentErrors = testErrorHandler.getRecentErrors(3);
            
            expect(recentErrors.length).toBe(3);
            expect(recentErrors[2].error.message).toBe('Error 4');
        });

        test('should clear error log and reset metrics', () => {
            testErrorHandler.performanceMetrics.errorCount = 10;
            testErrorHandler.performanceMetrics.recoveryCount = 5;
            testErrorHandler.errorLog.push({ test: 'error' });
            
            testErrorHandler.clearLog();
            
            expect(testErrorHandler.errorLog.length).toBe(0);
            expect(testErrorHandler.performanceMetrics.errorCount).toBe(0);
            expect(testErrorHandler.performanceMetrics.recoveryCount).toBe(0);
        });
    });

    describe('Integration with Game Components', () => {
        test('should handle model errors in game context', async () => {
            // Simulate model error
            const originalGetTile = gameModel.getTile;
            gameModel.getTile = () => {
                throw new GameError('Grid access error', ErrorCodes.GRID_ERROR);
            };
            
            const recovered = await errorHandler.handle(
                new GameError('Grid access error', ErrorCodes.GRID_ERROR),
                { model: gameModel }
            );
            
            expect(recovered).toBe(true);
            
            // Restore original method
            gameModel.getTile = originalGetTile;
        });

        test('should handle view errors in game context', async () => {
            // Mock view error
            const mockError = new GameError('Render failed', ErrorCodes.RENDER_FAILED);
            
            const recovered = await errorHandler.handle(mockError, {
                view: gameView,
                model: gameModel
            });
            
            // Should attempt recovery even if specific strategy not implemented
            expect(typeof recovered).toBe('boolean');
        });

        test('should handle controller errors in game context', async () => {
            // Simulate controller error during tile click
            const originalHandleTileClick = gameController.handleTileClick;
            gameController.handleTileClick = () => {
                throw new GameError('Input processing failed', ErrorCodes.INPUT_PROCESSING_FAILED);
            };
            
            try {
                const wrappedHandler = errorHandler.wrap(
                    gameController.handleTileClick.bind(gameController),
                    { model: gameModel, view: gameView }
                );
                
                await wrappedHandler({ row: 0, col: 0 });
                
                // Should have logged the error
                expect(errorHandler.getRecentErrors(1).length).toBeGreaterThan(0);
            } finally {
                // Restore original method
                gameController.handleTileClick = originalHandleTileClick;
            }
        });
    });

    describe('Error Prevention', () => {
        test('should validate inputs to prevent errors', () => {
            // Test position validation
            expect(() => {
                gameModel.getTile(-1, 0);
            }).toThrow();
            
            expect(() => {
                gameModel.getTile(0, -1);
            }).toThrow();
            
            expect(() => {
                gameModel.getTile(10, 0);
            }).toThrow();
        });

        test('should handle edge cases gracefully', () => {
            // Test empty grid handling
            gameModel.grid = [];
            
            expect(() => {
                gameModel.validateGrid();
            }).not.toThrow();
            
            // Test null/undefined handling
            expect(() => {
                gameModel.setTile(null, null, 'tennis-ball');
            }).toThrow();
        });
    });
});