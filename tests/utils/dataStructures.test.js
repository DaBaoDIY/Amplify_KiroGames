// Tests for data structures and utilities

import { 
    Position, 
    Match, 
    Animation, 
    DataUtils 
} from '../../js/utils/dataStructures.js';
import { TileType, GameConfig } from '../../js/utils/constants.js';

describe('Data Structures', () => {
    describe('Position', () => {
        test('should create position with row and col', () => {
            const pos = new Position(2, 3);
            expect(pos.row).toBe(2);
            expect(pos.col).toBe(3);
        });

        test('should validate position within grid bounds', () => {
            const validPos = new Position(0, 0);
            const invalidPos = new Position(-1, 0);
            const outOfBoundsPos = new Position(10, 10);

            expect(validPos.isValid()).toBe(true);
            expect(invalidPos.isValid()).toBe(false);
            expect(outOfBoundsPos.isValid()).toBe(false);
        });

        test('should validate edge positions correctly', () => {
            const topLeft = new Position(0, 0);
            const topRight = new Position(0, 7);
            const bottomLeft = new Position(7, 0);
            const bottomRight = new Position(7, 7);

            expect(topLeft.isValid()).toBe(true);
            expect(topRight.isValid()).toBe(true);
            expect(bottomLeft.isValid()).toBe(true);
            expect(bottomRight.isValid()).toBe(true);
        });

        test('should check equality correctly', () => {
            const pos1 = new Position(2, 3);
            const pos2 = new Position(2, 3);
            const pos3 = new Position(1, 3);

            expect(pos1.equals(pos2)).toBe(true);
            expect(pos1.equals(pos3)).toBe(false);
        });

        test('should handle equality with non-Position objects', () => {
            const pos = new Position(2, 3);
            const obj = { row: 2, col: 3 };
            const nullValue = null;

            expect(pos.equals(obj)).toBe(false);
            expect(pos.equals(nullValue)).toBe(false);
        });

        test('should check adjacency correctly', () => {
            const center = new Position(2, 2);
            const adjacent = new Position(2, 3);
            const diagonal = new Position(3, 3);
            const distant = new Position(5, 5);

            expect(center.isAdjacentTo(adjacent)).toBe(true);
            expect(center.isAdjacentTo(diagonal)).toBe(false);
            expect(center.isAdjacentTo(distant)).toBe(false);
        });

        test('should check all four adjacent directions', () => {
            const center = new Position(2, 2);
            const up = new Position(1, 2);
            const down = new Position(3, 2);
            const left = new Position(2, 1);
            const right = new Position(2, 3);

            expect(center.isAdjacentTo(up)).toBe(true);
            expect(center.isAdjacentTo(down)).toBe(true);
            expect(center.isAdjacentTo(left)).toBe(true);
            expect(center.isAdjacentTo(right)).toBe(true);
        });

        test('should handle adjacency with non-Position objects', () => {
            const pos = new Position(2, 2);
            const obj = { row: 2, col: 3 };
            const nullValue = null;

            expect(pos.isAdjacentTo(obj)).toBe(false);
            expect(pos.isAdjacentTo(nullValue)).toBe(false);
        });

        test('should not be adjacent to itself', () => {
            const pos = new Position(2, 2);
            expect(pos.isAdjacentTo(pos)).toBe(false);
        });

        test('should calculate distance correctly', () => {
            const pos1 = new Position(0, 0);
            const pos2 = new Position(2, 3);

            expect(pos1.distanceTo(pos2)).toBe(5); // Manhattan distance
        });

        test('should calculate distance to same position as 0', () => {
            const pos = new Position(2, 3);
            expect(pos.distanceTo(pos)).toBe(0);
        });

        test('should handle distance to non-Position objects', () => {
            const pos = new Position(2, 2);
            const obj = { row: 2, col: 3 };
            const nullValue = null;

            expect(pos.distanceTo(obj)).toBe(Infinity);
            expect(pos.distanceTo(nullValue)).toBe(Infinity);
        });

        test('should clone position correctly', () => {
            const original = new Position(2, 3);
            const cloned = original.clone();

            expect(cloned.equals(original)).toBe(true);
            expect(cloned).not.toBe(original);
        });

        test('should convert to string correctly', () => {
            const pos = new Position(2, 3);
            expect(pos.toString()).toBe('(2,3)');
        });

        test('should convert to JSON correctly', () => {
            const pos = new Position(2, 3);
            const json = pos.toJSON();

            expect(json).toEqual({ row: 2, col: 3 });
        });

        test('should create from object correctly', () => {
            const obj = { row: 2, col: 3 };
            const pos = Position.fromObject(obj);

            expect(pos.row).toBe(2);
            expect(pos.col).toBe(3);
        });

        test('should throw error for invalid object', () => {
            expect(() => Position.fromObject(null)).toThrow();
            expect(() => Position.fromObject({ row: 'invalid' })).toThrow();
            expect(() => Position.fromObject({ col: 3 })).toThrow();
            expect(() => Position.fromObject({ row: 2 })).toThrow();
            expect(() => Position.fromObject({})).toThrow();
            expect(() => Position.fromObject('invalid')).toThrow();
        });
    });

    describe('Match', () => {
        test('should create match with positions and type', () => {
            const positions = [
                new Position(0, 0),
                new Position(0, 1),
                new Position(0, 2)
            ];
            const match = new Match(positions, TileType.TENNIS_BALL);

            expect(match.positions).toEqual(positions);
            expect(match.type).toBe(TileType.TENNIS_BALL);
            expect(match.length).toBe(3);
        });

        test('should handle empty positions array', () => {
            const match = new Match([], TileType.TENNIS_BALL);

            expect(match.positions).toEqual([]);
            expect(match.length).toBe(0);
            expect(match.isHorizontal).toBe(false);
            expect(match.isVertical).toBe(false);
        });

        test('should handle null positions array', () => {
            const match = new Match(null, TileType.TENNIS_BALL);

            expect(match.positions).toEqual([]);
            expect(match.length).toBe(0);
        });

        test('should use custom length when provided', () => {
            const positions = [
                new Position(0, 0),
                new Position(0, 1),
                new Position(0, 2)
            ];
            const match = new Match(positions, TileType.TENNIS_BALL, 5);

            expect(match.length).toBe(5);
            expect(match.score).toBe(GameConfig.SCORE_MULTIPLIER[5]);
        });

        test('should calculate score correctly', () => {
            const positions = [
                new Position(0, 0),
                new Position(0, 1),
                new Position(0, 2)
            ];
            const match = new Match(positions, TileType.TENNIS_BALL);

            expect(match.score).toBe(GameConfig.SCORE_MULTIPLIER[3]);
        });

        test('should use max score for matches longer than 5', () => {
            const positions = Array.from({ length: 6 }, (_, i) => new Position(0, i));
            const match = new Match(positions, TileType.TENNIS_BALL);

            expect(match.score).toBe(GameConfig.SCORE_MULTIPLIER[5]);
        });

        test('should detect horizontal match correctly', () => {
            const horizontalPositions = [
                new Position(0, 0),
                new Position(0, 1),
                new Position(0, 2)
            ];
            const verticalPositions = [
                new Position(0, 0),
                new Position(1, 0),
                new Position(2, 0)
            ];

            const horizontalMatch = new Match(horizontalPositions, TileType.TENNIS_BALL);
            const verticalMatch = new Match(verticalPositions, TileType.TENNIS_BALL);

            expect(horizontalMatch.isHorizontal).toBe(true);
            expect(horizontalMatch.isVertical).toBe(false);
            expect(verticalMatch.isHorizontal).toBe(false);
            expect(verticalMatch.isVertical).toBe(true);
        });

        test('should handle single position match', () => {
            const singlePosition = [new Position(0, 0)];
            const match = new Match(singlePosition, TileType.TENNIS_BALL);

            expect(match.isHorizontal).toBe(false);
            expect(match.isVertical).toBe(false);
        });

        test('should detect L-shaped match as neither horizontal nor vertical', () => {
            const lShapedPositions = [
                new Position(0, 0),
                new Position(0, 1),
                new Position(1, 0)
            ];
            const match = new Match(lShapedPositions, TileType.TENNIS_BALL);

            expect(match.isHorizontal).toBe(false);
            expect(match.isVertical).toBe(false);
        });

        test('should get bounds correctly', () => {
            const positions = [
                new Position(1, 2),
                new Position(1, 3),
                new Position(1, 4)
            ];
            const match = new Match(positions, TileType.TENNIS_BALL);
            const bounds = match.getBounds();

            expect(bounds).toEqual({
                minRow: 1,
                maxRow: 1,
                minCol: 2,
                maxCol: 4
            });
        });

        test('should get bounds for scattered positions', () => {
            const positions = [
                new Position(1, 4),
                new Position(3, 2),
                new Position(2, 5)
            ];
            const match = new Match(positions, TileType.TENNIS_BALL);
            const bounds = match.getBounds();

            expect(bounds).toEqual({
                minRow: 1,
                maxRow: 3,
                minCol: 2,
                maxCol: 5
            });
        });

        test('should return null bounds for empty positions', () => {
            const match = new Match([], TileType.TENNIS_BALL);
            const bounds = match.getBounds();

            expect(bounds).toBeNull();
        });

        test('should convert to JSON correctly', () => {
            const positions = [
                new Position(0, 0),
                new Position(0, 1),
                new Position(0, 2)
            ];
            const match = new Match(positions, TileType.TENNIS_BALL);
            const json = match.toJSON();

            expect(json.positions).toHaveLength(3);
            expect(json.type).toBe(TileType.TENNIS_BALL);
            expect(json.length).toBe(3);
            expect(json.score).toBe(100);
            expect(json.isHorizontal).toBe(true);
            expect(json.isVertical).toBe(false);
        });
    });

    describe('Animation', () => {
        test('should create animation with from/to positions', () => {
            const from = new Position(0, 0);
            const to = new Position(0, 1);
            const animation = new Animation(from, to, TileType.TENNIS_BALL);

            expect(animation.from.equals(from)).toBe(true);
            expect(animation.to.equals(to)).toBe(true);
            expect(animation.tile).toBe(TileType.TENNIS_BALL);
            expect(animation.duration).toBe(GameConfig.ANIMATION_DURATION);
            expect(animation.type).toBe('move');
            expect(animation.completed).toBe(false);
            expect(animation.startTime).toBeNull();
            expect(animation.endTime).toBeNull();
        });

        test('should handle position objects correctly', () => {
            const from = { row: 0, col: 0 };
            const to = { row: 0, col: 1 };
            const animation = new Animation(from, to, TileType.TENNIS_BALL);

            expect(animation.from.row).toBe(0);
            expect(animation.from.col).toBe(0);
            expect(animation.to.row).toBe(0);
            expect(animation.to.col).toBe(1);
        });

        test('should handle custom duration and type', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(0, 1),
                TileType.TENNIS_BALL,
                500,
                'swap'
            );

            expect(animation.duration).toBe(500);
            expect(animation.type).toBe('swap');
        });

        test('should track animation progress correctly', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(0, 1),
                TileType.TENNIS_BALL,
                1000
            );

            // Before starting
            expect(animation.getProgress()).toBe(0);
            expect(animation.isComplete()).toBe(false);

            // Start animation
            animation.start();
            expect(animation.startTime).toBeTruthy();
            expect(animation.endTime).toBeTruthy();
            expect(animation.completed).toBe(false);

            // Progress should be between 0 and 1
            const progress = animation.getProgress();
            expect(progress).toBeGreaterThanOrEqual(0);
            expect(progress).toBeLessThanOrEqual(1);
        });

        test('should handle completed animation progress', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(0, 1),
                TileType.TENNIS_BALL,
                100
            );

            animation.start();
            
            // Simulate time passing beyond duration
            const futureTime = animation.startTime + 200;
            const progress = animation.getProgress(futureTime);
            
            expect(progress).toBe(1);
            expect(animation.completed).toBe(true);
        });

        test('should check completion correctly', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(0, 1),
                TileType.TENNIS_BALL,
                100
            );

            // Before starting
            expect(animation.isComplete()).toBe(false);

            animation.start();
            
            // Just started
            expect(animation.isComplete()).toBe(false);
            
            // After completion
            const futureTime = animation.startTime + 200;
            expect(animation.isComplete(futureTime)).toBe(true);
        });

        test('should handle completion when already marked complete', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(0, 1),
                TileType.TENNIS_BALL,
                100
            );

            animation.completed = true;
            expect(animation.isComplete()).toBe(true);
        });

        test('should calculate interpolated position correctly', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(2, 4),
                TileType.TENNIS_BALL,
                1000
            );

            animation.start();
            
            // At 50% progress, should be halfway
            const currentTime = animation.startTime + 500;
            const currentPos = animation.getCurrentPosition(currentTime);
            
            // Due to easing, exact values may vary, but should be between start and end
            expect(currentPos.row).toBeGreaterThanOrEqual(0);
            expect(currentPos.row).toBeLessThanOrEqual(2);
            expect(currentPos.col).toBeGreaterThanOrEqual(0);
            expect(currentPos.col).toBeLessThanOrEqual(4);
        });

        test('should handle position interpolation at start and end', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(4, 4),
                TileType.TENNIS_BALL,
                1000
            );

            // Before starting (progress = 0)
            let currentPos = animation.getCurrentPosition();
            expect(currentPos.row).toBe(0);
            expect(currentPos.col).toBe(0);

            animation.start();
            
            // At completion (progress = 1)
            const endTime = animation.startTime + 1000;
            currentPos = animation.getCurrentPosition(endTime);
            expect(currentPos.row).toBe(4);
            expect(currentPos.col).toBe(4);
        });

        test('should test easing function', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(0, 1),
                TileType.TENNIS_BALL
            );

            // Test easing function directly
            expect(animation.easeInOutCubic(0)).toBe(0);
            expect(animation.easeInOutCubic(1)).toBe(1);
            
            const midPoint = animation.easeInOutCubic(0.5);
            expect(midPoint).toBeGreaterThan(0);
            expect(midPoint).toBeLessThan(1);
        });

        test('should convert to JSON correctly', () => {
            const animation = new Animation(
                new Position(0, 0),
                new Position(0, 1),
                TileType.TENNIS_BALL,
                500,
                'swap'
            );

            const json = animation.toJSON();

            expect(json.from).toEqual({ row: 0, col: 0 });
            expect(json.to).toEqual({ row: 0, col: 1 });
            expect(json.tile).toBe(TileType.TENNIS_BALL);
            expect(json.duration).toBe(500);
            expect(json.type).toBe('swap');
            expect(json.completed).toBe(false);
        });

        test('should handle invalid position objects in constructor', () => {
            expect(() => {
                new Animation(
                    { row: 'invalid', col: 0 },
                    { row: 0, col: 1 },
                    TileType.TENNIS_BALL
                );
            }).toThrow();

            expect(() => {
                new Animation(
                    { row: 0, col: 0 },
                    { row: 'invalid', col: 1 },
                    TileType.TENNIS_BALL
                );
            }).toThrow();
        });
    });

    describe('DataUtils', () => {
        test('should create position with validation', () => {
            const pos = DataUtils.createPosition(2, 3);
            expect(pos.row).toBe(2);
            expect(pos.col).toBe(3);

            expect(() => DataUtils.createPosition(-1, 0)).toThrow();
            expect(() => DataUtils.createPosition(10, 10)).toThrow();
            expect(() => DataUtils.createPosition(0, -1)).toThrow();
            expect(() => DataUtils.createPosition(0, 8)).toThrow();
        });

        test('should validate position arrays', () => {
            const validPositions = [
                new Position(0, 0),
                new Position(1, 1)
            ];
            const mixedValidPositions = [
                new Position(0, 0),
                { row: 1, col: 1 } // Valid position object
            ];
            const invalidPositions = [
                { row: 0, col: 0 },
                'invalid'
            ];

            expect(DataUtils.validatePositions(validPositions)).toBe(true);
            expect(DataUtils.validatePositions(mixedValidPositions)).toBe(true);
            expect(() => DataUtils.validatePositions(invalidPositions)).toThrow();
            expect(() => DataUtils.validatePositions('not array')).toThrow();
        });

        test('should validate empty position array', () => {
            expect(DataUtils.validatePositions([])).toBe(true);
        });

        test('should check valid position objects', () => {
            const validObj = { row: 2, col: 3 };
            const invalidObj1 = { row: 'invalid', col: 3 };
            const invalidObj2 = { row: -1, col: 3 };
            const invalidObj3 = null;
            const invalidObj4 = { row: 2, col: 8 }; // Out of bounds
            const invalidObj5 = { row: 2 }; // Missing col
            const invalidObj6 = { col: 3 }; // Missing row
            const invalidObj7 = 'string';

            expect(DataUtils.isValidPositionObject(validObj)).toBe(true);
            expect(DataUtils.isValidPositionObject(invalidObj1)).toBe(false);
            expect(DataUtils.isValidPositionObject(invalidObj2)).toBe(false);
            expect(DataUtils.isValidPositionObject(invalidObj3)).toBe(false);
            expect(DataUtils.isValidPositionObject(invalidObj4)).toBe(false);
            expect(DataUtils.isValidPositionObject(invalidObj5)).toBe(false);
            expect(DataUtils.isValidPositionObject(invalidObj6)).toBe(false);
            expect(DataUtils.isValidPositionObject(invalidObj7)).toBe(false);
        });

        test('should get adjacent positions correctly', () => {
            const center = new Position(2, 2);
            const adjacent = DataUtils.getAdjacentPositions(center);

            expect(adjacent).toHaveLength(4);
            expect(adjacent.some(pos => pos.row === 1 && pos.col === 2)).toBe(true); // up
            expect(adjacent.some(pos => pos.row === 3 && pos.col === 2)).toBe(true); // down
            expect(adjacent.some(pos => pos.row === 2 && pos.col === 1)).toBe(true); // left
            expect(adjacent.some(pos => pos.row === 2 && pos.col === 3)).toBe(true); // right
        });

        test('should get adjacent positions for corner correctly', () => {
            const corner = new Position(0, 0);
            const adjacent = DataUtils.getAdjacentPositions(corner);

            expect(adjacent).toHaveLength(2); // Only right and down
            expect(adjacent.some(pos => pos.row === 0 && pos.col === 1)).toBe(true); // right
            expect(adjacent.some(pos => pos.row === 1 && pos.col === 0)).toBe(true); // down
        });

        test('should get adjacent positions for edge positions', () => {
            const topEdge = new Position(0, 3);
            const bottomEdge = new Position(7, 3);
            const leftEdge = new Position(3, 0);
            const rightEdge = new Position(3, 7);

            expect(DataUtils.getAdjacentPositions(topEdge)).toHaveLength(3);
            expect(DataUtils.getAdjacentPositions(bottomEdge)).toHaveLength(3);
            expect(DataUtils.getAdjacentPositions(leftEdge)).toHaveLength(3);
            expect(DataUtils.getAdjacentPositions(rightEdge)).toHaveLength(3);
        });

        test('should convert grid to pixel coordinates', () => {
            const pos = new Position(2, 3);
            const pixel = DataUtils.gridToPixel(pos);

            const expectedX = 3 * (GameConfig.TILE_SIZE + GameConfig.GRID_GAP);
            const expectedY = 2 * (GameConfig.TILE_SIZE + GameConfig.GRID_GAP);

            expect(pixel.x).toBe(expectedX);
            expect(pixel.y).toBe(expectedY);
        });

        test('should convert grid to pixel with custom tile size', () => {
            const pos = new Position(1, 2);
            const customTileSize = 80;
            const customGap = 4;
            const pixel = DataUtils.gridToPixel(pos, customTileSize, customGap);

            const expectedX = 2 * (customTileSize + customGap);
            const expectedY = 1 * (customTileSize + customGap);

            expect(pixel.x).toBe(expectedX);
            expect(pixel.y).toBe(expectedY);
        });

        test('should convert pixel to grid coordinates', () => {
            const x = 3 * (GameConfig.TILE_SIZE + GameConfig.GRID_GAP);
            const y = 2 * (GameConfig.TILE_SIZE + GameConfig.GRID_GAP);
            const pos = DataUtils.pixelToGrid(x, y);

            expect(pos.row).toBe(2);
            expect(pos.col).toBe(3);
        });

        test('should convert pixel to grid with custom tile size', () => {
            const customTileSize = 80;
            const customGap = 4;
            const x = 2 * (customTileSize + customGap);
            const y = 1 * (customTileSize + customGap);
            const pos = DataUtils.pixelToGrid(x, y, customTileSize, customGap);

            expect(pos.row).toBe(1);
            expect(pos.col).toBe(2);
        });

        test('should check position array equality', () => {
            const arr1 = [new Position(0, 0), new Position(1, 1)];
            const arr2 = [new Position(0, 0), new Position(1, 1)];
            const arr3 = [new Position(0, 0), new Position(1, 2)];
            const arr4 = [new Position(0, 0)]; // Different length

            expect(DataUtils.positionArraysEqual(arr1, arr2)).toBe(true);
            expect(DataUtils.positionArraysEqual(arr1, arr3)).toBe(false);
            expect(DataUtils.positionArraysEqual(arr1, arr4)).toBe(false);
        });

        test('should check empty array equality', () => {
            expect(DataUtils.positionArraysEqual([], [])).toBe(true);
        });

        test('should sort positions correctly', () => {
            const positions = [
                new Position(2, 1),
                new Position(1, 2),
                new Position(1, 1),
                new Position(2, 0)
            ];

            const sorted = DataUtils.sortPositions(positions);

            expect(sorted[0].row).toBe(1);
            expect(sorted[0].col).toBe(1);
            expect(sorted[1].row).toBe(1);
            expect(sorted[1].col).toBe(2);
            expect(sorted[2].row).toBe(2);
            expect(sorted[2].col).toBe(0);
            expect(sorted[3].row).toBe(2);
            expect(sorted[3].col).toBe(1);
        });

        test('should sort single position correctly', () => {
            const positions = [new Position(2, 3)];
            const sorted = DataUtils.sortPositions(positions);

            expect(sorted).toHaveLength(1);
            expect(sorted[0].row).toBe(2);
            expect(sorted[0].col).toBe(3);
        });

        test('should sort empty array correctly', () => {
            const sorted = DataUtils.sortPositions([]);
            expect(sorted).toEqual([]);
        });

        test('should remove duplicate positions', () => {
            const positions = [
                new Position(0, 0),
                new Position(1, 1),
                new Position(0, 0), // duplicate
                new Position(2, 2),
                new Position(1, 1)  // duplicate
            ];

            const unique = DataUtils.removeDuplicatePositions(positions);

            expect(unique).toHaveLength(3);
            expect(unique.some(pos => pos.row === 0 && pos.col === 0)).toBe(true);
            expect(unique.some(pos => pos.row === 1 && pos.col === 1)).toBe(true);
            expect(unique.some(pos => pos.row === 2 && pos.col === 2)).toBe(true);
        });

        test('should handle empty array in remove duplicates', () => {
            const unique = DataUtils.removeDuplicatePositions([]);
            expect(unique).toEqual([]);
        });

        test('should handle array with no duplicates', () => {
            const positions = [
                new Position(0, 0),
                new Position(1, 1),
                new Position(2, 2)
            ];

            const unique = DataUtils.removeDuplicatePositions(positions);
            expect(unique).toHaveLength(3);
        });
    });
});