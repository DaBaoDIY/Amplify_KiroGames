// Tennis Match Puzzle - End-to-End Complete Game Flow Tests

import { GameModel } from '../../js/models/GameModel.js';
import { MatchEngine } from '../../js/models/MatchEngine.js';
import { GameView } from '../../js/views/GameView.js';
import { GameController } from '../../js/controllers/GameController.js';
import { GameState, TileType } from '../../js/utils/constants.js';
import { setupTestDOM, cleanupTestDOM, waitForAnimations } from '../setup.js';

describe('End-to-End Complete Game Flow', () => {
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

    describe('Complete Game Session', () => {
        test('should complete full game session from start to game over', async () => {
            // 1. Initialize game
            expect(gameModel.gameState).toBe(GameState.IDLE);
            expect(gameModel.score).toBe(0);
            
            // 2. Start game
            gameController.startGame();
            expect(gameModel.gameState).toBe(GameState.IDLE);
            
            // 3. Render initial grid
            gameView.renderGrid(gameModel.grid);
            const tiles = container.querySelectorAll('.tile');
            expect(tiles).toHaveLength(64);
            
            // 4. Simulate multiple valid moves and matches
            let moveCount = 0;
            let totalScore = 0;
            
            for (let attempt = 0; attempt < 20; attempt++) {
                const validMove = findValidMove(gameModel.grid, matchEngine);
                
                if (validMove) {
                    const { from, to } = validMove;
                    
                    // Select first tile
                    gameController.handleTileClick(from);
                    expect(gameModel.selectedTile).toEqual(from);
                    expect(gameModel.gameState).toBe(GameState.SELECTING);
                    
                    // Select second tile to make move
                    const initialScore = gameModel.score;
                    gameController.handleTileClick(to);
                    
                    // Wait for animations to complete
                    await waitForAnimations();
                    
                    // Verify move was processed
                    expect(gameModel.score).toBeGreaterThanOrEqual(initialScore);
                    totalScore = gameModel.score;
                    moveCount++;
                    
                    // Verify grid state is valid
                    expect(gameModel.grid).toHaveLength(8);
                    expect(gameModel.grid[0]).toHaveLength(8);
                    
                    // Verify no invalid tiles
                    for (let row = 0; row < 8; row++) {
                        for (let col = 0; col < 8; col++) {
                            expect(Object.values(TileType)).toContain(gameModel.grid[row][col]);
                        }
                    }
                }
            }
            
            // 5. Verify game progression
            expect(moveCount).toBeGreaterThan(0);
            expect(totalScore).toBeGreaterThan(0);
            
            // 6. Test game over scenario
            // Force no valid moves by creating a deadlock grid
            gameModel.grid = createDeadlockGrid();
            
            const hasValidMoves = matchEngine.hasValidMoves(gameModel.grid);
            expect(hasValidMoves).toBe(false);
            
            // 7. Trigger game over check
            gameController.checkGameOver();
            expect(gameModel.gameState).toBe(GameState.GAME_OVER);
            
            // 8. Verify final state
            expect(gameModel.score).toBe(totalScore);
            expect(gameModel.moves).toBe(moveCount);
        });

        test('should handle rapid user interactions without breaking', async () => {
            gameController.startGame();
            gameView.renderGrid(gameModel.grid);
            
            // Simulate rapid clicking
            const positions = [
                { row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 },
                { row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 },
                { row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 }
            ];
            
            // Rapid fire clicks
            for (let i = 0; i < 3; i++) {
                positions.forEach(pos => {
                    gameController.handleTileClick(pos);
                });
            }
            
            // Game should still be in valid state
            expect(Object.values(GameState)).toContain(gameModel.gameState);
            expect(gameModel.grid).toHaveLength(8);
            expect(gameModel.grid[0]).toHaveLength(8);
        });

        test('should maintain game state consistency during complex operations', async () => {
            gameController.startGame();
            gameView.renderGrid(gameModel.grid);
            
            // Perform multiple operations simultaneously
            const operations = [
                () => gameController.handleTileClick({ row: 1, col: 1 }),
                () => gameController.handleTileClick({ row: 1, col: 2 }),
                () => gameModel.addScore(100),
                () => gameView.renderScore(gameModel.score, gameModel.highScore),
                () => gameController.togglePause(),
                () => gameController.togglePause()
            ];
            
            // Execute operations
            operations.forEach(op => op());
            
            // Verify consistency
            expect(gameModel.score).toBeGreaterThanOrEqual(0);
            expect(gameModel.level).toBeGreaterThanOrEqual(1);
            expect(Object.values(GameState)).toContain(gameModel.gameState);
        });
    });

    describe('Score and Progression System', () => {
        test('should correctly calculate and accumulate scores throughout game', async () => {
            gameController.startGame();
            
            let expectedScore = 0;
            
            // Test different match lengths
            const testMatches = [
                { length: 3, expectedPoints: 100 },
                { length: 4, expectedPoints: 200 },
                { length: 5, expectedPoints: 500 }
            ];
            
            for (const match of testMatches) {
                const initialScore = gameModel.score;
                const points = matchEngine.calculateScore(match.length);
                gameModel.addScore(points);
                
                expectedScore += match.expectedPoints;
                expect(gameModel.score).toBe(initialScore + match.expectedPoints);
            }
            
            expect(gameModel.score).toBe(expectedScore);
        });

        test('should handle high score tracking correctly', () => {
            gameController.startGame();
            
            // Set initial high score
            gameModel.highScore = 1000;
            
            // Score below high score
            gameModel.addScore(500);
            expect(gameModel.highScore).toBe(1000);
            
            // Score above high score
            gameModel.addScore(600); // Total: 1100
            expect(gameModel.highScore).toBe(1100);
            expect(gameModel.score).toBe(1100);
        });

        test('should handle level progression correctly', () => {
            gameController.startGame();
            
            // Simulate reaching level thresholds
            const levelThresholds = [1000, 2500, 5000, 10000];
            
            levelThresholds.forEach((threshold, index) => {
                gameModel.score = threshold;
                gameModel.updateLevel();
                expect(gameModel.level).toBe(index + 2); // Level starts at 1
            });
        });
    });

    describe('Animation and Visual Feedback', () => {
        test('should complete all animations without errors', async () => {
            gameController.startGame();
            gameView.renderGrid(gameModel.grid);
            
            // Test swap animation
            const pos1 = { row: 0, col: 0 };
            const pos2 = { row: 0, col: 1 };
            
            await expect(gameView.animateSwap(pos1, pos2)).resolves.not.toThrow();
            
            // Test match animation
            const matchPositions = [
                { row: 1, col: 0 },
                { row: 1, col: 1 },
                { row: 1, col: 2 }
            ];
            
            await expect(gameView.animateMatch(matchPositions)).resolves.not.toThrow();
            
            // Test drop animation
            const dropAnimations = [
                { from: { row: 0, col: 0 }, to: { row: 1, col: 0 }, tile: TileType.TENNIS_BALL }
            ];
            
            await expect(gameView.animateDrop(dropAnimations)).resolves.not.toThrow();
        });

        test('should provide appropriate visual feedback for all interactions', () => {
            gameController.startGame();
            gameView.renderGrid(gameModel.grid);
            
            const position = { row: 2, col: 3 };
            
            // Test selection feedback
            gameController.handleTileClick(position);
            const tile = gameView.getTileElement(position);
            expect(tile.classList.contains('selected')).toBe(true);
            
            // Test hover feedback
            const hoverEvent = new MouseEvent('mouseenter');
            tile.dispatchEvent(hoverEvent);
            expect(tile.classList.contains('hover')).toBe(true);
            
            // Test deselection feedback
            gameController.handleTileClick(position);
            expect(tile.classList.contains('selected')).toBe(false);
        });
    });

    describe('Error Recovery and Resilience', () => {
        test('should recover from rendering errors gracefully', () => {
            gameController.startGame();
            
            // Simulate DOM manipulation error
            const originalAppendChild = container.appendChild;
            container.appendChild = jest.fn(() => {
                throw new Error('DOM manipulation failed');
            });
            
            // Should not crash the game
            expect(() => {
                gameView.renderGrid(gameModel.grid);
            }).not.toThrow();
            
            // Restore original function
            container.appendChild = originalAppendChild;
            
            // Game should still be functional
            expect(gameModel.gameState).toBe(GameState.IDLE);
        });

        test('should handle invalid game states gracefully', () => {
            gameController.startGame();
            
            // Force invalid state
            gameModel.gameState = 'invalid-state';
            
            // Should handle gracefully
            expect(() => {
                gameController.handleTileClick({ row: 0, col: 0 });
            }).not.toThrow();
            
            // Should reset to valid state
            expect(Object.values(GameState)).toContain(gameModel.gameState);
        });

        test('should recover from corrupted grid data', () => {
            gameController.startGame();
            
            // Corrupt grid data
            gameModel.grid[0][0] = 'invalid-tile-type';
            
            // Should detect and fix corruption
            gameModel.validateGrid();
            
            // Grid should be valid again
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    expect(Object.values(TileType)).toContain(gameModel.grid[row][col]);
                }
            }
        });
    });

    describe('Memory Management and Performance', () => {
        test('should not create memory leaks during extended gameplay', () => {
            const initialMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
            
            gameController.startGame();
            
            // Simulate extended gameplay
            for (let i = 0; i < 100; i++) {
                gameView.renderGrid(gameModel.grid);
                gameModel.addScore(10);
                
                // Trigger garbage collection if available
                if (global.gc) {
                    global.gc();
                }
            }
            
            const finalMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
            
            // Memory usage should not grow excessively
            if (performance.memory) {
                const memoryGrowth = finalMemory - initialMemory;
                expect(memoryGrowth).toBeLessThan(10 * 1024 * 1024); // Less than 10MB growth
            }
        });

        test('should maintain consistent performance during gameplay', () => {
            gameController.startGame();
            
            const performanceMetrics = [];
            
            // Measure performance of multiple operations
            for (let i = 0; i < 50; i++) {
                const startTime = performance.now();
                
                // Perform typical game operations
                gameView.renderGrid(gameModel.grid);
                const matches = matchEngine.findAllMatches(gameModel.grid);
                gameModel.addScore(matches.length * 100);
                
                const endTime = performance.now();
                performanceMetrics.push(endTime - startTime);
            }
            
            // Calculate average performance
            const averageTime = performanceMetrics.reduce((a, b) => a + b, 0) / performanceMetrics.length;
            
            // Should complete operations quickly
            expect(averageTime).toBeLessThan(50); // Less than 50ms average
            
            // Performance should be consistent (low variance)
            const variance = performanceMetrics.reduce((acc, time) => {
                return acc + Math.pow(time - averageTime, 2);
            }, 0) / performanceMetrics.length;
            
            expect(Math.sqrt(variance)).toBeLessThan(25); // Low standard deviation
        });
    });
});

// Helper functions
function findValidMove(grid, matchEngine) {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 7; col++) {
            const from = { row, col };
            const to = { row, col: col + 1 };
            
            if (matchEngine.isValidMove(grid, from, to)) {
                return { from, to };
            }
        }
    }
    
    for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 8; col++) {
            const from = { row, col };
            const to = { row: row + 1, col };
            
            if (matchEngine.isValidMove(grid, from, to)) {
                return { from, to };
            }
        }
    }
    
    return null;
}

function createDeadlockGrid() {
    // Create a grid with no possible matches
    return [
        ['tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket'],
        ['racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball'],
        ['tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket'],
        ['racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball'],
        ['tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket'],
        ['racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball'],
        ['tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket'],
        ['racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball', 'racket', 'tennis-ball']
    ];
}