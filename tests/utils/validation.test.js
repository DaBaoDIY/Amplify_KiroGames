// Tests for validation utilities

import { 
    Validator, 
    Sanitizer, 
    TypeChecker 
} from '../../js/utils/validation.js';
import { Position } from '../../js/utils/dataStructures.js';
import { TileType, GameState, GameConfig } from '../../js/utils/constants.js';

describe('Validation Utilities', () => {
    describe('Validator', () => {
        describe('validateGridDimensions', () => {
            test('should accept valid dimensions', () => {
                expect(Validator.validateGridDimensions(8, 8)).toBe(true);
                expect(Validator.validateGridDimensions(10, 12)).toBe(true);
            });

            test('should reject invalid dimensions', () => {
                expect(() => Validator.validateGridDimensions('8', 8)).toThrow();
                expect(() => Validator.validateGridDimensions(0, 8)).toThrow();
                expect(() => Validator.validateGridDimensions(-1, 8)).toThrow();
                expect(() => Validator.validateGridDimensions(25, 8)).toThrow();
            });
        });

        describe('validateGrid', () => {
            test('should accept valid grid', () => {
                const grid = Array(8).fill().map(() => 
                    Array(8).fill(TileType.TENNIS_BALL)
                );
                expect(Validator.validateGrid(grid)).toBe(true);
            });

            test('should reject invalid grid structure', () => {
                expect(() => Validator.validateGrid('not array')).toThrow();
                expect(() => Validator.validateGrid([])).toThrow();
                
                const wrongHeight = Array(5).fill().map(() => 
                    Array(8).fill(TileType.TENNIS_BALL)
                );
                expect(() => Validator.validateGrid(wrongHeight)).toThrow();
                
                const wrongWidth = Array(8).fill().map(() => 
                    Array(5).fill(TileType.TENNIS_BALL)
                );
                expect(() => Validator.validateGrid(wrongWidth)).toThrow();
            });

            test('should reject grid with invalid tile types', () => {
                const grid = Array(8).fill().map(() => 
                    Array(8).fill('invalid-tile')
                );
                expect(() => Validator.validateGrid(grid)).toThrow();
            });
        });

        describe('isValidTileType', () => {
            test('should accept valid tile types', () => {
                expect(Validator.isValidTileType(TileType.TENNIS_BALL)).toBe(true);
                expect(Validator.isValidTileType(TileType.RACKET)).toBe(true);
            });

            test('should reject invalid tile types', () => {
                expect(Validator.isValidTileType('invalid')).toBe(false);
                expect(Validator.isValidTileType(null)).toBe(false);
                expect(Validator.isValidTileType(123)).toBe(false);
            });
        });

        describe('validatePosition', () => {
            test('should accept valid positions', () => {
                const pos = new Position(2, 3);
                expect(Validator.validatePosition(pos)).toEqual(pos);
                
                const posObj = { row: 2, col: 3 };
                const validated = Validator.validatePosition(posObj);
                expect(validated.row).toBe(2);
                expect(validated.col).toBe(3);
            });

            test('should reject invalid positions', () => {
                expect(() => Validator.validatePosition('invalid')).toThrow();
                expect(() => Validator.validatePosition(null)).toThrow();
                expect(() => Validator.validatePosition(new Position(-1, 0))).toThrow();
                expect(() => Validator.validatePosition(new Position(10, 10))).toThrow();
            });
        });

        describe('validateMove', () => {
            test('should accept valid moves', () => {
                const from = new Position(2, 2);
                const to = new Position(2, 3);
                const result = Validator.validateMove(from, to);
                
                expect(result.from.equals(from)).toBe(true);
                expect(result.to.equals(to)).toBe(true);
            });

            test('should reject invalid moves', () => {
                const pos = new Position(2, 2);
                const same = new Position(2, 2);
                const distant = new Position(5, 5);
                const diagonal = new Position(3, 3);
                
                expect(() => Validator.validateMove(pos, same)).toThrow();
                expect(() => Validator.validateMove(pos, distant)).toThrow();
                expect(() => Validator.validateMove(pos, diagonal)).toThrow();
            });
        });

        describe('validateGameState', () => {
            test('should accept valid game states', () => {
                expect(Validator.validateGameState(GameState.IDLE)).toBe(true);
                expect(Validator.validateGameState(GameState.SELECTING)).toBe(true);
            });

            test('should reject invalid game states', () => {
                expect(() => Validator.validateGameState('invalid')).toThrow();
                expect(() => Validator.validateGameState(null)).toThrow();
            });
        });

        describe('validateScore', () => {
            test('should accept valid scores', () => {
                expect(Validator.validateScore(0)).toBe(true);
                expect(Validator.validateScore(1000)).toBe(true);
            });

            test('should reject invalid scores', () => {
                expect(() => Validator.validateScore(-1)).toThrow();
                expect(() => Validator.validateScore(1.5)).toThrow();
                expect(() => Validator.validateScore('100')).toThrow();
            });
        });

        describe('validateMatchPositions', () => {
            test('should accept valid horizontal match', () => {
                const positions = [
                    new Position(0, 0),
                    new Position(0, 1),
                    new Position(0, 2)
                ];
                expect(Validator.validateMatchPositions(positions)).toBe(true);
            });

            test('should accept valid vertical match', () => {
                const positions = [
                    new Position(0, 0),
                    new Position(1, 0),
                    new Position(2, 0)
                ];
                expect(Validator.validateMatchPositions(positions)).toBe(true);
            });

            test('should reject invalid matches', () => {
                // Too few positions
                const tooFew = [new Position(0, 0), new Position(0, 1)];
                expect(() => Validator.validateMatchPositions(tooFew)).toThrow();
                
                // Not in line
                const notInLine = [
                    new Position(0, 0),
                    new Position(1, 1),
                    new Position(2, 2)
                ];
                expect(() => Validator.validateMatchPositions(notInLine)).toThrow();
                
                // Not consecutive
                const notConsecutive = [
                    new Position(0, 0),
                    new Position(0, 1),
                    new Position(0, 3) // gap at column 2
                ];
                expect(() => Validator.validateMatchPositions(notConsecutive)).toThrow();
            });
        });
    });

    describe('Sanitizer', () => {
        describe('sanitizePosition', () => {
            test('should return Position instances unchanged', () => {
                const pos = new Position(2, 3);
                expect(Sanitizer.sanitizePosition(pos)).toBe(pos);
            });

            test('should convert valid objects to Position', () => {
                const obj = { row: '2', col: '3' };
                const pos = Sanitizer.sanitizePosition(obj);
                expect(pos.row).toBe(2);
                expect(pos.col).toBe(3);
            });

            test('should throw for invalid input', () => {
                expect(() => Sanitizer.sanitizePosition('invalid')).toThrow();
                expect(() => Sanitizer.sanitizePosition({ row: 'invalid' })).toThrow();
            });
        });

        describe('sanitizeScore', () => {
            test('should convert valid strings to numbers', () => {
                expect(Sanitizer.sanitizeScore('100')).toBe(100);
                expect(Sanitizer.sanitizeScore(100)).toBe(100);
            });

            test('should return 0 for invalid input', () => {
                expect(Sanitizer.sanitizeScore('invalid')).toBe(0);
                expect(Sanitizer.sanitizeScore(-10)).toBe(0);
            });
        });

        describe('sanitizeLevel', () => {
            test('should convert valid strings to numbers', () => {
                expect(Sanitizer.sanitizeLevel('5')).toBe(5);
                expect(Sanitizer.sanitizeLevel(5)).toBe(5);
            });

            test('should return 1 for invalid input', () => {
                expect(Sanitizer.sanitizeLevel('invalid')).toBe(1);
                expect(Sanitizer.sanitizeLevel(0)).toBe(1);
            });
        });

        describe('sanitizeTileType', () => {
            test('should return valid tile types unchanged', () => {
                expect(Sanitizer.sanitizeTileType(TileType.TENNIS_BALL)).toBe(TileType.TENNIS_BALL);
            });

            test('should return random tile type for invalid input', () => {
                const result = Sanitizer.sanitizeTileType('invalid');
                expect(Object.values(TileType)).toContain(result);
            });
        });

        describe('sanitizeAnimationDuration', () => {
            test('should convert valid strings to numbers', () => {
                expect(Sanitizer.sanitizeAnimationDuration('500')).toBe(500);
                expect(Sanitizer.sanitizeAnimationDuration(500)).toBe(500);
            });

            test('should return default for invalid input', () => {
                expect(Sanitizer.sanitizeAnimationDuration('invalid')).toBe(GameConfig.ANIMATION_DURATION);
                expect(Sanitizer.sanitizeAnimationDuration(-100)).toBe(GameConfig.ANIMATION_DURATION);
            });

            test('should cap at maximum value', () => {
                expect(Sanitizer.sanitizeAnimationDuration(10000)).toBe(5000);
            });
        });
    });

    describe('TypeChecker', () => {
        describe('isPosition', () => {
            test('should recognize Position instances', () => {
                const pos = new Position(2, 3);
                expect(TypeChecker.isPosition(pos)).toBe(true);
            });

            test('should recognize valid position objects', () => {
                const obj = { row: 2, col: 3 };
                expect(TypeChecker.isPosition(obj)).toBe(true);
            });

            test('should reject invalid objects', () => {
                expect(TypeChecker.isPosition('invalid')).toBe(false);
                expect(TypeChecker.isPosition({ row: 'invalid' })).toBe(false);
                expect(TypeChecker.isPosition(null)).toBe(false);
            });
        });

        describe('isTileType', () => {
            test('should recognize valid tile types', () => {
                expect(TypeChecker.isTileType(TileType.TENNIS_BALL)).toBe(true);
                expect(TypeChecker.isTileType(TileType.RACKET)).toBe(true);
            });

            test('should reject invalid tile types', () => {
                expect(TypeChecker.isTileType('invalid')).toBe(false);
                expect(TypeChecker.isTileType(123)).toBe(false);
                expect(TypeChecker.isTileType(null)).toBe(false);
            });
        });

        describe('isGameState', () => {
            test('should recognize valid game states', () => {
                expect(TypeChecker.isGameState(GameState.IDLE)).toBe(true);
                expect(TypeChecker.isGameState(GameState.SELECTING)).toBe(true);
            });

            test('should reject invalid game states', () => {
                expect(TypeChecker.isGameState('invalid')).toBe(false);
                expect(TypeChecker.isGameState(123)).toBe(false);
                expect(TypeChecker.isGameState(null)).toBe(false);
            });
        });
    });
});