// Tennis Match Puzzle - Error Handling Tests

import { GameError, GameErrors, ErrorHandler, errorHandler } from '../../js/utils/errors.js';
import { ErrorCodes } from '../../js/utils/constants.js';
import { mockConsole } from '../setup.js';

describe('Error Handling', () => {
    let originalConsole;

    beforeEach(() => {
        originalConsole = console;
        console = mockConsole();
    });

    afterEach(() => {
        console = originalConsole;
        errorHandler.clearLog();
    });

    describe('GameError', () => {
        test('should create error with message and code', () => {
            const error = new GameError('Test error', ErrorCodes.INVALID_MOVE);
            
            expect(error.message).toBe('Test error');
            expect(error.code).toBe(ErrorCodes.INVALID_MOVE);
            expect(error.name).toBe('GameError');
            expect(error.details).toBeNull();
            expect(error.timestamp).toBeDefined();
        });

        test('should create error with details', () => {
            const details = { from: { row: 0, col: 0 }, to: { row: 0, col: 1 } };
            const error = new GameError('Invalid move', ErrorCodes.INVALID_MOVE, details);
            
            expect(error.details).toEqual(details);
        });

        test('should convert to JSON correctly', () => {
            const error = new GameError('Test error', ErrorCodes.INVALID_MOVE, { test: true });
            const json = error.toJSON();
            
            expect(json.name).toBe('GameError');
            expect(json.message).toBe('Test error');
            expect(json.code).toBe(ErrorCodes.INVALID_MOVE);
            expect(json.details).toEqual({ test: true });
            expect(json.timestamp).toBeDefined();
            expect(json.stack).toBeDefined();
        });
    });

    describe('GameErrors factory', () => {
        test('should create invalid move error', () => {
            const from = { row: 0, col: 0 };
            const to = { row: 0, col: 2 };
            const error = GameErrors.invalidMove(from, to, 'Not adjacent');
            
            expect(error).toBeInstanceOf(GameError);
            expect(error.code).toBe(ErrorCodes.INVALID_MOVE);
            expect(error.message).toContain('Invalid move');
            expect(error.details.from).toEqual(from);
            expect(error.details.to).toEqual(to);
            expect(error.details.reason).toBe('Not adjacent');
        });

        test('should create invalid position error', () => {
            const position = { row: -1, col: 0 };
            const error = GameErrors.invalidPosition(position, 'Out of bounds');
            
            expect(error).toBeInstanceOf(GameError);
            expect(error.code).toBe(ErrorCodes.INVALID_POSITION);
            expect(error.message).toContain('Invalid position');
            expect(error.details.position).toEqual(position);
            expect(error.details.reason).toBe('Out of bounds');
        });

        test('should create animation error', () => {
            const error = GameErrors.animationError('swap', { duration: 300 });
            
            expect(error).toBeInstanceOf(GameError);
            expect(error.code).toBe(ErrorCodes.ANIMATION_ERROR);
            expect(error.message).toContain('Animation error in swap');
            expect(error.details.animationType).toBe('swap');
            expect(error.details.details).toEqual({ duration: 300 });
        });

        test('should create state error', () => {
            const error = GameErrors.stateError('swapping', 'idle', 'handleClick');
            
            expect(error).toBeInstanceOf(GameError);
            expect(error.code).toBe(ErrorCodes.STATE_ERROR);
            expect(error.message).toContain('Invalid state for operation');
            expect(error.details.currentState).toBe('swapping');
            expect(error.details.expectedState).toBe('idle');
            expect(error.details.operation).toBe('handleClick');
        });

        test('should create grid error', () => {
            const gridState = { width: 8, height: 8 };
            const error = GameErrors.gridError('Grid initialization failed', gridState);
            
            expect(error).toBeInstanceOf(GameError);
            expect(error.code).toBe(ErrorCodes.GRID_ERROR);
            expect(error.message).toContain('Grid error');
            expect(error.details.reason).toBe('Grid initialization failed');
            expect(error.details.gridState).toEqual(gridState);
        });
    });

    describe('ErrorHandler', () => {
        let handler;

        beforeEach(() => {
            handler = new ErrorHandler();
        });

        test('should handle GameError correctly', () => {
            const error = GameErrors.invalidMove({ row: 0, col: 0 }, { row: 0, col: 2 });
            const context = { controller: 'test' };
            
            handler.handle(error, context);
            
            const recentErrors = handler.getRecentErrors(1);
            expect(recentErrors).toHaveLength(1);
            expect(recentErrors[0].error.code).toBe(ErrorCodes.INVALID_MOVE);
            expect(recentErrors[0].context).toEqual(context);
        });

        test('should handle generic JavaScript error', () => {
            const error = new Error('Generic error');
            const context = { view: 'test' };
            
            handler.handle(error, context);
            
            const recentErrors = handler.getRecentErrors(1);
            expect(recentErrors).toHaveLength(1);
            expect(recentErrors[0].error.name).toBe('Error');
            expect(recentErrors[0].error.message).toBe('Generic error');
        });

        test('should maintain error log with size limit', () => {
            const handler = new ErrorHandler();
            handler.maxLogSize = 3;
            
            // Add more errors than the limit
            for (let i = 0; i < 5; i++) {
                handler.handle(new Error(`Error ${i}`));
            }
            
            const errors = handler.getRecentErrors();
            expect(errors).toHaveLength(3);
            expect(errors[0].error.message).toBe('Error 2'); // Oldest kept
            expect(errors[2].error.message).toBe('Error 4'); // Newest
        });

        test('should get recent errors with specified count', () => {
            for (let i = 0; i < 10; i++) {
                handler.handle(new Error(`Error ${i}`));
            }
            
            const recentErrors = handler.getRecentErrors(3);
            expect(recentErrors).toHaveLength(3);
            expect(recentErrors[2].error.message).toBe('Error 9');
        });

        test('should clear error log', () => {
            handler.handle(new Error('Test error'));
            expect(handler.getRecentErrors()).toHaveLength(1);
            
            handler.clearLog();
            expect(handler.getRecentErrors()).toHaveLength(0);
        });

        test('should handle errors in event callbacks gracefully', () => {
            const mockModel = {
                listeners: new Map(),
                on: function(event, callback) {
                    if (!this.listeners.has(event)) {
                        this.listeners.set(event, []);
                    }
                    this.listeners.get(event).push(callback);
                },
                emit: function(event, data) {
                    if (this.listeners.has(event)) {
                        this.listeners.get(event).forEach(callback => {
                            try {
                                callback(data);
                            } catch (error) {
                                handler.handle(error, { event, data });
                            }
                        });
                    }
                }
            };

            // Add a callback that throws an error
            mockModel.on('test-event', () => {
                throw new Error('Callback error');
            });

            // Emit event should not throw, but should log error
            expect(() => {
                mockModel.emit('test-event', { test: true });
            }).not.toThrow();

            const errors = handler.getRecentErrors(1);
            expect(errors).toHaveLength(1);
            expect(errors[0].error.message).toBe('Callback error');
        });
    });

    describe('Global error handler instance', () => {
        test('should be available as singleton', () => {
            expect(errorHandler).toBeInstanceOf(ErrorHandler);
        });

        test('should handle errors consistently', () => {
            const error = new Error('Test error');
            errorHandler.handle(error);
            
            const errors = errorHandler.getRecentErrors(1);
            expect(errors).toHaveLength(1);
            expect(errors[0].error.message).toBe('Test error');
        });
    });
});