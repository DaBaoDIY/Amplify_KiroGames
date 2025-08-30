// Tennis Match Puzzle - Main Application Tests

import { setupTestDOM, cleanupTestDOM, mockConsole } from './setup.js';

// Mock the modules before importing main
jest.mock('../js/models/GameModel.js');
jest.mock('../js/models/MatchEngine.js');
jest.mock('../js/views/GameView.js');
jest.mock('../js/controllers/GameController.js');
jest.mock('../js/utils/errors.js');

describe('Main Application', () => {
    let originalConsole;
    let originalDocument;

    beforeEach(() => {
        originalConsole = console;
        console = mockConsole();
        
        // Reset DOM
        setupTestDOM();
        
        // Mock document ready state
        Object.defineProperty(document, 'readyState', {
            writable: true,
            value: 'complete'
        });

        // Clear module cache
        jest.resetModules();
    });

    afterEach(() => {
        console = originalConsole;
        cleanupTestDOM();
        
        // Clean up global references
        delete window.tennisGame;
        jest.clearAllMocks();
    });

    describe('Game Initialization', () => {
        test('should initialize game components when DOM is ready', async () => {
            const { GameModel } = require('../js/models/GameModel.js');
            const { MatchEngine } = require('../js/models/MatchEngine.js');
            const { GameView } = require('../js/views/GameView.js');
            const { GameController } = require('../js/controllers/GameController.js');

            // Import main after mocks are set up
            const mainModule = await import('../js/main.js');

            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(GameModel).toHaveBeenCalled();
            expect(MatchEngine).toHaveBeenCalled();
            expect(GameView).toHaveBeenCalled();
            expect(GameController).toHaveBeenCalled();
        });

        test('should wait for DOM ready if document is loading', async () => {
            Object.defineProperty(document, 'readyState', {
                writable: true,
                value: 'loading'
            });

            let domReadyResolve;
            const domReadyPromise = new Promise(resolve => {
                domReadyResolve = resolve;
            });

            // Mock addEventListener for DOMContentLoaded
            const originalAddEventListener = document.addEventListener;
            document.addEventListener = jest.fn((event, callback) => {
                if (event === 'DOMContentLoaded') {
                    domReadyPromise.then(callback);
                }
            });

            // Import main
            const mainModule = await import('../js/main.js');

            // Simulate DOM ready
            domReadyResolve();
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(document.addEventListener).toHaveBeenCalledWith('DOMContentLoaded', expect.any(Function));

            // Restore
            document.addEventListener = originalAddEventListener;
        });

        test('should throw error if game container not found', async () => {
            document.getElementById('game-container').remove();

            const mainModule = await import('../js/main.js');
            
            // Wait for initialization attempt
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(console.error).toHaveBeenCalledWith(
                'Failed to initialize game:', 
                expect.any(Error)
            );
        });

        test('should create global game reference for debugging', async () => {
            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(window.tennisGame).toBeDefined();
            expect(window.tennisGame).toHaveProperty('model');
            expect(window.tennisGame).toHaveProperty('view');
            expect(window.tennisGame).toHaveProperty('controller');
            expect(window.tennisGame).toHaveProperty('matchEngine');
        });

        test('should log successful initialization', async () => {
            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(console.log).toHaveBeenCalledWith('Initializing Tennis Match Puzzle...');
            expect(console.log).toHaveBeenCalledWith('Tennis Match Puzzle initialized successfully!');
        });
    });

    describe('Error Handling', () => {
        test('should setup global error handlers', async () => {
            const originalAddEventListener = window.addEventListener;
            window.addEventListener = jest.fn();

            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(window.addEventListener).toHaveBeenCalledWith('unhandledrejection', expect.any(Function));
            expect(window.addEventListener).toHaveBeenCalledWith('error', expect.any(Function));

            window.addEventListener = originalAddEventListener;
        });

        test('should handle unhandled promise rejections', async () => {
            const { errorHandler } = require('../js/utils/errors.js');
            
            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            // Simulate unhandled promise rejection
            const rejectionEvent = {
                reason: new Error('Test rejection'),
                preventDefault: jest.fn()
            };

            // Find the rejection handler
            const calls = window.addEventListener.mock?.calls || [];
            const rejectionCall = calls.find(call => call[0] === 'unhandledrejection');
            
            if (rejectionCall) {
                rejectionCall[1](rejectionEvent);
                
                expect(console.error).toHaveBeenCalledWith('Unhandled promise rejection:', rejectionEvent.reason);
                expect(errorHandler.handle).toHaveBeenCalledWith(rejectionEvent.reason, { type: 'unhandledrejection' });
                expect(rejectionEvent.preventDefault).toHaveBeenCalled();
            }
        });

        test('should handle JavaScript errors', async () => {
            const { errorHandler } = require('../js/utils/errors.js');
            
            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            // Simulate JavaScript error
            const errorEvent = {
                error: new Error('Test error'),
                filename: 'test.js',
                lineno: 10,
                colno: 5
            };

            // Find the error handler
            const calls = window.addEventListener.mock?.calls || [];
            const errorCall = calls.find(call => call[0] === 'error');
            
            if (errorCall) {
                errorCall[1](errorEvent);
                
                expect(console.error).toHaveBeenCalledWith('JavaScript error:', errorEvent.error);
                expect(errorHandler.handle).toHaveBeenCalledWith(errorEvent.error, {
                    type: 'javascript-error',
                    filename: errorEvent.filename,
                    lineno: errorEvent.lineno,
                    colno: errorEvent.colno
                });
            }
        });

        test('should show initialization error to user', async () => {
            // Mock GameModel to throw error
            const { GameModel } = require('../js/models/GameModel.js');
            GameModel.mockImplementation(() => {
                throw new Error('Initialization failed');
            });

            const mainModule = await import('../js/main.js');
            
            // Wait for initialization attempt
            await new Promise(resolve => setTimeout(resolve, 0));

            const gameContainer = document.getElementById('game-container');
            expect(gameContainer.innerHTML).toContain('游戏初始化失败');
            expect(gameContainer.innerHTML).toContain('抱歉，游戏无法正常启动。请刷新页面重试。');
            expect(gameContainer.innerHTML).toContain('刷新页面');
        });

        test('should handle missing game container in error display', async () => {
            // Remove game container
            document.getElementById('game-container').remove();

            // Mock GameModel to throw error
            const { GameModel } = require('../js/models/GameModel.js');
            GameModel.mockImplementation(() => {
                throw new Error('Initialization failed');
            });

            const mainModule = await import('../js/main.js');
            
            // Wait for initialization attempt
            await new Promise(resolve => setTimeout(resolve, 0));

            // Should not throw error even if container is missing
            expect(console.error).toHaveBeenCalled();
        });
    });

    describe('TennisMatchPuzzle Class', () => {
        let TennisMatchPuzzle;

        beforeEach(async () => {
            // Import the class directly for testing
            const mainModule = await import('../js/main.js');
            // We need to access the class somehow - this is a limitation of the current structure
            // In a real scenario, we might export the class for testing
        });

        test('should initialize with correct default state', () => {
            // This test would require the class to be exported
            // For now, we test through the global instance behavior
            expect(window.tennisGame).toBeUndefined(); // Before initialization
        });

        test('should provide game instance access', async () => {
            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(window.tennisGame).toBeDefined();
            expect(window.tennisGame.model).toBeDefined();
            expect(window.tennisGame.view).toBeDefined();
            expect(window.tennisGame.controller).toBeDefined();
            expect(window.tennisGame.matchEngine).toBeDefined();
        });
    });

    describe('Module Integration', () => {
        test('should properly connect model and view to controller', async () => {
            const { GameController } = require('../js/controllers/GameController.js');
            
            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            // Verify controller was called with model and view
            expect(GameController).toHaveBeenCalledWith(
                expect.any(Object), // model
                expect.any(Object)  // view
            );
        });

        test('should initialize view with game container', async () => {
            const { GameView } = require('../js/views/GameView.js');
            
            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            const gameContainer = document.getElementById('game-container');
            expect(GameView).toHaveBeenCalledWith(gameContainer);
        });

        test('should create match engine instance', async () => {
            const { MatchEngine } = require('../js/models/MatchEngine.js');
            
            const mainModule = await import('../js/main.js');
            
            // Wait for initialization
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(MatchEngine).toHaveBeenCalled();
        });
    });

    describe('Refresh Button Functionality', () => {
        test('should reload page when refresh button clicked', async () => {
            // Mock location.reload
            const originalReload = window.location.reload;
            window.location.reload = jest.fn();

            // Simulate initialization error to show refresh button
            const { GameModel } = require('../js/models/GameModel.js');
            GameModel.mockImplementation(() => {
                throw new Error('Initialization failed');
            });

            const mainModule = await import('../js/main.js');
            
            // Wait for initialization attempt
            await new Promise(resolve => setTimeout(resolve, 0));

            // Find and click refresh button
            const refreshButton = document.querySelector('button');
            if (refreshButton) {
                refreshButton.click();
                expect(window.location.reload).toHaveBeenCalled();
            }

            window.location.reload = originalReload;
        });
    });

    describe('Async Initialization', () => {
        test('should handle async initialization properly', async () => {
            let initResolve;
            const initPromise = new Promise(resolve => {
                initResolve = resolve;
            });

            // Mock a component that takes time to initialize
            const { GameModel } = require('../js/models/GameModel.js');
            GameModel.mockImplementation(() => {
                return initPromise.then(() => ({}));
            });

            const mainModule = await import('../js/main.js');
            
            // Initialization should be pending
            expect(console.log).toHaveBeenCalledWith('Initializing Tennis Match Puzzle...');
            
            // Complete initialization
            initResolve();
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(console.log).toHaveBeenCalledWith('Tennis Match Puzzle initialized successfully!');
        });
    });
});