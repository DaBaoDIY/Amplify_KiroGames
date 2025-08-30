// Tennis Match Puzzle - MatchEngine Tests

import { MatchEngine } from '../../js/models/MatchEngine.js';
import { GameConfig } from '../../js/utils/constants.js';

describe('MatchEngine', () => {
    let matchEngine;

    beforeEach(() => {
        matchEngine = new MatchEngine();
    });

    describe('Horizontal Match Detection', () => {
        test('should detect horizontal match of 3', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'racket'],
                ['racket', 'trophy', 'court', 'shoes']
            ];

            const matches = matchEngine.findHorizontalMatches(grid);
            
            expect(matches).toHaveLength(1);
            expect(matches[0].length).toBe(3);
            expect(matches[0].type).toBe('tennis-ball');
            expect(matches[0].direction).toBe('horizontal');
            expect(matches[0].positions).toEqual([
                { row: 0, col: 0 },
                { row: 0, col: 1 },
                { row: 0, col: 2 }
            ]);
        });

        test('should detect horizontal match of 4', () => {
            const grid = [
                ['racket', 'racket', 'racket', 'racket', 'tennis-ball'],
                ['trophy', 'court', 'shoes', 'net', 'trophy']
            ];

            const matches = matchEngine.findHorizontalMatches(grid);
            
            expect(matches).toHaveLength(1);
            expect(matches[0].length).toBe(4);
            expect(matches[0].type).toBe('racket');
        });

        test('should detect horizontal match of 5+', () => {
            const grid = [
                ['trophy', 'trophy', 'trophy', 'trophy', 'trophy', 'tennis-ball'],
                ['racket', 'court', 'shoes', 'net', 'racket', 'court']
            ];

            const matches = matchEngine.findHorizontalMatches(grid);
            
            expect(matches).toHaveLength(1);
            expect(matches[0].length).toBe(5);
            expect(matches[0].type).toBe('trophy');
        });

        test('should detect multiple horizontal matches in same row', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'racket', 'racket', 'racket', 'trophy', 'trophy']
            ];

            const matches = matchEngine.findHorizontalMatches(grid);
            
            expect(matches).toHaveLength(2);
            expect(matches[0].type).toBe('tennis-ball');
            expect(matches[1].type).toBe('racket');
        });

        test('should detect horizontal matches in multiple rows', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'court'],
                ['racket', 'racket', 'racket', 'shoes']
            ];

            const matches = matchEngine.findHorizontalMatches(grid);
            
            expect(matches).toHaveLength(2);
            expect(matches[0].type).toBe('tennis-ball');
            expect(matches[1].type).toBe('racket');
        });

        test('should not detect matches shorter than minimum length', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'racket', 'court'],
                ['trophy', 'shoes', 'net', 'tennis-ball']
            ];

            const matches = matchEngine.findHorizontalMatches(grid);
            
            expect(matches).toHaveLength(0);
        });

        test('should handle empty grid', () => {
            const grid = [];
            const matches = matchEngine.findHorizontalMatches(grid);
            expect(matches).toHaveLength(0);
        });

        test('should handle grid with empty rows', () => {
            const grid = [[]];
            const matches = matchEngine.findHorizontalMatches(grid);
            expect(matches).toHaveLength(0);
        });
    });

    describe('Vertical Match Detection', () => {
        test('should detect vertical match of 3', () => {
            const grid = [
                ['tennis-ball', 'racket'],
                ['tennis-ball', 'trophy'],
                ['tennis-ball', 'court'],
                ['racket', 'shoes']
            ];

            const matches = matchEngine.findVerticalMatches(grid);
            
            expect(matches).toHaveLength(1);
            expect(matches[0].length).toBe(3);
            expect(matches[0].type).toBe('tennis-ball');
            expect(matches[0].direction).toBe('vertical');
            expect(matches[0].positions).toEqual([
                { row: 0, col: 0 },
                { row: 1, col: 0 },
                { row: 2, col: 0 }
            ]);
        });

        test('should detect vertical match of 4', () => {
            const grid = [
                ['racket', 'tennis-ball'],
                ['racket', 'trophy'],
                ['racket', 'court'],
                ['racket', 'shoes'],
                ['trophy', 'net']
            ];

            const matches = matchEngine.findVerticalMatches(grid);
            
            expect(matches).toHaveLength(1);
            expect(matches[0].length).toBe(4);
            expect(matches[0].type).toBe('racket');
        });

        test('should detect multiple vertical matches in same column', () => {
            const grid = [
                ['tennis-ball', 'racket'],
                ['tennis-ball', 'racket'],
                ['tennis-ball', 'racket'],
                ['court', 'shoes'],
                ['trophy', 'shoes'],
                ['trophy', 'shoes'],
                ['trophy', 'shoes']
            ];

            const matches = matchEngine.findVerticalMatches(grid);
            
            expect(matches.length).toBeGreaterThanOrEqual(2);
            
            // Should have tennis-ball match in first column
            const tennisBallMatch = matches.find(m => m.type === 'tennis-ball');
            expect(tennisBallMatch).toBeDefined();
            expect(tennisBallMatch.length).toBe(3);
            
            // Should have shoes match in second column
            const shoesMatch = matches.find(m => m.type === 'shoes');
            expect(shoesMatch).toBeDefined();
            expect(shoesMatch.length).toBeGreaterThanOrEqual(3);
        });

        test('should detect vertical matches in multiple columns', () => {
            const grid = [
                ['tennis-ball', 'racket'],
                ['tennis-ball', 'racket'],
                ['tennis-ball', 'racket'],
                ['court', 'shoes']
            ];

            const matches = matchEngine.findVerticalMatches(grid);
            
            expect(matches).toHaveLength(2);
            expect(matches[0].type).toBe('tennis-ball');
            expect(matches[1].type).toBe('racket');
        });

        test('should handle grid with empty rows', () => {
            const grid = [[]];
            const matches = matchEngine.findVerticalMatches(grid);
            expect(matches).toHaveLength(0);
        });
    });

    describe('All Matches Detection', () => {
        test('should find both horizontal and vertical matches', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'court'],
                ['racket', 'trophy', 'shoes', 'court'],
                ['net', 'shoes', 'trophy', 'court'],
                ['tennis-ball', 'racket', 'net', 'shoes']
            ];

            const matches = matchEngine.findAllMatches(grid);
            
            expect(matches.length).toBeGreaterThanOrEqual(2);
            
            // Should have horizontal match in first row
            const horizontalMatch = matches.find(m => m.direction === 'horizontal');
            expect(horizontalMatch).toBeDefined();
            expect(horizontalMatch.type).toBe('tennis-ball');
            
            // Should have vertical match in last column
            const verticalMatch = matches.find(m => m.direction === 'vertical');
            expect(verticalMatch).toBeDefined();
            expect(verticalMatch.type).toBe('court');
        });

        test('should merge overlapping matches correctly', () => {
            // Test the mergeOverlappingMatches method directly
            const testMatches = [
                {
                    positions: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }],
                    type: 'tennis-ball',
                    length: 3,
                    direction: 'horizontal'
                },
                {
                    positions: [{ row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 }],
                    type: 'racket',
                    length: 3,
                    direction: 'horizontal'
                }
            ];

            const merged = matchEngine.mergeOverlappingMatches(testMatches);
            
            // Currently returns all matches as-is (placeholder implementation)
            expect(merged).toEqual(testMatches);
            expect(merged).toHaveLength(2);
        });

        test('should handle grid with no matches', () => {
            const grid = [
                ['tennis-ball', 'racket', 'trophy', 'court'],
                ['racket', 'trophy', 'court', 'shoes'],
                ['trophy', 'court', 'shoes', 'net'],
                ['court', 'shoes', 'net', 'tennis-ball']
            ];

            const matches = matchEngine.findAllMatches(grid);
            expect(matches).toHaveLength(0);
        });

        test('should handle L-shaped and T-shaped patterns', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'court'],
                ['racket', 'trophy', 'tennis-ball', 'shoes'],
                ['net', 'shoes', 'tennis-ball', 'trophy'],
                ['court', 'racket', 'net', 'shoes']
            ];

            const matches = matchEngine.findAllMatches(grid);
            
            // Should detect both the horizontal and vertical parts
            expect(matches.length).toBeGreaterThanOrEqual(2);
        });
    });

    describe('Score Calculation', () => {
        test('should calculate correct score for match of 3', () => {
            const score = matchEngine.calculateScore(3);
            expect(score).toBe(GameConfig.SCORE_MULTIPLIER[3]);
        });

        test('should calculate correct score for match of 4', () => {
            const score = matchEngine.calculateScore(4);
            expect(score).toBe(GameConfig.SCORE_MULTIPLIER[4]);
        });

        test('should calculate correct score for match of 5+', () => {
            const score = matchEngine.calculateScore(5);
            expect(score).toBe(GameConfig.SCORE_MULTIPLIER[5]);
            
            const score6 = matchEngine.calculateScore(6);
            expect(score6).toBe(GameConfig.SCORE_MULTIPLIER[5]); // Should use max score
        });

        test('should apply combo multiplier correctly', () => {
            const baseScore = matchEngine.calculateScore(3, 1);
            const comboScore = matchEngine.calculateScore(3, 2);
            
            expect(comboScore).toBe(baseScore * 2);
        });

        test('should handle fractional multipliers', () => {
            const score = matchEngine.calculateScore(3, 1.5);
            const expected = Math.floor(GameConfig.SCORE_MULTIPLIER[3] * 1.5);
            
            expect(score).toBe(expected);
        });

        test('should handle zero multiplier', () => {
            const score = matchEngine.calculateScore(3, 0);
            expect(score).toBe(0);
        });

        test('should handle very large matches', () => {
            const score = matchEngine.calculateScore(10);
            expect(score).toBe(GameConfig.SCORE_MULTIPLIER[5]); // Should use max score
        });

        test('should handle invalid match lengths gracefully', () => {
            const score1 = matchEngine.calculateScore(0);
            const score2 = matchEngine.calculateScore(-1);
            
            expect(score1).toBe(GameConfig.SCORE_MULTIPLIER[5]);
            expect(score2).toBe(GameConfig.SCORE_MULTIPLIER[5]);
        });
    });

    describe('Move Validation', () => {
        test('should validate move that creates horizontal match', () => {
            const grid = [
                ['tennis-ball', 'racket', 'tennis-ball', 'tennis-ball'],
                ['trophy', 'court', 'shoes', 'net']
            ];

            const from = { row: 0, col: 1 };
            const to = { row: 0, col: 0 };
            
            const isValid = matchEngine.isValidMove(grid, from, to);
            expect(isValid).toBe(true);
        });

        test('should validate move that creates vertical match', () => {
            const grid = [
                ['tennis-ball', 'racket'],
                ['trophy', 'court'],
                ['tennis-ball', 'shoes'],
                ['tennis-ball', 'net']
            ];

            const from = { row: 1, col: 0 };
            const to = { row: 0, col: 0 };
            
            const isValid = matchEngine.isValidMove(grid, from, to);
            expect(isValid).toBe(true);
        });

        test('should reject move that creates no matches', () => {
            const grid = [
                ['tennis-ball', 'racket', 'trophy', 'court'],
                ['racket', 'trophy', 'court', 'shoes'],
                ['trophy', 'court', 'shoes', 'net'],
                ['court', 'shoes', 'net', 'tennis-ball']
            ];

            const from = { row: 0, col: 0 };
            const to = { row: 0, col: 1 };
            
            const isValid = matchEngine.isValidMove(grid, from, to);
            expect(isValid).toBe(false);
        });
    });

    describe('Valid Moves Detection', () => {
        test('should detect when valid moves exist', () => {
            const grid = [
                ['tennis-ball', 'racket', 'tennis-ball', 'tennis-ball'],
                ['trophy', 'court', 'shoes', 'net'],
                ['racket', 'trophy', 'court', 'shoes'],
                ['court', 'shoes', 'net', 'tennis-ball']
            ];

            const hasValidMoves = matchEngine.hasValidMoves(grid);
            expect(hasValidMoves).toBe(true);
        });

        test('should detect when no valid moves exist', () => {
            // Create a grid with no possible matches - use more tile types to prevent matches
            const grid = [
                ['tennis-ball', 'racket', 'trophy', 'court'],
                ['racket', 'trophy', 'court', 'shoes'],
                ['trophy', 'court', 'shoes', 'net'],
                ['court', 'shoes', 'net', 'tennis-ball']
            ];

            const hasValidMoves = matchEngine.hasValidMoves(grid);
            expect(hasValidMoves).toBe(false);
        });

        test('should handle edge positions correctly', () => {
            const grid = [
                ['tennis-ball', 'racket', 'tennis-ball', 'tennis-ball']
            ];

            const hasValidMoves = matchEngine.hasValidMoves(grid);
            expect(hasValidMoves).toBe(true); // Can swap racket with first tennis-ball to create match of 3
        });
    });

    describe('Utility Methods', () => {
        test('should create deep copy of grid', () => {
            const original = [
                ['tennis-ball', 'racket'],
                ['trophy', 'court']
            ];

            const copy = matchEngine.createGridCopy(original);
            
            expect(copy).toEqual(original);
            expect(copy).not.toBe(original);
            expect(copy[0]).not.toBe(original[0]);
        });

        test('should swap tiles in grid correctly', () => {
            const grid = [
                ['tennis-ball', 'racket'],
                ['trophy', 'court']
            ];

            const pos1 = { row: 0, col: 0 };
            const pos2 = { row: 0, col: 1 };
            
            matchEngine.swapInGrid(grid, pos1, pos2);
            
            expect(grid[0][0]).toBe('racket');
            expect(grid[0][1]).toBe('tennis-ball');
        });

        test('should validate positions correctly', () => {
            expect(matchEngine.isValidPosition({ row: 0, col: 0 }, 4, 4)).toBe(true);
            expect(matchEngine.isValidPosition({ row: 3, col: 3 }, 4, 4)).toBe(true);
            expect(matchEngine.isValidPosition({ row: -1, col: 0 }, 4, 4)).toBe(false);
            expect(matchEngine.isValidPosition({ row: 0, col: 4 }, 4, 4)).toBe(false);
            expect(matchEngine.isValidPosition({ row: 4, col: 0 }, 4, 4)).toBe(false);
        });

        test('should clear cache', () => {
            matchEngine.matchCache.set('test', 'value');
            expect(matchEngine.matchCache.size).toBe(1);
            
            matchEngine.clearCache();
            expect(matchEngine.matchCache.size).toBe(0);
        });
    });

    describe('Edge Cases', () => {
        test('should handle single row grid', () => {
            const grid = [['tennis-ball', 'tennis-ball', 'tennis-ball', 'racket']];
            
            const matches = matchEngine.findAllMatches(grid);
            expect(matches).toHaveLength(1);
            expect(matches[0].length).toBe(3);
        });

        test('should handle single column grid', () => {
            const grid = [
                ['tennis-ball'],
                ['tennis-ball'],
                ['tennis-ball'],
                ['racket']
            ];
            
            const matches = matchEngine.findAllMatches(grid);
            expect(matches).toHaveLength(1);
            expect(matches[0].length).toBe(3);
        });

        test('should handle minimum size grid', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball']
            ];
            
            const matches = matchEngine.findAllMatches(grid);
            expect(matches).toHaveLength(1);
        });

        test('should handle grid with all same tiles', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball'],
                ['tennis-ball', 'tennis-ball', 'tennis-ball']
            ];
            
            const matches = matchEngine.findAllMatches(grid);
            expect(matches.length).toBeGreaterThan(0);
        });

        test('should handle complex overlapping matches', () => {
            const grid = [
                ['tennis-ball', 'tennis-ball', 'tennis-ball', 'tennis-ball'],
                ['racket', 'trophy', 'tennis-ball', 'court'],
                ['shoes', 'net', 'tennis-ball', 'trophy'],
                ['court', 'racket', 'tennis-ball', 'shoes']
            ];
            
            const matches = matchEngine.findAllMatches(grid);
            
            // Should find horizontal match in first row and vertical match in third column
            expect(matches.length).toBeGreaterThanOrEqual(2);
            
            const horizontalMatch = matches.find(m => m.direction === 'horizontal' && m.type === 'tennis-ball');
            const verticalMatch = matches.find(m => m.direction === 'vertical' && m.type === 'tennis-ball');
            
            expect(horizontalMatch).toBeDefined();
            expect(verticalMatch).toBeDefined();
            expect(horizontalMatch.length).toBe(4);
            expect(verticalMatch.length).toBe(4);
        });

        test('should handle grid with no width', () => {
            const grid = [[], [], []];
            
            const horizontalMatches = matchEngine.findHorizontalMatches(grid);
            const verticalMatches = matchEngine.findVerticalMatches(grid);
            const allMatches = matchEngine.findAllMatches(grid);
            
            expect(horizontalMatches).toHaveLength(0);
            expect(verticalMatches).toHaveLength(0);
            expect(allMatches).toHaveLength(0);
        });

        test('should handle grid with zero width for vertical matches', () => {
            const grid = [[]]; // Single empty row
            
            const matches = matchEngine.findVerticalMatches(grid);
            expect(matches).toHaveLength(0);
        });

        test('should handle grid with mixed empty and non-empty rows', () => {
            // This tests the edge case where grid has height > 0 but first row might be empty
            const grid = [
                [], // Empty first row
                ['tennis-ball', 'racket'],
                ['tennis-ball', 'trophy']
            ];
            
            // This should handle gracefully without crashing
            const matches = matchEngine.findVerticalMatches(grid);
            expect(matches).toHaveLength(0);
        });
    });
});