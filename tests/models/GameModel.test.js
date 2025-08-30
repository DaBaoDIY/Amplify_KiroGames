// Tennis Match Puzzle - GameModel Tests

import { GameModel } from '../../js/models/GameModel.js';
import { GameConfig, GameState, TileType, ALL_TILE_TYPES } from '../../js/utils/constants.js';
import { GameErrors } from '../../js/utils/errors.js';
import { mockLocalStorage } from '../setup.js';

describe('GameModel', () => {
    let gameModel;
    let mockStorage;

    beforeEach(() => {
        mockStorage = mockLocalStorage();
        Object.defineProperty(window, 'localStorage', {
            value: mockStorage,
            writable: true
        });
        
        gameModel = new GameModel();
    });

    afterEach(() => {
        gameModel = null;
    });

    describe('Initialization', () => {
        test('should initialize with default dimensions', () => {
            expect(gameModel.width).toBe(GameConfig.GRID_WIDTH);
            expect(gameModel.height).toBe(GameConfig.GRID_HEIGHT);
        });

        test('should initialize with custom dimensions', () => {
            const customModel = new GameModel(6, 6);
            expect(customModel.width).toBe(6);
            expect(customModel.height).toBe(6);
        });

        test('should initialize with default game state', () => {
            expect(gameModel.score).toBe(0);
            expect(gameModel.level).toBe(1);
            expect(gameModel.moves).toBe(0);
            expect(gameModel.gameState).toBe(GameState.IDLE);
            expect(gameModel.selectedTile).toBeNull();
            expect(gameModel.combo).toBe(0);
        });

        test('should initialize grid with correct dimensions', () => {
            expect(gameModel.grid).toHaveLength(GameConfig.GRID_HEIGHT);
            expect(gameModel.grid[0]).toHaveLength(GameConfig.GRID_WIDTH);
        });

        test('should initialize grid with valid tile types', () => {
            for (let row = 0; row < gameModel.height; row++) {
                for (let col = 0; col < gameModel.width; col++) {
                    expect(ALL_TILE_TYPES).toContain(gameModel.grid[row][col]);
                }
            }
        });

        test('should load high score from localStorage', () => {
            mockStorage.setItem('tennis-puzzle-high-score', '1500');
            const model = new GameModel();
            expect(model.highScore).toBe(1500);
        });

        test('should handle missing high score in localStorage', () => {
            expect(gameModel.highScore).toBe(0);
        });

        test('should handle invalid high score in localStorage', () => {
            mockStorage.setItem('tennis-puzzle-high-score', 'invalid');
            const model = new GameModel();
            expect(model.highScore).toBe(0);
        });

        test('should handle NaN high score values', () => {
            // Test various values that could result in NaN
            const nanValues = ['NaN', 'undefined', 'null', '', '   ', 'abc', 'hello', 'true', 'false'];
            
            nanValues.forEach(value => {
                mockStorage.setItem('tennis-puzzle-high-score', value);
                const model = new GameModel();
                expect(model.highScore).toBe(0);
            });
        });

        test('should handle edge case numeric strings', () => {
            // Test edge cases that should parse correctly
            const validCases = [
                { input: '0', expected: 0 },
                { input: '123', expected: 123 },
                { input: '  456  ', expected: 456 }, // whitespace should be handled by parseInt
                { input: '789.123', expected: 789 }, // parseInt stops at decimal
                { input: '1e3', expected: 1 }, // parseInt stops at 'e'
                { input: '123abc', expected: 123 }, // parseInt stops at first non-digit
                { input: 'abc123', expected: 0 }, // parseInt returns NaN, should become 0
                { input: 'Infinity', expected: 0 }, // parseInt returns NaN, should become 0
                { input: '-Infinity', expected: 0 }, // parseInt returns NaN, should become 0
            ];
            
            validCases.forEach(({ input, expected }) => {
                mockStorage.setItem('tennis-puzzle-high-score', input);
                const model = new GameModel();
                expect(model.highScore).toBe(expected);
            });
        });

        test('should handle negative numbers correctly', () => {
            mockStorage.setItem('tennis-puzzle-high-score', '-100');
            const model = new GameModel();
            expect(model.highScore).toBe(-100); // parseInt handles negative numbers
        });

        test('should handle very large numbers', () => {
            const largeNumber = '999999999999999';
            mockStorage.setItem('tennis-puzzle-high-score', largeNumber);
            const model = new GameModel();
            expect(model.highScore).toBe(parseInt(largeNumber, 10));
        });

        test('should initialize enhanced game features', () => {
            expect(gameModel.targetScore).toBe(GameConfig.LEVEL_TARGET_SCORES[1] || 1000);
            expect(gameModel.timeRemaining).toBe(GameConfig.LEVEL_TIME_LIMIT);
            expect(gameModel.gameTimer).toBeNull();
            expect(gameModel.isPaused).toBe(false);
            expect(gameModel.pausedTime).toBe(0);
            expect(gameModel.gameStartTime).toBeNull();
        });

        test('should initialize settings with defaults', () => {
            expect(gameModel.settings).toBeDefined();
            expect(gameModel.settings.soundEnabled).toBe(true);
            expect(gameModel.settings.musicEnabled).toBe(true);
            expect(gameModel.settings.difficulty).toBe('normal');
            expect(gameModel.settings.showHints).toBe(true);
            expect(gameModel.settings.animationSpeed).toBe('normal');
        });

        test('should load settings from localStorage', () => {
            const customSettings = {
                soundEnabled: false,
                musicEnabled: false,
                difficulty: 'hard',
                showHints: false,
                animationSpeed: 'fast'
            };
            mockStorage.setItem('tennis-puzzle-settings', JSON.stringify(customSettings));
            
            const model = new GameModel();
            expect(model.settings.soundEnabled).toBe(false);
            expect(model.settings.musicEnabled).toBe(false);
            expect(model.settings.difficulty).toBe('hard');
            expect(model.settings.showHints).toBe(false);
            expect(model.settings.animationSpeed).toBe('fast');
        });

        test('should handle invalid settings in localStorage', () => {
            mockStorage.setItem('tennis-puzzle-settings', 'invalid-json');
            
            const model = new GameModel();
            expect(model.settings.soundEnabled).toBe(true);
            expect(model.settings.musicEnabled).toBe(true);
            expect(model.settings.difficulty).toBe('normal');
        });

        test('should merge partial settings with defaults', () => {
            const partialSettings = {
                soundEnabled: false,
                difficulty: 'easy'
            };
            mockStorage.setItem('tennis-puzzle-settings', JSON.stringify(partialSettings));
            
            const model = new GameModel();
            expect(model.settings.soundEnabled).toBe(false);
            expect(model.settings.difficulty).toBe('easy');
            expect(model.settings.musicEnabled).toBe(true); // Should use default
            expect(model.settings.showHints).toBe(true); // Should use default
        });
    });

    describe('Grid Management', () => {
        test('should generate random tiles', () => {
            const tile = gameModel.generateRandomTile();
            expect(ALL_TILE_TYPES).toContain(tile);
        });

        test('should generate different tiles over multiple calls', () => {
            const tiles = new Set();
            for (let i = 0; i < 50; i++) {
                tiles.add(gameModel.generateRandomTile());
            }
            expect(tiles.size).toBeGreaterThan(1);
        });

        test('should remove initial matches from grid', () => {
            // This is tested indirectly by checking that no matches exist after initialization
            const hasInitialMatches = gameModel.hasMatchAt(0, 0) || 
                                    gameModel.hasMatchAt(1, 1) || 
                                    gameModel.hasMatchAt(2, 2);
            
            // Grid should be designed to avoid initial matches
            expect(hasInitialMatches).toBe(false);
        });

        test('should detect matches at position correctly', () => {
            // Create a grid with known matches
            gameModel.grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'racket'],
                ['racket', 'trophy', 'court', 'shoes'],
                ['net', 'shoes', 'trophy', 'court'],
                ['tennis-ball', 'racket', 'net', 'shoes']
            ];

            expect(gameModel.hasMatchAt(0, 0)).toBe(true);
            expect(gameModel.hasMatchAt(0, 1)).toBe(true);
            expect(gameModel.hasMatchAt(0, 2)).toBe(true);
            expect(gameModel.hasMatchAt(1, 0)).toBe(false);
        });
    });

    describe('Tile Operations', () => {
        test('should get tile at valid position', () => {
            const tile = gameModel.getTile(0, 0);
            expect(ALL_TILE_TYPES).toContain(tile);
        });

        test('should throw error for invalid position in getTile', () => {
            expect(() => gameModel.getTile(-1, 0)).toThrow();
            expect(() => gameModel.getTile(0, -1)).toThrow();
            expect(() => gameModel.getTile(8, 0)).toThrow();
            expect(() => gameModel.getTile(0, 8)).toThrow();
        });

        test('should set tile at valid position', () => {
            gameModel.setTile(0, 0, TileType.TENNIS_BALL);
            expect(gameModel.getTile(0, 0)).toBe(TileType.TENNIS_BALL);
        });

        test('should throw error for invalid position in setTile', () => {
            expect(() => gameModel.setTile(-1, 0, TileType.TENNIS_BALL)).toThrow();
            expect(() => gameModel.setTile(0, -1, TileType.TENNIS_BALL)).toThrow();
            expect(() => gameModel.setTile(8, 0, TileType.TENNIS_BALL)).toThrow();
            expect(() => gameModel.setTile(0, 8, TileType.TENNIS_BALL)).toThrow();
        });

        test('should emit tile-changed event when setting tile', () => {
            const mockCallback = jest.fn();
            gameModel.on('tile-changed', mockCallback);

            const oldTile = gameModel.getTile(0, 0);
            gameModel.setTile(0, 0, TileType.RACKET);

            expect(mockCallback).toHaveBeenCalledWith({
                position: { row: 0, col: 0 },
                oldTile,
                newTile: TileType.RACKET
            });
        });
    });

    describe('Position Validation', () => {
        test('should validate correct positions', () => {
            expect(gameModel.isValidPosition(0, 0)).toBe(true);
            expect(gameModel.isValidPosition(7, 7)).toBe(true);
            expect(gameModel.isValidPosition(3, 4)).toBe(true);
        });

        test('should reject invalid positions', () => {
            expect(gameModel.isValidPosition(-1, 0)).toBe(false);
            expect(gameModel.isValidPosition(0, -1)).toBe(false);
            expect(gameModel.isValidPosition(8, 0)).toBe(false);
            expect(gameModel.isValidPosition(0, 8)).toBe(false);
            expect(gameModel.isValidPosition(8, 8)).toBe(false);
        });

        test('should check adjacency correctly', () => {
            const pos1 = { row: 2, col: 3 };
            
            // Adjacent positions
            expect(gameModel.areAdjacent(pos1, { row: 1, col: 3 })).toBe(true); // Up
            expect(gameModel.areAdjacent(pos1, { row: 3, col: 3 })).toBe(true); // Down
            expect(gameModel.areAdjacent(pos1, { row: 2, col: 2 })).toBe(true); // Left
            expect(gameModel.areAdjacent(pos1, { row: 2, col: 4 })).toBe(true); // Right
            
            // Non-adjacent positions
            expect(gameModel.areAdjacent(pos1, { row: 1, col: 2 })).toBe(false); // Diagonal
            expect(gameModel.areAdjacent(pos1, { row: 0, col: 3 })).toBe(false); // Too far
            expect(gameModel.areAdjacent(pos1, { row: 2, col: 3 })).toBe(false); // Same position
        });
    });

    describe('Game State Management', () => {
        test('should set game state and emit event', () => {
            const mockCallback = jest.fn();
            gameModel.on('state-changed', mockCallback);

            gameModel.setState(GameState.SELECTING);

            expect(gameModel.gameState).toBe(GameState.SELECTING);
            expect(mockCallback).toHaveBeenCalledWith({
                oldState: GameState.IDLE,
                newState: GameState.SELECTING
            });
        });

        test('should handle multiple state changes', () => {
            const states = [GameState.SELECTING, GameState.SWAPPING, GameState.MATCHING, GameState.IDLE];
            
            states.forEach(state => {
                gameModel.setState(state);
                expect(gameModel.gameState).toBe(state);
            });
        });
    });

    describe('Score Management', () => {
        test('should add score correctly', () => {
            const mockCallback = jest.fn();
            gameModel.on('score-updated', mockCallback);

            gameModel.addScore(100);

            expect(gameModel.score).toBe(100);
            expect(mockCallback).toHaveBeenCalledWith({
                score: 100,
                highScore: 100
            });
        });

        test('should update high score when exceeded', () => {
            gameModel.highScore = 500;
            gameModel.addScore(600);

            expect(gameModel.score).toBe(600);
            expect(gameModel.highScore).toBe(600);
        });

        test('should not update high score when not exceeded', () => {
            gameModel.highScore = 1000;
            gameModel.addScore(500);

            expect(gameModel.score).toBe(500);
            expect(gameModel.highScore).toBe(1000);
        });

        test('should save high score to localStorage', () => {
            gameModel.addScore(1500);
            expect(mockStorage.setItem).toHaveBeenCalledWith('tennis-puzzle-high-score', '1500');
        });

        test('should handle localStorage save errors gracefully', () => {
            mockStorage.setItem.mockImplementation(() => {
                throw new Error('Storage error');
            });

            expect(() => gameModel.addScore(100)).not.toThrow();
        });
    });

    describe('Combo Management', () => {
        test('should reset combo', () => {
            const mockCallback = jest.fn();
            gameModel.on('combo-reset', mockCallback);

            gameModel.combo = 5;
            gameModel.resetCombo();

            expect(gameModel.combo).toBe(0);
            expect(mockCallback).toHaveBeenCalled();
        });

        test('should increment combo', () => {
            const mockCallback = jest.fn();
            gameModel.on('combo-updated', mockCallback);

            gameModel.incrementCombo();

            expect(gameModel.combo).toBe(1);
            expect(mockCallback).toHaveBeenCalledWith({ combo: 1 });
        });

        test('should handle multiple combo increments', () => {
            for (let i = 1; i <= 5; i++) {
                gameModel.incrementCombo();
                expect(gameModel.combo).toBe(i);
            }
        });
    });

    describe('Settings Management', () => {
        test('should save settings to localStorage', () => {
            gameModel.settings.soundEnabled = false;
            gameModel.settings.difficulty = 'hard';
            
            const mockCallback = jest.fn();
            gameModel.on('settings-saved', mockCallback);

            gameModel.saveSettings();

            expect(mockStorage.setItem).toHaveBeenCalledWith(
                'tennis-puzzle-settings',
                JSON.stringify(gameModel.settings)
            );
            expect(mockCallback).toHaveBeenCalledWith({ settings: gameModel.settings });
        });

        test('should handle localStorage save errors gracefully', () => {
            mockStorage.setItem.mockImplementation(() => {
                throw new Error('Storage error');
            });

            expect(() => gameModel.saveSettings()).not.toThrow();
        });

        test('should update individual settings', () => {
            const mockSaveCallback = jest.fn();
            const mockChangeCallback = jest.fn();
            
            gameModel.on('settings-saved', mockSaveCallback);
            gameModel.on('setting-changed', mockChangeCallback);

            gameModel.updateSetting('soundEnabled', false);

            expect(gameModel.settings.soundEnabled).toBe(false);
            expect(mockChangeCallback).toHaveBeenCalledWith({
                key: 'soundEnabled',
                value: false,
                settings: gameModel.settings
            });
            expect(mockSaveCallback).toHaveBeenCalled();
        });

        test('should load default settings when localStorage is empty', () => {
            const settings = gameModel.loadSettings();
            
            expect(settings.soundEnabled).toBe(true);
            expect(settings.musicEnabled).toBe(true);
            expect(settings.difficulty).toBe('normal');
            expect(settings.showHints).toBe(true);
            expect(settings.animationSpeed).toBe('normal');
        });

        test('should handle corrupted settings in localStorage', () => {
            mockStorage.getItem.mockReturnValue('{"invalid": json}');
            
            const settings = gameModel.loadSettings();
            
            expect(settings.soundEnabled).toBe(true);
            expect(settings.musicEnabled).toBe(true);
            expect(settings.difficulty).toBe('normal');
        });
    });

    describe('Game Reset', () => {
        test('should reset all game properties', () => {
            // Modify game state
            gameModel.score = 1000;
            gameModel.level = 5;
            gameModel.moves = 20;
            gameModel.combo = 3;
            gameModel.selectedTile = { row: 1, col: 1 };
            gameModel.setState(GameState.SWAPPING);

            const mockCallback = jest.fn();
            gameModel.on('game-reset', mockCallback);

            gameModel.reset();

            expect(gameModel.score).toBe(0);
            expect(gameModel.level).toBe(1);
            expect(gameModel.moves).toBe(0);
            expect(gameModel.combo).toBe(0);
            expect(gameModel.selectedTile).toBeNull();
            expect(gameModel.gameState).toBe(GameState.IDLE);
            expect(mockCallback).toHaveBeenCalled();
        });

        test('should reset enhanced game features on reset', () => {
            // Modify enhanced features
            gameModel.targetScore = 5000;
            gameModel.timeRemaining = 100;
            gameModel.isPaused = true;
            gameModel.pausedTime = 1000;
            gameModel.gameStartTime = Date.now();
            gameModel.startTimer();

            gameModel.reset();

            expect(gameModel.targetScore).toBe(GameConfig.LEVEL_TARGET_SCORES[1] || 1000);
            expect(gameModel.timeRemaining).toBe(GameConfig.LEVEL_TIME_LIMIT);
            expect(gameModel.isPaused).toBe(false);
            expect(gameModel.pausedTime).toBe(0);
            expect(gameModel.gameStartTime).toBeNull();
            expect(gameModel.gameTimer).toBeNull();
        });

        test('should reinitialize grid on reset', () => {
            const originalGrid = JSON.stringify(gameModel.grid);
            gameModel.reset();
            const newGrid = JSON.stringify(gameModel.grid);

            // Grid should be reinitialized (likely different)
            expect(gameModel.grid).toHaveLength(GameConfig.GRID_HEIGHT);
            expect(gameModel.grid[0]).toHaveLength(GameConfig.GRID_WIDTH);
        });
    });

    describe('Timer Management', () => {
        beforeEach(() => {
            jest.useFakeTimers();
        });

        afterEach(() => {
            jest.useRealTimers();
            if (gameModel.gameTimer) {
                clearInterval(gameModel.gameTimer);
            }
        });

        test('should start timer correctly', () => {
            const mockCallback = jest.fn();
            gameModel.on('timer-updated', mockCallback);

            gameModel.startTimer();

            expect(gameModel.gameTimer).not.toBeNull();
            expect(gameModel.gameStartTime).toBeDefined();
            expect(gameModel.timeRemaining).toBe(GameConfig.LEVEL_TIME_LIMIT);

            // Advance timer by 1 second
            jest.advanceTimersByTime(1000);

            expect(gameModel.timeRemaining).toBe(GameConfig.LEVEL_TIME_LIMIT - 1);
            expect(mockCallback).toHaveBeenCalledWith({ timeRemaining: GameConfig.LEVEL_TIME_LIMIT - 1 });
        });

        test('should pause timer correctly', () => {
            gameModel.startTimer();
            const initialTime = gameModel.timeRemaining;

            gameModel.pauseTimer();
            expect(gameModel.isPaused).toBe(true);

            // Advance timer while paused
            jest.advanceTimersByTime(5000);

            // Time should not decrease while paused
            expect(gameModel.timeRemaining).toBe(initialTime);
        });

        test('should resume timer correctly', () => {
            const mockCallback = jest.fn();
            gameModel.on('timer-updated', mockCallback);

            gameModel.startTimer();
            gameModel.pauseTimer();
            
            // Clear previous calls
            mockCallback.mockClear();
            
            gameModel.resumeTimer();
            expect(gameModel.isPaused).toBe(false);

            // Advance timer after resume
            jest.advanceTimersByTime(1000);

            expect(mockCallback).toHaveBeenCalledWith({ timeRemaining: GameConfig.LEVEL_TIME_LIMIT - 1 });
        });

        test('should stop timer correctly', () => {
            gameModel.startTimer();
            
            gameModel.stopTimer();
            
            expect(gameModel.gameTimer).toBeNull();
            expect(gameModel.isPaused).toBe(false);
            expect(gameModel.pausedTime).toBe(0);
        });

        test('should handle time up scenario', () => {
            const mockTimeUpCallback = jest.fn();
            const mockStateCallback = jest.fn();
            
            gameModel.on('time-up', mockTimeUpCallback);
            gameModel.on('state-changed', mockStateCallback);

            // Start timer first (this sets timeRemaining to full limit)
            gameModel.startTimer();
            // Then manually set time remaining to 1
            gameModel.timeRemaining = 1;

            // Advance timer to trigger time up
            jest.advanceTimersByTime(1000);

            expect(mockTimeUpCallback).toHaveBeenCalledWith({
                finalScore: gameModel.score,
                level: gameModel.level,
                targetReached: gameModel.score >= gameModel.targetScore
            });
            expect(gameModel.gameState).toBe(GameState.GAME_OVER);
            expect(gameModel.gameTimer).toBeNull();
        });

        test('should not decrease time when game is over', () => {
            gameModel.startTimer();
            gameModel.setState(GameState.GAME_OVER);
            
            const initialTime = gameModel.timeRemaining;
            jest.advanceTimersByTime(5000);

            expect(gameModel.timeRemaining).toBe(initialTime);
        });

        test('should clear existing timer when starting new one', () => {
            gameModel.startTimer();
            const firstTimer = gameModel.gameTimer;
            
            gameModel.startTimer();
            const secondTimer = gameModel.gameTimer;

            expect(firstTimer).not.toBe(secondTimer);
            expect(gameModel.gameTimer).toBe(secondTimer);
        });

        test('should handle pause time calculation correctly', () => {
            const mockDateNow = jest.spyOn(Date, 'now');
            mockDateNow.mockReturnValue(1000);

            gameModel.startTimer();
            expect(gameModel.gameStartTime).toBe(1000);

            mockDateNow.mockReturnValue(5000);
            gameModel.pauseTimer();
            expect(gameModel.pausedTime).toBe(4000);

            mockDateNow.mockReturnValue(8000);
            gameModel.resumeTimer();
            expect(gameModel.gameStartTime).toBe(4000); // 8000 - 4000

            mockDateNow.mockRestore();
        });
    });

    describe('Level Management', () => {
        test('should check level completion correctly', () => {
            gameModel.targetScore = 1000;
            gameModel.score = 500;
            
            expect(gameModel.checkLevelCompletion()).toBe(false);
            
            // Test completion when score meets target
            gameModel.score = 1000;
            gameModel.level = 1;
            expect(gameModel.checkLevelCompletion()).toBe(true);
            expect(gameModel.level).toBe(2); // Level should advance after completion
            
            // Test completion when score exceeds target
            gameModel.score = 1500;
            gameModel.level = 1;
            gameModel.targetScore = 1000; // Reset target
            expect(gameModel.checkLevelCompletion()).toBe(true);
            expect(gameModel.level).toBe(2); // Level should advance after completion
        });

        test('should complete level and advance to next', () => {
            const mockCallback = jest.fn();
            gameModel.on('level-completed', mockCallback);

            gameModel.level = 1;
            gameModel.targetScore = 1000;
            gameModel.timeRemaining = 120;
            gameModel.score = 500;

            gameModel.completeLevel();

            expect(gameModel.level).toBe(2);
            expect(gameModel.targetScore).toBe(GameConfig.LEVEL_TARGET_SCORES[2]);
            expect(gameModel.timeRemaining).toBe(GameConfig.LEVEL_TIME_LIMIT);
            
            // Check time bonus calculation
            const expectedTimeBonus = Math.floor(120 * GameConfig.TIME_BONUS_MULTIPLIER);
            expect(gameModel.score).toBe(500 + expectedTimeBonus);

            expect(mockCallback).toHaveBeenCalledWith({
                level: 2,
                targetScore: GameConfig.LEVEL_TARGET_SCORES[2],
                timeBonus: expectedTimeBonus,
                totalScore: gameModel.score
            });
        });

        test('should handle levels beyond predefined target scores', () => {
            gameModel.level = 10;
            gameModel.targetScore = 50000;
            
            gameModel.completeLevel();
            
            expect(gameModel.level).toBe(11);
            expect(gameModel.targetScore).toBe(50000 + GameConfig.LEVEL_SCORE_INCREMENT);
        });

        test('should calculate time bonus correctly', () => {
            gameModel.timeRemaining = 180;
            gameModel.score = 1000;
            
            gameModel.completeLevel();
            
            const expectedBonus = Math.floor(180 * GameConfig.TIME_BONUS_MULTIPLIER);
            expect(gameModel.score).toBe(1000 + expectedBonus);
        });
    });

    describe('Game State Persistence', () => {
        test('should save game state to localStorage', () => {
            const mockCallback = jest.fn();
            gameModel.on('game-saved', mockCallback);

            gameModel.score = 1500;
            gameModel.level = 3;
            gameModel.moves = 25;
            gameModel.combo = 2;
            gameModel.targetScore = 5000;
            gameModel.timeRemaining = 180;
            gameModel.pausedTime = 1000;
            gameModel.gameStartTime = Date.now();

            gameModel.saveGameState();

            expect(mockStorage.setItem).toHaveBeenCalledWith(
                'tennis-puzzle-saved-game',
                expect.stringContaining('"score":1500')
            );
            expect(mockCallback).toHaveBeenCalledWith({
                gameState: expect.objectContaining({
                    score: 1500,
                    level: 3,
                    moves: 25,
                    combo: 2,
                    targetScore: 5000,
                    timeRemaining: 180
                })
            });
        });

        test('should handle save errors gracefully', () => {
            mockStorage.setItem.mockImplementation(() => {
                throw new Error('Storage error');
            });

            expect(() => gameModel.saveGameState()).not.toThrow();
        });

        test('should load saved game state', () => {
            const savedState = {
                grid: [['tennis-ball', 'racket'], ['trophy', 'court']],
                score: 2000,
                level: 4,
                moves: 30,
                combo: 3,
                targetScore: 8000,
                timeRemaining: 200,
                pausedTime: 500,
                gameStartTime: Date.now() - 10000,
                timestamp: Date.now()
            };

            mockStorage.getItem.mockReturnValue(JSON.stringify(savedState));

            const loaded = gameModel.loadGameState();

            expect(loaded).toEqual(savedState);
        });

        test('should return null when no saved state exists', () => {
            mockStorage.getItem.mockReturnValue(null);

            const loaded = gameModel.loadGameState();

            expect(loaded).toBeNull();
        });

        test('should clear old saved states', () => {
            const oldState = {
                timestamp: Date.now() - (25 * 60 * 60 * 1000) // 25 hours ago
            };

            mockStorage.getItem.mockReturnValue(JSON.stringify(oldState));

            const loaded = gameModel.loadGameState();

            expect(loaded).toBeNull();
            expect(mockStorage.removeItem).toHaveBeenCalledWith('tennis-puzzle-saved-game');
        });

        test('should handle corrupted saved state', () => {
            mockStorage.getItem.mockReturnValue('invalid-json');

            const loaded = gameModel.loadGameState();

            expect(loaded).toBeNull();
        });

        test('should restore game state correctly', () => {
            const mockCallback = jest.fn();
            gameModel.on('game-restored', mockCallback);

            const savedState = {
                grid: [['tennis-ball', 'racket'], ['trophy', 'court']],
                score: 2000,
                level: 4,
                moves: 30,
                combo: 3,
                targetScore: 8000,
                timeRemaining: 200,
                pausedTime: 500,
                gameStartTime: Date.now() - 10000
            };

            const result = gameModel.restoreGameState(savedState);

            expect(result).toBe(true);
            expect(gameModel.score).toBe(2000);
            expect(gameModel.level).toBe(4);
            expect(gameModel.moves).toBe(30);
            expect(gameModel.combo).toBe(3);
            expect(gameModel.targetScore).toBe(8000);
            expect(gameModel.timeRemaining).toBe(200);
            expect(gameModel.pausedTime).toBe(500);
            expect(mockCallback).toHaveBeenCalledWith({ gameState: savedState });
        });

        test('should handle restore errors gracefully', () => {
            // Create a state that will cause an error when accessed
            const invalidState = {};
            Object.defineProperty(invalidState, 'grid', {
                get() {
                    throw new Error('Access error');
                }
            });

            const result = gameModel.restoreGameState(invalidState);

            expect(result).toBe(false);
        });

        test('should clear saved game state', () => {
            gameModel.clearSavedGame();

            expect(mockStorage.removeItem).toHaveBeenCalledWith('tennis-puzzle-saved-game');
        });

        test('should handle clear errors gracefully', () => {
            mockStorage.removeItem.mockImplementation(() => {
                throw new Error('Storage error');
            });

            expect(() => gameModel.clearSavedGame()).not.toThrow();
        });
    });

    describe('Event System', () => {
        test('should add and trigger event listeners', () => {
            const mockCallback = jest.fn();
            gameModel.on('test-event', mockCallback);

            gameModel.emit('test-event', { test: 'data' });

            expect(mockCallback).toHaveBeenCalledWith({ test: 'data' });
        });

        test('should support multiple listeners for same event', () => {
            const callback1 = jest.fn();
            const callback2 = jest.fn();

            gameModel.on('test-event', callback1);
            gameModel.on('test-event', callback2);

            gameModel.emit('test-event', { test: 'data' });

            expect(callback1).toHaveBeenCalledWith({ test: 'data' });
            expect(callback2).toHaveBeenCalledWith({ test: 'data' });
        });

        test('should remove event listeners', () => {
            const mockCallback = jest.fn();
            gameModel.on('test-event', mockCallback);
            gameModel.off('test-event', mockCallback);

            gameModel.emit('test-event', { test: 'data' });

            expect(mockCallback).not.toHaveBeenCalled();
        });

        test('should handle errors in event callbacks gracefully', () => {
            const errorCallback = jest.fn(() => {
                throw new Error('Callback error');
            });
            const normalCallback = jest.fn();

            gameModel.on('test-event', errorCallback);
            gameModel.on('test-event', normalCallback);

            expect(() => {
                gameModel.emit('test-event', { test: 'data' });
            }).not.toThrow();

            expect(normalCallback).toHaveBeenCalled();
        });

        test('should emit events with null data', () => {
            const mockCallback = jest.fn();
            gameModel.on('test-event', mockCallback);

            gameModel.emit('test-event');

            expect(mockCallback).toHaveBeenCalledWith(null);
        });
    });

    describe('JSON Serialization', () => {
        test('should serialize to JSON correctly', () => {
            gameModel.score = 1500;
            gameModel.level = 3;
            gameModel.moves = 25;
            gameModel.combo = 2;
            gameModel.setState(GameState.SELECTING);

            const json = gameModel.toJSON();

            expect(json.score).toBe(1500);
            expect(json.level).toBe(3);
            expect(json.moves).toBe(25);
            expect(json.combo).toBe(2);
            expect(json.gameState).toBe(GameState.SELECTING);
            expect(json.grid).toEqual(gameModel.grid);
            expect(json.highScore).toBe(gameModel.highScore);
        });

        test('should include all required properties in JSON', () => {
            const json = gameModel.toJSON();
            const requiredProperties = ['grid', 'score', 'level', 'moves', 'gameState', 'combo', 'highScore'];

            requiredProperties.forEach(prop => {
                expect(json).toHaveProperty(prop);
            });
        });
    });

    describe('Tile Swapping', () => {
        test('should swap adjacent tiles successfully', () => {
            const pos1 = { row: 0, col: 0 };
            const pos2 = { row: 0, col: 1 };
            
            const tile1 = gameModel.getTile(pos1.row, pos1.col);
            const tile2 = gameModel.getTile(pos2.row, pos2.col);
            
            const mockCallback = jest.fn();
            gameModel.on('tiles-swapped', mockCallback);
            
            const result = gameModel.swapTiles(pos1, pos2);
            
            expect(result).toBe(true);
            expect(gameModel.getTile(pos1.row, pos1.col)).toBe(tile2);
            expect(gameModel.getTile(pos2.row, pos2.col)).toBe(tile1);
            expect(gameModel.moves).toBe(1);
            
            expect(mockCallback).toHaveBeenCalledWith({
                pos1,
                pos2,
                tile1,
                tile2,
                moves: 1
            });
        });

        test('should throw error for invalid positions in swapTiles', () => {
            const validPos = { row: 0, col: 0 };
            const invalidPos = { row: -1, col: 0 };
            
            expect(() => gameModel.swapTiles(invalidPos, validPos)).toThrow();
            expect(() => gameModel.swapTiles(validPos, invalidPos)).toThrow();
        });

        test('should throw error for non-adjacent positions', () => {
            const pos1 = { row: 0, col: 0 };
            const pos2 = { row: 2, col: 2 }; // Diagonal, not adjacent
            
            expect(() => gameModel.swapTiles(pos1, pos2)).toThrow();
        });

        test('should increment moves counter on swap', () => {
            const initialMoves = gameModel.moves;
            const pos1 = { row: 0, col: 0 };
            const pos2 = { row: 0, col: 1 };
            
            gameModel.swapTiles(pos1, pos2);
            
            expect(gameModel.moves).toBe(initialMoves + 1);
        });

        test('should handle multiple swaps correctly', () => {
            const pos1 = { row: 0, col: 0 };
            const pos2 = { row: 0, col: 1 };
            const pos3 = { row: 1, col: 0 };
            
            const originalTile1 = gameModel.getTile(pos1.row, pos1.col);
            const originalTile2 = gameModel.getTile(pos2.row, pos2.col);
            const originalTile3 = gameModel.getTile(pos3.row, pos3.col);
            
            // First swap
            gameModel.swapTiles(pos1, pos2);
            expect(gameModel.getTile(pos1.row, pos1.col)).toBe(originalTile2);
            expect(gameModel.getTile(pos2.row, pos2.col)).toBe(originalTile1);
            
            // Second swap
            gameModel.swapTiles(pos1, pos3);
            expect(gameModel.getTile(pos1.row, pos1.col)).toBe(originalTile3);
            expect(gameModel.getTile(pos3.row, pos3.col)).toBe(originalTile2);
            
            expect(gameModel.moves).toBe(2);
        });
    });

    describe('Move Validation', () => {
        test('should validate moves that create matches', () => {
            // Create a grid where swapping creates a match
            gameModel.grid = [
                ['tennis-ball', 'racket', 'tennis-ball', 'tennis-ball'],
                ['trophy', 'court', 'shoes', 'net'],
                ['net', 'shoes', 'trophy', 'court'],
                ['court', 'trophy', 'net', 'shoes']
            ];
            
            const pos1 = { row: 0, col: 0 }; // tennis-ball
            const pos2 = { row: 0, col: 1 }; // racket
            
            // Swapping should create horizontal match of 3 tennis-balls
            expect(gameModel.isValidMove(pos1, pos2)).toBe(true);
        });

        test('should reject moves that do not create matches', () => {
            // Create a grid where swapping does not create matches
            gameModel.grid = [
                ['tennis-ball', 'racket', 'trophy', 'court'],
                ['shoes', 'net', 'tennis-ball', 'racket'],
                ['trophy', 'court', 'shoes', 'net'],
                ['net', 'shoes', 'trophy', 'court']
            ];
            
            const pos1 = { row: 0, col: 0 }; // tennis-ball
            const pos2 = { row: 0, col: 1 }; // racket
            
            // Swapping should not create any matches
            expect(gameModel.isValidMove(pos1, pos2)).toBe(false);
        });

        test('should reject moves with invalid positions', () => {
            const validPos = { row: 0, col: 0 };
            const invalidPos = { row: -1, col: 0 };
            
            expect(gameModel.isValidMove(invalidPos, validPos)).toBe(false);
            expect(gameModel.isValidMove(validPos, invalidPos)).toBe(false);
        });

        test('should reject moves with non-adjacent positions', () => {
            const pos1 = { row: 0, col: 0 };
            const pos2 = { row: 2, col: 2 }; // Not adjacent
            
            expect(gameModel.isValidMove(pos1, pos2)).toBe(false);
        });

        test('should not modify grid during validation', () => {
            const originalGrid = gameModel.grid.map(row => [...row]);
            
            const pos1 = { row: 0, col: 0 };
            const pos2 = { row: 0, col: 1 };
            
            gameModel.isValidMove(pos1, pos2);
            
            expect(gameModel.grid).toEqual(originalGrid);
        });

        test('should validate vertical matches', () => {
            // Create a grid where swapping creates a vertical match
            gameModel.grid = [
                ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
                ['racket', 'tennis-ball', 'shoes', 'net', 'court', 'trophy', 'shoes', 'net'],
                ['tennis-ball', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy'],
                ['tennis-ball', 'shoes', 'net', 'trophy', 'racket', 'court', 'net', 'shoes'],
                ['court', 'net', 'racket', 'tennis-ball', 'trophy', 'shoes', 'court', 'net'],
                ['shoes', 'court', 'trophy', 'net', 'tennis-ball', 'racket', 'shoes', 'court'],
                ['trophy', 'tennis-ball', 'shoes', 'court', 'net', 'trophy', 'tennis-ball', 'shoes'],
                ['racket', 'net', 'court', 'racket', 'shoes', 'net', 'court', 'trophy']
            ];
            
            const pos1 = { row: 0, col: 0 }; // tennis-ball
            const pos2 = { row: 1, col: 0 }; // racket
            
            // After swapping, we should have racket at (0,0) and tennis-ball at (1,0)
            // This creates: racket(0,0), tennis-ball(1,0), tennis-ball(2,0), tennis-ball(3,0) - vertical match of 3 tennis-balls
            expect(gameModel.isValidMove(pos1, pos2)).toBe(true);
        });
    });

    describe('Valid Moves Detection', () => {
        test('should detect when valid moves exist', () => {
            // Create a grid with at least one valid move
            gameModel.grid = [
                ['tennis-ball', 'racket', 'tennis-ball', 'tennis-ball'],
                ['trophy', 'court', 'shoes', 'net'],
                ['net', 'shoes', 'trophy', 'court'],
                ['court', 'trophy', 'net', 'shoes'],
                ['shoes', 'net', 'court', 'trophy'],
                ['trophy', 'court', 'shoes', 'net'],
                ['net', 'shoes', 'trophy', 'court'],
                ['court', 'trophy', 'net', 'shoes']
            ];
            
            expect(gameModel.hasValidMoves()).toBe(true);
        });

        test('should detect when no valid moves exist', () => {
            // Create a grid with no possible matches - use more tile types to prevent matches
            gameModel.grid = [
                ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy'],
                ['trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court'],
                ['court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes'],
                ['shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'],
                ['net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball'],
                ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy']
            ];
            
            expect(gameModel.hasValidMoves()).toBe(false);
        });

        test('should handle edge cases in move detection', () => {
            // Test with minimal grid - create a pattern that definitely has no matches
            const smallModel = new GameModel(3, 3);
            smallModel.grid = [
                ['tennis-ball', 'racket', 'trophy'],
                ['racket', 'trophy', 'tennis-ball'],
                ['trophy', 'tennis-ball', 'racket']
            ];
            
            expect(smallModel.hasValidMoves()).toBe(false);
        });

        test('should detect moves at grid boundaries', () => {
            // Create a grid where valid move is at the edge
            gameModel.grid = [
                ['tennis-ball', 'racket', 'tennis-ball', 'tennis-ball', 'court', 'shoes', 'net', 'tennis-ball'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy'],
                ['court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes'],
                ['net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy'],
                ['court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes'],
                ['net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy']
            ];
            
            // Swapping positions (0,0) and (0,1) creates: racket, tennis-ball, tennis-ball, tennis-ball
            // This creates a horizontal match of 3 tennis-balls at positions (0,1), (0,2), (0,3)
            expect(gameModel.isValidMove({ row: 0, col: 0 }, { row: 0, col: 1 })).toBe(true);
            expect(gameModel.hasValidMoves()).toBe(true);
        });

        test('should handle performance with full grid scan', () => {
            const startTime = performance.now();
            gameModel.hasValidMoves();
            const endTime = performance.now();
            
            // Should complete within reasonable time (less than 100ms for 8x8 grid)
            expect(endTime - startTime).toBeLessThan(100);
        });
    });

    describe('Tile Removal', () => {
        test('should remove tiles at specified positions', () => {
            // Set up known tiles
            gameModel.setTile(0, 0, TileType.TENNIS_BALL);
            gameModel.setTile(0, 1, TileType.RACKET);
            gameModel.setTile(1, 0, TileType.TROPHY);

            const positions = [
                { row: 0, col: 0 },
                { row: 0, col: 1 },
                { row: 1, col: 0 }
            ];

            const mockCallback = jest.fn();
            gameModel.on('tiles-removed', mockCallback);

            const removedTiles = gameModel.removeTiles(positions);

            // Check that tiles are marked as null
            expect(gameModel.grid[0][0]).toBeNull();
            expect(gameModel.grid[0][1]).toBeNull();
            expect(gameModel.grid[1][0]).toBeNull();

            // Check returned data
            expect(removedTiles).toHaveLength(3);
            expect(removedTiles[0]).toEqual({
                position: { row: 0, col: 0 },
                tile: TileType.TENNIS_BALL
            });
            expect(removedTiles[1]).toEqual({
                position: { row: 0, col: 1 },
                tile: TileType.RACKET
            });
            expect(removedTiles[2]).toEqual({
                position: { row: 1, col: 0 },
                tile: TileType.TROPHY
            });

            // Check event emission
            expect(mockCallback).toHaveBeenCalledWith({
                removedTiles,
                positions
            });
        });

        test('should throw error for invalid positions in removeTiles', () => {
            const invalidPositions = [
                { row: -1, col: 0 },
                { row: 0, col: -1 },
                { row: 8, col: 0 },
                { row: 0, col: 8 }
            ];

            invalidPositions.forEach(pos => {
                expect(() => gameModel.removeTiles([pos])).toThrow();
            });
        });

        test('should throw error for non-array input in removeTiles', () => {
            expect(() => gameModel.removeTiles('not array')).toThrow();
            expect(() => gameModel.removeTiles(null)).toThrow();
            expect(() => gameModel.removeTiles(undefined)).toThrow();
        });

        test('should handle empty positions array in removeTiles', () => {
            const mockCallback = jest.fn();
            gameModel.on('tiles-removed', mockCallback);

            const result = gameModel.removeTiles([]);

            expect(result).toEqual([]);
            expect(mockCallback).toHaveBeenCalledWith({
                removedTiles: [],
                positions: []
            });
        });

        test('should handle duplicate positions in removeTiles', () => {
            gameModel.setTile(0, 0, TileType.TENNIS_BALL);

            const positions = [
                { row: 0, col: 0 },
                { row: 0, col: 0 } // Duplicate
            ];

            const removedTiles = gameModel.removeTiles(positions);

            expect(removedTiles).toHaveLength(2);
            expect(removedTiles[0].tile).toBe(TileType.TENNIS_BALL);
            expect(removedTiles[1].tile).toBeNull(); // Second removal gets null
        });
    });

    describe('Tile Dropping', () => {
        test('should calculate drop animations correctly', () => {
            // Create a grid with gaps - ensure it matches the full 8x8 dimensions
            gameModel.grid = Array(8).fill().map(() => Array(8).fill('tennis-ball'));
            
            // Create some gaps
            gameModel.grid[0][0] = 'tennis-ball';
            gameModel.grid[1][0] = null;
            gameModel.grid[2][0] = 'court';
            gameModel.grid[3][0] = null;
            
            gameModel.grid[0][1] = null;
            gameModel.grid[1][1] = 'racket';
            gameModel.grid[2][1] = null;

            const mockCallback = jest.fn();
            gameModel.on('tiles-dropped', mockCallback);

            const dropAnimations = gameModel.dropTiles();

            // Verify animations are calculated correctly
            expect(dropAnimations.length).toBeGreaterThan(0);
            
            // Check specific drop animation
            const firstDrop = dropAnimations.find(anim => 
                anim.from.row === 0 && anim.from.col === 0
            );
            expect(firstDrop).toBeDefined();
            expect(firstDrop.tile).toBe('tennis-ball');
            expect(firstDrop.to.row).toBeGreaterThan(firstDrop.from.row);

            // Verify grid is updated
            expect(gameModel.grid[0][0]).toBeNull();
            
            // Verify event emission
            expect(mockCallback).toHaveBeenCalledWith({
                dropAnimations,
                grid: gameModel.grid
            });
        });

        test('should handle grid with no gaps', () => {
            // Fill grid completely
            for (let row = 0; row < gameModel.height; row++) {
                for (let col = 0; col < gameModel.width; col++) {
                    gameModel.setTile(row, col, TileType.TENNIS_BALL);
                }
            }

            const dropAnimations = gameModel.dropTiles();

            expect(dropAnimations).toEqual([]);
        });

        test('should handle column with all tiles removed', () => {
            // Remove entire first column
            for (let row = 0; row < gameModel.height; row++) {
                gameModel.grid[row][0] = null;
            }

            const dropAnimations = gameModel.dropTiles();

            // Should have no animations for empty column
            const col0Animations = dropAnimations.filter(anim => anim.from.col === 0);
            expect(col0Animations).toEqual([]);
        });

        test('should preserve tile order during drops', () => {
            // Create full 8x8 grid with nulls
            gameModel.grid = Array(8).fill().map(() => Array(8).fill(null));
            
            // Set up specific pattern for testing - only set the tiles we care about
            gameModel.grid[0][0] = 'tennis-ball';
            gameModel.grid[1][0] = null;
            gameModel.grid[2][0] = 'court';
            gameModel.grid[3][0] = null;
            // Fill rest with tennis-ball to avoid nulls
            for (let row = 4; row < 8; row++) {
                gameModel.grid[row][0] = 'tennis-ball';
            }
            
            gameModel.grid[0][1] = 'racket';
            gameModel.grid[1][1] = 'trophy';
            gameModel.grid[2][1] = null;
            gameModel.grid[3][1] = 'shoes';
            // Fill rest with tennis-ball to avoid nulls
            for (let row = 4; row < 8; row++) {
                gameModel.grid[row][1] = 'tennis-ball';
            }
            
            // Fill other columns to avoid nulls
            for (let col = 2; col < 8; col++) {
                for (let row = 0; row < 8; row++) {
                    gameModel.grid[row][col] = 'tennis-ball';
                }
            }

            const originalCol0NonNull = ['court'];
            const originalCol1NonNull = ['racket', 'trophy', 'shoes'];

            gameModel.dropTiles();

            // Check that non-null tiles maintain their relative order at the bottom
            const finalCol0NonNull = [];
            const finalCol1NonNull = [];
            
            // Get the bottom tiles (after dropping)
            for (let row = gameModel.height - 1; row >= 0; row--) {
                if (gameModel.grid[row][0] !== null && gameModel.grid[row][0] !== 'tennis-ball') {
                    finalCol0NonNull.unshift(gameModel.grid[row][0]);
                }
                if (gameModel.grid[row][1] !== null && gameModel.grid[row][1] !== 'tennis-ball') {
                    finalCol1NonNull.unshift(gameModel.grid[row][1]);
                }
            }

            // Should preserve the order of the specific tiles we set
            expect(finalCol0NonNull).toEqual(originalCol0NonNull);
            expect(finalCol1NonNull).toEqual(originalCol1NonNull);
        });

        test('should handle error during drop calculation', () => {
            // Mock grid to cause error
            gameModel.grid = null;

            expect(() => gameModel.dropTiles()).toThrow();
        });
    });

    describe('Empty Space Filling', () => {
        test('should fill empty spaces with new tiles', () => {
            // Create full 8x8 grid with some empty spaces
            gameModel.grid = Array(8).fill().map(() => Array(8).fill('tennis-ball'));
            
            // Create some empty spaces
            gameModel.grid[0][0] = null;
            gameModel.grid[0][2] = null;
            gameModel.grid[1][1] = null;
            gameModel.grid[2][0] = null;
            gameModel.grid[2][1] = null;

            const mockCallback = jest.fn();
            gameModel.on('tiles-spawned', mockCallback);

            const newTiles = gameModel.fillEmptySpaces();

            // Verify new tiles are created
            expect(newTiles.length).toBeGreaterThan(0);
            
            // Check that all null spaces are filled
            for (let row = 0; row < gameModel.height; row++) {
                for (let col = 0; col < gameModel.width; col++) {
                    expect(gameModel.grid[row][col]).not.toBeNull();
                    expect(ALL_TILE_TYPES).toContain(gameModel.grid[row][col]);
                }
            }

            // Verify spawn heights are calculated correctly
            const col0NewTiles = newTiles.filter(tile => tile.position.col === 0);
            if (col0NewTiles.length > 1) {
                expect(col0NewTiles[0].spawnHeight).toBeGreaterThan(col0NewTiles[1].spawnHeight);
            }

            // Verify event emission
            expect(mockCallback).toHaveBeenCalledWith({
                newTiles,
                grid: gameModel.grid
            });
        });

        test('should handle grid with no empty spaces', () => {
            // Fill grid completely
            for (let row = 0; row < gameModel.height; row++) {
                for (let col = 0; col < gameModel.width; col++) {
                    gameModel.setTile(row, col, TileType.TENNIS_BALL);
                }
            }

            const newTiles = gameModel.fillEmptySpaces();

            expect(newTiles).toEqual([]);
        });

        test('should generate valid tile types for new tiles', () => {
            // Create grid with all empty spaces
            gameModel.grid = Array(gameModel.height).fill().map(() => 
                Array(gameModel.width).fill(null)
            );

            const newTiles = gameModel.fillEmptySpaces();

            expect(newTiles).toHaveLength(gameModel.height * gameModel.width);
            
            newTiles.forEach(tileData => {
                expect(ALL_TILE_TYPES).toContain(tileData.tile);
                expect(tileData.spawnHeight).toBeLessThan(0);
            });
        });

        test('should handle error during space filling', () => {
            // Mock generateRandomTile to throw error
            jest.spyOn(gameModel, 'generateRandomTile').mockImplementation(() => {
                throw new Error('Tile generation error');
            });

            gameModel.grid[0][0] = null;

            expect(() => gameModel.fillEmptySpaces()).toThrow();
        });
    });

    describe('Match Processing', () => {
        test('should process matches with scoring and combo', () => {
            const matches = [
                {
                    positions: [
                        { row: 0, col: 0 },
                        { row: 0, col: 1 },
                        { row: 0, col: 2 }
                    ],
                    length: 3,
                    type: TileType.TENNIS_BALL
                },
                {
                    positions: [
                        { row: 1, col: 0 },
                        { row: 2, col: 0 },
                        { row: 3, col: 0 },
                        { row: 4, col: 0 }
                    ],
                    length: 4,
                    type: TileType.RACKET
                }
            ];

            // Set up tiles at match positions
            matches.forEach(match => {
                match.positions.forEach(pos => {
                    gameModel.setTile(pos.row, pos.col, match.type);
                });
            });

            const mockCallback = jest.fn();
            gameModel.on('matches-processed', mockCallback);

            const result = gameModel.processMatches(matches);

            // Verify combo increment
            expect(gameModel.combo).toBe(1);
            expect(result.combo).toBe(1);
            expect(result.hasMatches).toBe(true);

            // Verify scoring
            expect(result.totalScore).toBeGreaterThan(0);
            expect(gameModel.score).toBe(result.totalScore);

            // Verify tiles are removed
            expect(result.removedTiles.length).toBeGreaterThan(0);
            
            // Verify event emission
            expect(mockCallback).toHaveBeenCalledWith({
                matches,
                totalScore: result.totalScore,
                combo: 1,
                comboMultiplier: expect.any(Number),
                removedTiles: result.removedTiles
            });
        });

        test('should handle empty matches array', () => {
            const initialCombo = gameModel.combo = 3;
            
            const result = gameModel.processMatches([]);

            expect(result.hasMatches).toBe(false);
            expect(result.totalScore).toBe(0);
            expect(result.combo).toBe(0);
            expect(gameModel.combo).toBe(0); // Should reset combo
        });

        test('should handle null matches input', () => {
            const result = gameModel.processMatches(null);

            expect(result.hasMatches).toBe(false);
            expect(result.totalScore).toBe(0);
        });

        test('should calculate combo multiplier correctly', () => {
            // Set up a match
            const match = {
                positions: [
                    { row: 0, col: 0 },
                    { row: 0, col: 1 },
                    { row: 0, col: 2 }
                ],
                length: 3,
                type: TileType.TENNIS_BALL
            };

            match.positions.forEach(pos => {
                gameModel.setTile(pos.row, pos.col, match.type);
            });

            // Process multiple times to build combo
            gameModel.processMatches([match]);
            const result2 = gameModel.processMatches([match]);
            const result3 = gameModel.processMatches([match]);

            expect(result3.combo).toBe(3);
            expect(result3.comboMultiplier).toBeGreaterThan(1);
        });

        test('should handle overlapping match positions', () => {
            const matches = [
                {
                    positions: [
                        { row: 0, col: 0 },
                        { row: 0, col: 1 },
                        { row: 0, col: 2 }
                    ],
                    length: 3,
                    type: TileType.TENNIS_BALL
                },
                {
                    positions: [
                        { row: 0, col: 0 }, // Overlapping position
                        { row: 1, col: 0 },
                        { row: 2, col: 0 }
                    ],
                    length: 3,
                    type: TileType.TENNIS_BALL
                }
            ];

            // Set up tiles
            matches.forEach(match => {
                match.positions.forEach(pos => {
                    gameModel.setTile(pos.row, pos.col, match.type);
                });
            });

            const result = gameModel.processMatches(matches);

            // Should handle duplicates correctly
            expect(result.removedTiles.length).toBeLessThan(6); // Less than total positions due to overlap
        });

        test('should cap combo multiplier at maximum', () => {
            const match = {
                positions: [
                    { row: 0, col: 0 },
                    { row: 0, col: 1 },
                    { row: 0, col: 2 }
                ],
                length: 3,
                type: TileType.TENNIS_BALL
            };

            // Build up combo beyond maximum
            for (let i = 0; i < 10; i++) {
                match.positions.forEach(pos => {
                    gameModel.setTile(pos.row, pos.col, match.type);
                });
                gameModel.processMatches([match]);
            }

            const finalResult = gameModel.processMatches([match]);
            expect(finalResult.comboMultiplier).toBeLessThanOrEqual(GameConfig.MAX_COMBO_MULTIPLIER);
        });

        test('should handle error during match processing', () => {
            // Mock removeTiles to throw error
            jest.spyOn(gameModel, 'removeTiles').mockImplementation(() => {
                throw new Error('Remove tiles error');
            });

            const matches = [{
                positions: [{ row: 0, col: 0 }],
                length: 3,
                type: TileType.TENNIS_BALL
            }];

            expect(() => gameModel.processMatches(matches)).toThrow();
        });
    });

    describe('Match Score Calculation', () => {
        test('should calculate correct base scores', () => {
            expect(gameModel.calculateMatchScore(3)).toBe(GameConfig.SCORE_MULTIPLIER[3]);
            expect(gameModel.calculateMatchScore(4)).toBe(GameConfig.SCORE_MULTIPLIER[4]);
            expect(gameModel.calculateMatchScore(5)).toBe(GameConfig.SCORE_MULTIPLIER[5]);
        });

        test('should apply combo multiplier', () => {
            const baseScore = gameModel.calculateMatchScore(3, 1);
            const comboScore = gameModel.calculateMatchScore(3, 2);
            
            expect(comboScore).toBe(baseScore * 2);
        });

        test('should handle matches longer than 5', () => {
            const score6 = gameModel.calculateMatchScore(6);
            const score5 = gameModel.calculateMatchScore(5);
            
            expect(score6).toBe(score5); // Should use max score
        });

        test('should handle fractional multipliers', () => {
            const score = gameModel.calculateMatchScore(3, 1.5);
            const expected = Math.floor(GameConfig.SCORE_MULTIPLIER[3] * 1.5);
            
            expect(score).toBe(expected);
        });

        test('should handle zero and negative multipliers', () => {
            expect(gameModel.calculateMatchScore(3, 0)).toBe(0);
            expect(gameModel.calculateMatchScore(3, -1)).toBe(-GameConfig.SCORE_MULTIPLIER[3]);
        });

        test('should handle invalid match lengths', () => {
            const score0 = gameModel.calculateMatchScore(0);
            const scoreNeg = gameModel.calculateMatchScore(-1);
            
            expect(score0).toBe(GameConfig.SCORE_MULTIPLIER[5]);
            expect(scoreNeg).toBe(GameConfig.SCORE_MULTIPLIER[5]);
        });
    });

    describe('Integration Tests for New Methods', () => {
        test('should handle complete match-drop-fill cycle', () => {
            // Set up a full 8x8 grid with a match
            gameModel.grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'],
                ['trophy', 'court', 'shoes', 'net', 'racket', 'trophy', 'court', 'shoes'],
                ['net', 'shoes', 'trophy', 'court', 'shoes', 'net', 'racket', 'trophy'],
                ['court', 'trophy', 'net', 'shoes', 'court', 'shoes', 'net', 'racket'],
                ['shoes', 'net', 'court', 'trophy', 'net', 'racket', 'trophy', 'court'],
                ['trophy', 'court', 'shoes', 'net', 'trophy', 'court', 'shoes', 'net'],
                ['net', 'shoes', 'trophy', 'court', 'shoes', 'net', 'racket', 'trophy'],
                ['court', 'trophy', 'net', 'shoes', 'court', 'shoes', 'net', 'racket']
            ];

            const matches = [{
                positions: [
                    { row: 0, col: 0 },
                    { row: 0, col: 1 },
                    { row: 0, col: 2 }
                ],
                length: 3,
                type: TileType.TENNIS_BALL
            }];

            // Process the complete cycle
            const processResult = gameModel.processMatches(matches);
            const dropResult = gameModel.dropTiles();
            const fillResult = gameModel.fillEmptySpaces();

            // Verify the cycle completed successfully
            expect(processResult.hasMatches).toBe(true);
            expect(processResult.removedTiles).toHaveLength(3);
            
            // Verify grid integrity after full cycle
            for (let row = 0; row < gameModel.height; row++) {
                for (let col = 0; col < gameModel.width; col++) {
                    const tile = gameModel.grid[row][col];
                    expect(tile).not.toBeNull();
                    expect(tile).toBeDefined();
                    expect(ALL_TILE_TYPES).toContain(tile);
                }
            }
        });

        test('should maintain event emission order during cycle', () => {
            const events = [];
            
            gameModel.on('matches-processed', () => events.push('matches-processed'));
            gameModel.on('tiles-removed', () => events.push('tiles-removed'));
            gameModel.on('tiles-dropped', () => events.push('tiles-dropped'));
            gameModel.on('tiles-spawned', () => events.push('tiles-spawned'));

            // Set up match and process cycle
            const matches = [{
                positions: [{ row: 0, col: 0 }],
                length: 3,
                type: TileType.TENNIS_BALL
            }];

            gameModel.processMatches(matches);
            gameModel.dropTiles();
            gameModel.fillEmptySpaces();

            expect(events).toEqual([
                'tiles-removed',
                'matches-processed',
                'tiles-dropped',
                'tiles-spawned'
            ]);
        });
    });

    describe('Tile Removal', () => {
        test('should throw error for invalid positions in removeTiles', () => {
            const invalidPositions = [
                { row: -1, col: 0 },
                { row: 0, col: -1 },
                { row: 8, col: 0 },
                { row: 0, col: 8 }
            ];

            invalidPositions.forEach(pos => {
                expect(() => gameModel.removeTiles([pos])).toThrow();
            });
        });

        test('should throw error for non-array input', () => {
            expect(() => gameModel.removeTiles(null)).toThrow();
            expect(() => gameModel.removeTiles(undefined)).toThrow();
            expect(() => gameModel.removeTiles('invalid')).toThrow();
            expect(() => gameModel.removeTiles({})).toThrow();
        });

        test('should handle empty positions array', () => {
            const removedTiles = gameModel.removeTiles([]);
            expect(removedTiles).toEqual([]);
        });

        test('should handle duplicate positions gracefully', () => {
            gameModel.setTile(0, 0, TileType.TENNIS_BALL);
            
            const positions = [
                { row: 0, col: 0 },
                { row: 0, col: 0 } // Duplicate
            ];

            const removedTiles = gameModel.removeTiles(positions);
            expect(removedTiles).toHaveLength(2);
            expect(gameModel.grid[0][0]).toBeNull();
        });
    });

    describe('Tile Dropping', () => {
        test('should calculate drop animations correctly', () => {
            // Create a grid with gaps - use proper 8x8 dimensions
            gameModel.grid = Array(8).fill(null).map(() => Array(8).fill(null));
            
            // Set up specific tiles with gaps
            gameModel.grid[0][0] = TileType.TENNIS_BALL;
            gameModel.grid[0][2] = TileType.RACKET;
            gameModel.grid[1][1] = TileType.TROPHY;
            gameModel.grid[2][0] = TileType.COURT;
            gameModel.grid[2][2] = TileType.SHOES;
            gameModel.grid[3][0] = TileType.NET;
            gameModel.grid[3][1] = TileType.TENNIS_BALL;
            gameModel.grid[3][2] = TileType.RACKET;

            const mockCallback = jest.fn();
            gameModel.on('tiles-dropped', mockCallback);

            const dropAnimations = gameModel.dropTiles();

            // Check that tiles have dropped correctly in column 0
            // The algorithm processes from bottom to top, so NET (row 3) goes to bottom first
            expect(gameModel.grid[7][0]).toBe(TileType.NET); // Dropped from row 3
            expect(gameModel.grid[6][0]).toBe(TileType.COURT); // Dropped from row 2
            expect(gameModel.grid[5][0]).toBe(TileType.TENNIS_BALL); // Dropped from row 0
            expect(gameModel.grid[0][0]).toBeNull(); // Now empty
            expect(gameModel.grid[1][0]).toBeNull(); // Now empty
            expect(gameModel.grid[2][0]).toBeNull(); // Now empty
            expect(gameModel.grid[3][0]).toBeNull(); // Now empty
            expect(gameModel.grid[4][0]).toBeNull(); // Now empty

            // Check column 1
            expect(gameModel.grid[7][1]).toBe(TileType.TENNIS_BALL); // Dropped from row 3
            expect(gameModel.grid[6][1]).toBe(TileType.TROPHY); // Dropped from row 1
            expect(gameModel.grid[0][1]).toBeNull(); // Now empty
            expect(gameModel.grid[1][1]).toBeNull(); // Now empty
            expect(gameModel.grid[2][1]).toBeNull(); // Now empty
            expect(gameModel.grid[3][1]).toBeNull(); // Now empty
            expect(gameModel.grid[4][1]).toBeNull(); // Now empty
            expect(gameModel.grid[5][1]).toBeNull(); // Now empty

            // Check column 2
            expect(gameModel.grid[7][2]).toBe(TileType.RACKET); // Dropped from row 3
            expect(gameModel.grid[6][2]).toBe(TileType.SHOES); // Dropped from row 2
            expect(gameModel.grid[5][2]).toBe(TileType.RACKET); // Dropped from row 0
            expect(gameModel.grid[0][2]).toBeNull(); // Now empty
            expect(gameModel.grid[1][2]).toBeNull(); // Now empty
            expect(gameModel.grid[2][2]).toBeNull(); // Now empty
            expect(gameModel.grid[3][2]).toBeNull(); // Now empty
            expect(gameModel.grid[4][2]).toBeNull(); // Now empty

            // Check animation data
            expect(dropAnimations.length).toBeGreaterThan(0);
            
            // Find specific animations
            const ballDrop = dropAnimations.find(anim => 
                anim.from.row === 0 && anim.from.col === 0 && anim.tile === TileType.TENNIS_BALL
            );
            expect(ballDrop).toBeDefined();
            expect(ballDrop.to.row).toBe(5);
            expect(ballDrop.distance).toBe(5);

            // Check event emission
            expect(mockCallback).toHaveBeenCalledWith({
                dropAnimations,
                grid: gameModel.grid
            });
        });

        test('should handle grid with no gaps', () => {
            // Grid with no null values
            const dropAnimations = gameModel.dropTiles();
            expect(dropAnimations).toEqual([]);
        });

        test('should handle completely empty column', () => {
            // Create grid with one completely empty column
            for (let row = 0; row < gameModel.height; row++) {
                gameModel.grid[row][0] = null;
            }

            const dropAnimations = gameModel.dropTiles();
            
            // Should have no animations for empty column
            const col0Animations = dropAnimations.filter(anim => anim.from.col === 0);
            expect(col0Animations).toEqual([]);
        });

        test('should handle single tile drop', () => {
            // Create grid with single tile that needs to drop
            gameModel.grid = Array(gameModel.height).fill(null).map(() => Array(gameModel.width).fill(null));
            gameModel.grid[0][0] = TileType.TENNIS_BALL;

            const dropAnimations = gameModel.dropTiles();

            expect(dropAnimations).toHaveLength(1);
            expect(dropAnimations[0]).toEqual({
                from: { row: 0, col: 0 },
                to: { row: gameModel.height - 1, col: 0 },
                tile: TileType.TENNIS_BALL,
                distance: gameModel.height - 1
            });

            expect(gameModel.grid[gameModel.height - 1][0]).toBe(TileType.TENNIS_BALL);
            expect(gameModel.grid[0][0]).toBeNull();
        });
    });

    describe('Fill Empty Spaces', () => {
        test('should fill empty spaces with new tiles', () => {
            // Create grid with empty spaces
            gameModel.grid = Array(gameModel.height).fill(null).map(() => Array(gameModel.width).fill(null));
            gameModel.grid[gameModel.height - 1][0] = TileType.TENNIS_BALL; // One tile at bottom

            const mockCallback = jest.fn();
            gameModel.on('tiles-spawned', mockCallback);

            const newTiles = gameModel.fillEmptySpaces();

            // Check that all empty spaces are filled
            for (let row = 0; row < gameModel.height; row++) {
                for (let col = 0; col < gameModel.width; col++) {
                    expect(gameModel.grid[row][col]).not.toBeNull();
                    expect(ALL_TILE_TYPES).toContain(gameModel.grid[row][col]);
                }
            }

            // Check new tiles data
            const expectedEmptySpaces = gameModel.width * gameModel.height - 1; // All except the one existing tile
            expect(newTiles).toHaveLength(expectedEmptySpaces);

            // Check that existing tile wasn't changed
            expect(gameModel.grid[gameModel.height - 1][0]).toBe(TileType.TENNIS_BALL);

            // Check spawn heights are calculated correctly
            const col0NewTiles = newTiles.filter(tile => tile.position.col === 0);
            expect(col0NewTiles).toHaveLength(gameModel.height - 1); // All rows except bottom
            
            // Spawn heights should be negative and decreasing
            col0NewTiles.forEach((tile, index) => {
                expect(tile.spawnHeight).toBe(-1 - index);
            });

            // Check event emission
            expect(mockCallback).toHaveBeenCalledWith({
                newTiles,
                grid: gameModel.grid
            });
        });

        test('should handle grid with no empty spaces', () => {
            // Grid is already full
            const newTiles = gameModel.fillEmptySpaces();
            expect(newTiles).toEqual([]);
        });

        test('should handle partially empty columns', () => {
            // Create grid with some empty spaces in different columns
            gameModel.grid[0][0] = null;
            gameModel.grid[1][0] = null;
            gameModel.grid[0][1] = null;
            gameModel.grid[2][2] = null;

            const newTiles = gameModel.fillEmptySpaces();

            expect(newTiles).toHaveLength(4);
            
            // Check that all empty spaces are now filled
            expect(gameModel.grid[0][0]).not.toBeNull();
            expect(gameModel.grid[1][0]).not.toBeNull();
            expect(gameModel.grid[0][1]).not.toBeNull();
            expect(gameModel.grid[2][2]).not.toBeNull();

            // Check spawn heights for column 0 (2 empty spaces)
            const col0Tiles = newTiles.filter(tile => tile.position.col === 0);
            expect(col0Tiles).toHaveLength(2);
            expect(col0Tiles[0].spawnHeight).toBe(-1);
            expect(col0Tiles[1].spawnHeight).toBe(-2);
        });
    });

    describe('Match Processing and Combo System', () => {
        test('should process matches and calculate score correctly', () => {
            const matches = [
                {
                    positions: [
                        { row: 0, col: 0 },
                        { row: 0, col: 1 },
                        { row: 0, col: 2 }
                    ],
                    type: TileType.TENNIS_BALL,
                    length: 3
                },
                {
                    positions: [
                        { row: 1, col: 0 },
                        { row: 1, col: 1 },
                        { row: 1, col: 2 },
                        { row: 1, col: 3 }
                    ],
                    type: TileType.RACKET,
                    length: 4
                }
            ];

            // Set up tiles in grid
            matches.forEach(match => {
                match.positions.forEach(pos => {
                    gameModel.setTile(pos.row, pos.col, match.type);
                });
            });

            const mockCallback = jest.fn();
            gameModel.on('matches-processed', mockCallback);

            const result = gameModel.processMatches(matches);

            // Check combo increment
            expect(gameModel.combo).toBe(1);

            // Check score calculation (100 + 200 = 300 for first combo)
            const expectedScore = 100 + 200; // 3-match + 4-match base scores
            expect(result.totalScore).toBe(expectedScore);
            expect(gameModel.score).toBe(expectedScore);

            // Check removed tiles
            expect(result.removedTiles).toHaveLength(7); // 3 + 4 positions
            expect(result.hasMatches).toBe(true);
            expect(result.combo).toBe(1);
            expect(result.comboMultiplier).toBe(1); // First combo has no multiplier

            // Check that tiles are removed from grid
            matches.forEach(match => {
                match.positions.forEach(pos => {
                    expect(gameModel.grid[pos.row][pos.col]).toBeNull();
                });
            });

            // Check event emission
            expect(mockCallback).toHaveBeenCalledWith({
                matches,
                totalScore: expectedScore,
                combo: 1,
                comboMultiplier: 1,
                removedTiles: result.removedTiles
            });
        });

        test('should handle combo multipliers correctly', () => {
            const match = {
                positions: [
                    { row: 0, col: 0 },
                    { row: 0, col: 1 },
                    { row: 0, col: 2 }
                ],
                type: TileType.TENNIS_BALL,
                length: 3
            };

            // Set up tiles
            match.positions.forEach(pos => {
                gameModel.setTile(pos.row, pos.col, match.type);
            });

            // First match (combo = 1, multiplier = 1)
            let result = gameModel.processMatches([match]);
            expect(result.combo).toBe(1);
            expect(result.comboMultiplier).toBe(1);
            expect(result.totalScore).toBe(100);

            // Reset tiles for second match
            match.positions.forEach(pos => {
                gameModel.setTile(pos.row, pos.col, match.type);
            });

            // Second match (combo = 2, multiplier = 1.5)
            result = gameModel.processMatches([match]);
            expect(result.combo).toBe(2);
            expect(result.comboMultiplier).toBe(1.5);
            expect(result.totalScore).toBe(150); // 100 * 1.5

            // Reset tiles for third match
            match.positions.forEach(pos => {
                gameModel.setTile(pos.row, pos.col, match.type);
            });

            // Third match (combo = 3, multiplier = 2.0)
            result = gameModel.processMatches([match]);
            expect(result.combo).toBe(3);
            expect(result.comboMultiplier).toBe(2.0);
            expect(result.totalScore).toBe(200); // 100 * 2.0
        });

        test('should cap combo multiplier at maximum', () => {
            // Set combo to high value to test cap
            gameModel.combo = 10;

            const match = {
                positions: [
                    { row: 0, col: 0 },
                    { row: 0, col: 1 },
                    { row: 0, col: 2 }
                ],
                type: TileType.TENNIS_BALL,
                length: 3
            };

            match.positions.forEach(pos => {
                gameModel.setTile(pos.row, pos.col, match.type);
            });

            const result = gameModel.processMatches([match]);
            expect(result.comboMultiplier).toBe(GameConfig.MAX_COMBO_MULTIPLIER);
            expect(result.totalScore).toBe(100 * GameConfig.MAX_COMBO_MULTIPLIER);
        });

        test('should reset combo when no matches', () => {
            gameModel.combo = 5;
            
            const result = gameModel.processMatches([]);
            
            expect(gameModel.combo).toBe(0);
            expect(result.totalScore).toBe(0);
            expect(result.hasMatches).toBe(false);
        });

        test('should handle overlapping match positions', () => {
            const matches = [
                {
                    positions: [
                        { row: 0, col: 0 },
                        { row: 0, col: 1 },
                        { row: 0, col: 2 }
                    ],
                    type: TileType.TENNIS_BALL,
                    length: 3
                },
                {
                    positions: [
                        { row: 0, col: 1 }, // Overlapping position
                        { row: 1, col: 1 },
                        { row: 2, col: 1 }
                    ],
                    type: TileType.TENNIS_BALL,
                    length: 3
                }
            ];

            // Set up tiles
            matches.forEach(match => {
                match.positions.forEach(pos => {
                    gameModel.setTile(pos.row, pos.col, match.type);
                });
            });

            const result = gameModel.processMatches(matches);

            // Should remove each position only once
            expect(result.removedTiles).toHaveLength(5); // 6 positions - 1 overlap
            
            // Check that overlapping position is only counted once
            const position01 = result.removedTiles.find(tile => 
                tile.position.row === 0 && tile.position.col === 1
            );
            expect(position01).toBeDefined();
        });

        test('should calculate score for different match lengths', () => {
            const testCases = [
                { length: 3, expectedBase: 100 },
                { length: 4, expectedBase: 200 },
                { length: 5, expectedBase: 500 },
                { length: 6, expectedBase: 500 }, // Should use max score
                { length: 10, expectedBase: 500 } // Should use max score
            ];

            testCases.forEach(({ length, expectedBase }) => {
                const score = gameModel.calculateMatchScore(length, 1);
                expect(score).toBe(expectedBase);
            });
        });

        test('should handle fractional combo multipliers correctly', () => {
            const score = gameModel.calculateMatchScore(3, 2.7);
            expect(score).toBe(Math.floor(100 * 2.7)); // Should floor the result
        });
    });

    describe('Error Handling', () => {
        test('should handle localStorage errors during high score loading', () => {
            Object.defineProperty(window, 'localStorage', {
                value: {
                    getItem: jest.fn(() => {
                        throw new Error('Storage error');
                    })
                },
                writable: true
            });

            expect(() => new GameModel()).not.toThrow();
        });

        test('should handle localStorage errors during high score saving', () => {
            mockStorage.setItem.mockImplementation(() => {
                throw new Error('Storage error');
            });

            expect(() => gameModel.saveHighScore()).not.toThrow();
        });

        test('should handle errors in tile removal gracefully', () => {
            const invalidPositions = [{ row: -1, col: 0 }];
            
            expect(() => gameModel.removeTiles(invalidPositions)).toThrow();
        });

        test('should handle errors in match processing gracefully', () => {
            // Test with invalid match data
            expect(() => gameModel.processMatches(null)).not.toThrow();
            expect(() => gameModel.processMatches(undefined)).not.toThrow();
            
            const result = gameModel.processMatches(null);
            expect(result.hasMatches).toBe(false);
        });
    });
});