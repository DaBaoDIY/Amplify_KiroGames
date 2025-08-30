// Tennis Match Puzzle - Constants Tests

import { 
    TileType, 
    GameState, 
    GameConfig, 
    ALL_TILE_TYPES, 
    DIRECTIONS, 
    GameEvents, 
    ErrorCodes, 
    StorageKeys, 
    DefaultSettings 
} from '../../js/utils/constants.js';

describe('Constants', () => {
    describe('TileType', () => {
        test('should have all required tile types', () => {
            expect(TileType.TENNIS_BALL).toBe('tennis-ball');
            expect(TileType.RACKET).toBe('racket');
            expect(TileType.TROPHY).toBe('trophy');
            expect(TileType.COURT).toBe('court');
            expect(TileType.SHOES).toBe('shoes');
            expect(TileType.NET).toBe('net');
        });

        test('should have exactly 6 tile types', () => {
            const tileTypes = Object.keys(TileType);
            expect(tileTypes).toHaveLength(6);
        });
    });

    describe('GameState', () => {
        test('should have all required game states', () => {
            expect(GameState.IDLE).toBe('idle');
            expect(GameState.SELECTING).toBe('selecting');
            expect(GameState.SWAPPING).toBe('swapping');
            expect(GameState.MATCHING).toBe('matching');
            expect(GameState.DROPPING).toBe('dropping');
            expect(GameState.GAME_OVER).toBe('game_over');
            expect(GameState.PAUSED).toBe('paused');
        });
    });

    describe('GameConfig', () => {
        test('should have correct grid dimensions', () => {
            expect(GameConfig.GRID_WIDTH).toBe(8);
            expect(GameConfig.GRID_HEIGHT).toBe(8);
        });

        test('should have correct match requirements', () => {
            expect(GameConfig.MIN_MATCH_LENGTH).toBe(3);
        });

        test('should have animation duration of 300ms', () => {
            expect(GameConfig.ANIMATION_DURATION).toBe(300);
            expect(GameConfig.SWAP_DURATION).toBe(300);
            expect(GameConfig.MATCH_DURATION).toBe(300);
            expect(GameConfig.DROP_DURATION).toBe(300);
            expect(GameConfig.SPAWN_DURATION).toBe(300);
        });

        test('should have correct score multipliers', () => {
            expect(GameConfig.SCORE_MULTIPLIER[3]).toBe(100);
            expect(GameConfig.SCORE_MULTIPLIER[4]).toBe(200);
            expect(GameConfig.SCORE_MULTIPLIER[5]).toBe(500);
        });

        test('should have valid combo settings', () => {
            expect(GameConfig.COMBO_MULTIPLIER).toBe(1.5);
            expect(GameConfig.MAX_COMBO_MULTIPLIER).toBe(5.0);
        });
    });

    describe('ALL_TILE_TYPES', () => {
        test('should contain all tile type values', () => {
            expect(ALL_TILE_TYPES).toHaveLength(6);
            expect(ALL_TILE_TYPES).toContain('tennis-ball');
            expect(ALL_TILE_TYPES).toContain('racket');
            expect(ALL_TILE_TYPES).toContain('trophy');
            expect(ALL_TILE_TYPES).toContain('court');
            expect(ALL_TILE_TYPES).toContain('shoes');
            expect(ALL_TILE_TYPES).toContain('net');
        });

        test('should match TileType values', () => {
            const tileTypeValues = Object.values(TileType);
            expect(ALL_TILE_TYPES).toEqual(expect.arrayContaining(tileTypeValues));
        });
    });

    describe('DIRECTIONS', () => {
        test('should have correct direction vectors', () => {
            expect(DIRECTIONS.HORIZONTAL).toEqual({ dx: 1, dy: 0 });
            expect(DIRECTIONS.VERTICAL).toEqual({ dx: 0, dy: 1 });
        });
    });

    describe('GameEvents', () => {
        test('should have all required event names', () => {
            expect(GameEvents.TILE_SELECTED).toBe('tile-selected');
            expect(GameEvents.TILE_DESELECTED).toBe('tile-deselected');
            expect(GameEvents.TILES_SWAPPED).toBe('tiles-swapped');
            expect(GameEvents.MATCHES_FOUND).toBe('matches-found');
            expect(GameEvents.GAME_OVER).toBe('game-over');
        });
    });

    describe('ErrorCodes', () => {
        test('should have all required error codes', () => {
            expect(ErrorCodes.INVALID_MOVE).toBe('INVALID_MOVE');
            expect(ErrorCodes.INVALID_POSITION).toBe('INVALID_POSITION');
            expect(ErrorCodes.ANIMATION_ERROR).toBe('ANIMATION_ERROR');
            expect(ErrorCodes.STATE_ERROR).toBe('STATE_ERROR');
            expect(ErrorCodes.GRID_ERROR).toBe('GRID_ERROR');
        });
    });

    describe('StorageKeys', () => {
        test('should have correct storage key names', () => {
            expect(StorageKeys.HIGH_SCORE).toBe('tennis-puzzle-high-score');
            expect(StorageKeys.GAME_STATE).toBe('tennis-puzzle-game-state');
            expect(StorageKeys.SETTINGS).toBe('tennis-puzzle-settings');
        });
    });

    describe('DefaultSettings', () => {
        test('should have correct default values', () => {
            expect(DefaultSettings.soundEnabled).toBe(true);
            expect(DefaultSettings.animationsEnabled).toBe(true);
            expect(DefaultSettings.difficulty).toBe('normal');
        });
    });
});