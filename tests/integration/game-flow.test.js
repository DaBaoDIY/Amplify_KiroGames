// Tennis Match Puzzle - Integration Tests for Game Flow

import { GameModel } from '../../js/models/GameModel.js';
import { MatchEngine } from '../../js/models/MatchEngine.js';
import { GameView } from '../../js/views/GameView.js';
import { GameController } from '../../js/controllers/GameController.js';
import { GameState, TileType } from '../../js/utils/constants.js';
import { setupTestDOM, cleanupTestDOM, waitForAnimations } from '../setup.js';

describe('Game Flow Integration', () => {
    let gameModel;
    let matchEngine;
    let gameView;
    let gameController;
    let container;

    beforeEach(() => {
        setupTestDOM();
        container = document.getElementById('game-container');
        
        matchEngine = new MatchEngine();
        gameModel = new GameModel();
        gameView = new GameView(container);
        gameController = new GameController(gameModel, gameView);
    });

    afterEach(() => {
        cleanupTestDOM();
    });

    describe('Game Initialization Flow', () => {
        test('should initialize complete game system', () => {
            expect(gameModel.gameState).toBe(GameState.IDLE);
            expect(gameModel.score).toBe(0);
            expect(gameModel.level).toBe(1);
            expect(gameModel.grid).toHaveLength(8);
            expect(gameModel.grid[0]).toHaveLength(8);
        });

        test('should render initial grid in view', () => {
            gameView.renderGrid(gameModel.grid);
            
            const tiles = container.querySelectorAll('.tile');
            expect(tiles).toHaveLength(64);
        });

        test('should setup event listeners between components', () => {
            const mockCallback = jest.fn();
            gameModel.on('score-updated', mockCallback);
            
            gameModel.addScore(100);
            expect(mockCallback).toHaveBeenCalled();
        });
    });

    describe('Tile Selection Flow', () => {
        beforeEach(() => {
            gameView.renderGrid(gameModel.grid);
        });

        test('should handle first tile selection', () => {
            const position = { row: 2, col: 3 };
            
            gameController.handleTileClick(position);
            
            expect(gameModel.selectedTile).toEqual(position);
            expect(gameModel.gameState).toBe(GameState.SELECTING);
            
            const tile = gameView.getTileElement(position);
            expect(tile.classList.contains('selected')).toBe(true);
        });

        test('should handle tile deselection', () => {
            const position = { row: 2, col: 3 };
            
            // Select tile
            gameController.handleTileClick(position);
            expect(gameModel.selectedTile).toEqual(position);
            
            // Click same tile to deselect
            gameController.handleTileClick(position);
            expect(gameModel.selectedTile).toBeNull();
            expect(gameModel.gameState).toBe(GameState.IDLE);
            
            const tile = gameView.getTileElement(position);
            expect(tile.classList.contains('selected')).toBe(false);
        });

        test('should handle selection change', () => {
            const pos1 = { row: 2, col: 3 };
            const pos2 = { row: 4, col: 5 };
            
            // Select first tile
            gameController.handleTileClick(pos1);
            expect(gameModel.selectedTile).toEqual(pos1);
            
            // Select different non-adjacent tile
            gameController.handleTileClick(pos2);
            expect(gameModel.selectedTile).toEqual(pos2);
            
            const tile1 = gameView.getTileElement(pos1);
            const tile2 = gameView.getTileElement(pos2);
            expect(tile1.classList.contains('selected')).toBe(false);
            expect(tile2.classList.contains('selected')).toBe(true);
        });
    });

    describe('Match Detection Integration', () => {
        test('should detect matches in model grid', () => {
            // Create a grid with known matches
            gameModel.grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy'],
                ['trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court'],
                ['court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes'],
                ['shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'],
                ['net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball'],
                ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy']
            ];

            const matches = matchEngine.findAllMatches(gameModel.grid);
            expect(matches.length).toBeGreaterThan(0);
            
            const horizontalMatch = matches.find(m => m.direction === 'horizontal');
            expect(horizontalMatch).toBeDefined();
            expect(horizontalMatch.type).toBe('tennis-ball');
            expect(horizontalMatch.length).toBe(3);
        });

        test('should validate moves using match engine', () => {
            // Create a grid where swapping creates a match
            gameModel.grid = [
                ['tennis-ball', 'racket', 'tennis-ball', 'tennis-ball', 'trophy', 'court', 'shoes', 'net'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy'],
                ['trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court'],
                ['court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes'],
                ['shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'],
                ['net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball'],
                ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
                ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy']
            ];

            const from = { row: 0, col: 1 }; // racket
            const to = { row: 0, col: 0 };   // tennis-ball
            
            const isValid = matchEngine.isValidMove(gameModel.grid, from, to);
            expect(isValid).toBe(true);
        });

        test('should calculate correct scores for matches', () => {
            const score3 = matchEngine.calculateScore(3);
            const score4 = matchEngine.calculateScore(4);
            const score5 = matchEngine.calculateScore(5);
            
            expect(score3).toBe(100);
            expect(score4).toBe(200);
            expect(score5).toBe(500);
        });
    });

    describe('Score Management Integration', () => {
        test('should update score and view when points added', () => {
            const mockRenderScore = jest.spyOn(gameView, 'renderScore');
            
            gameModel.addScore(300);
            
            expect(gameModel.score).toBe(300);
            expect(mockRenderScore).toHaveBeenCalledWith(300, 300); // score, highScore
        });

        test('should update high score when exceeded', () => {
            gameModel.highScore = 500;
            
            gameModel.addScore(600);
            
            expect(gameModel.score).toBe(600);
            expect(gameModel.highScore).toBe(600);
        });

        test('should maintain high score when not exceeded', () => {
            gameModel.highScore = 1000;
            
            gameModel.addScore(500);
            
            expect(gameModel.score).toBe(500);
            expect(gameModel.highScore).toBe(1000);
        });
    });

    describe('Game State Management Integration', () => {
        test('should handle game start flow', () => {
            const mockRenderGrid = jest.spyOn(gameView, 'renderGrid');
            
            gameController.startGame();
            
            expect(gameModel.gameState).toBe(GameState.IDLE);
            expect(gameModel.score).toBe(0);
            expect(gameModel.level).toBe(1);
            expect(mockRenderGrid).toHaveBeenCalled();
        });

        test('should handle game pause flow', () => {
            gameModel.gameState = GameState.IDLE;
            
            gameController.togglePause();
            
            expect(gameModel.gameState).toBe(GameState.PAUSED);
            
            const gameGrid = container.querySelector('.game-grid');
            expect(gameGrid.classList.contains('paused')).toBe(true);
        });

        test('should handle game resume flow', () => {
            gameModel.gameState = GameState.PAUSED;
            
            gameController.togglePause();
            
            expect(gameModel.gameState).toBe(GameState.IDLE);
            
            const gameGrid = container.querySelector('.game-grid');
            expect(gameGrid.classList.contains('paused')).toBe(false);
        });

        test('should handle game over flow', () => {
            const mockShowModal = jest.spyOn(gameView, 'showGameOverModal');
            gameModel.score = 1500;
            
            gameController.handleStateChange(GameState.IDLE, GameState.GAME_OVER);
            
            expect(mockShowModal).toHaveBeenCalledWith(1500);
            
            const gameGrid = container.querySelector('.game-grid');
            expect(gameGrid.classList.contains('game-over')).toBe(true);
        });
    });

    describe('User Interaction Integration', () => {
        beforeEach(() => {
            gameView.renderGrid(gameModel.grid);
        });

        test('should handle button clicks through controller', () => {
            const startButton = container.querySelector('#start-game');
            const mockStartGame = jest.spyOn(gameController, 'startGame');
            
            startButton.click();
            
            expect(mockStartGame).toHaveBeenCalled();
        });

        test('should handle tile clicks through view events', () => {
            const mockHandleTileClick = jest.spyOn(gameController, 'handleTileClick');
            const position = { row: 1, col: 2 };
            
            // Simulate tile click event
            const event = new CustomEvent('tile-clicked', { 
                detail: { position } 
            });
            container.dispatchEvent(event);
            
            expect(mockHandleTileClick).toHaveBeenCalledWith(position);
        });

        test('should handle keyboard input through controller', () => {
            const mockDeselectTile = jest.spyOn(gameController, 'deselectTile');
            
            const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
            document.dispatchEvent(escapeEvent);
            
            expect(mockDeselectTile).toHaveBeenCalled();
        });
    });

    describe('Error Handling Integration', () => {
        test('should handle model errors gracefully', () => {
            expect(() => {
                gameModel.getTile(-1, 0);
            }).toThrow();
            
            // Game should continue functioning
            expect(gameModel.gameState).toBe(GameState.IDLE);
        });

        test('should handle view rendering errors', () => {
            // Mock appendChild to fail
            const originalAppendChild = gameView.gameGrid.appendChild;
            gameView.gameGrid.appendChild = jest.fn(() => {
                throw new Error('DOM error');
            });

            expect(() => {
                gameView.renderGrid([[TileType.TENNIS_BALL]]);
            }).toThrow();

            // Restore
            gameView.gameGrid.appendChild = originalAppendChild;
        });

        test('should handle controller errors in event handlers', () => {
            // Mock selectTile to throw error
            jest.spyOn(gameController, 'selectTile').mockImplementation(() => {
                throw new Error('Selection error');
            });

            expect(() => {
                gameController.handleTileClick({ row: 1, col: 1 });
            }).not.toThrow(); // Should be caught by error handler
        });
    });

    describe('Performance Integration', () => {
        test('should handle large grid operations efficiently', () => {
            const startTime = performance.now();
            
            // Perform multiple operations
            for (let i = 0; i < 100; i++) {
                const matches = matchEngine.findAllMatches(gameModel.grid);
                gameModel.addScore(10);
            }
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            // Should complete within reasonable time (adjust threshold as needed)
            expect(duration).toBeLessThan(1000); // 1 second
        });

        test('should handle rapid user interactions', () => {
            const positions = [
                { row: 0, col: 0 },
                { row: 0, col: 1 },
                { row: 1, col: 0 },
                { row: 1, col: 1 }
            ];

            // Rapid clicks should not break the system
            positions.forEach(pos => {
                gameController.handleTileClick(pos);
            });

            // Game should still be in valid state
            expect(Object.values(GameState)).toContain(gameModel.gameState);
        });
    });

    describe('Memory Management Integration', () => {
        test('should clean up event listeners properly', () => {
            const callback = jest.fn();
            gameModel.on('test-event', callback);
            
            gameModel.emit('test-event');
            expect(callback).toHaveBeenCalledTimes(1);
            
            gameModel.off('test-event', callback);
            gameModel.emit('test-event');
            expect(callback).toHaveBeenCalledTimes(1); // Should not be called again
        });

        test('should handle game reset without memory leaks', () => {
            // Add some state
            gameModel.addScore(1000);
            gameModel.selectedTile = { row: 1, col: 1 };
            gameModel.setState(GameState.SELECTING);
            
            // Reset game
            gameModel.reset();
            
            // Should be back to initial state
            expect(gameModel.score).toBe(0);
            expect(gameModel.selectedTile).toBeNull();
            expect(gameModel.gameState).toBe(GameState.IDLE);
        });
    });

    describe('Cross-Component Communication', () => {
        test('should propagate model changes to view through controller', () => {
            const mockRenderScore = jest.spyOn(gameView, 'renderScore');
            
            // Model change should trigger view update
            gameModel.addScore(500);
            
            expect(mockRenderScore).toHaveBeenCalledWith(500, 500);
        });

        test('should handle view events in controller', () => {
            const mockSelectTile = jest.spyOn(gameController, 'selectTile');
            
            // View event should trigger controller action
            const position = { row: 2, col: 3 };
            gameController.handleTileClick(position);
            
            expect(mockSelectTile).toHaveBeenCalledWith(position);
        });

        test('should coordinate between all components for complex operations', () => {
            const mockRenderGrid = jest.spyOn(gameView, 'renderGrid');
            const mockClearSelections = jest.spyOn(gameView, 'clearSelections');
            
            // Complex operation: game restart
            gameController.restartGame();
            
            expect(mockRenderGrid).toHaveBeenCalled();
            expect(mockClearSelections).toHaveBeenCalled();
            expect(gameModel.gameState).toBe(GameState.IDLE);
        });
    });
});