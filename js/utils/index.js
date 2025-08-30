// Tennis Match Puzzle - Utilities Index
// Central export point for all utility modules

// Core data structures and interfaces
export { Position, Match, Animation, DataUtils } from './dataStructures.js';

// Validation and type checking
export { Validator, Sanitizer, TypeChecker } from './validation.js';

// Helper utilities
export { 
    RandomUtils, 
    ArrayUtils, 
    MathUtils, 
    TimeUtils, 
    DOMUtils, 
    StorageUtils, 
    EventUtils 
} from './helpers.js';

// Error handling
export { GameError, GameErrors, ErrorHandler, errorHandler } from './errors.js';

// Constants and configuration
export { 
    TileType, 
    GameState, 
    GameConfig, 
    ALL_TILE_TYPES, 
    DIRECTIONS, 
    GameEvents, 
    ErrorCodes, 
    StorageKeys, 
    DefaultSettings 
} from './constants.js';

// Convenience re-exports for common operations
export const Utils = {
    // Position utilities
    createPosition: (row, col) => new Position(row, col),
    randomPosition: () => RandomUtils.randomPosition(),
    
    // Grid utilities
    createGrid: (fillValue = null) => ArrayUtils.create2D(
        GameConfig.GRID_HEIGHT, 
        GameConfig.GRID_WIDTH, 
        fillValue
    ),
    randomGrid: () => RandomUtils.generateRandomGrid(),
    
    // Tile utilities
    randomTile: () => RandomUtils.randomTileType(),
    isValidTile: (tile) => TypeChecker.isTileType(tile),
    
    // Animation utilities
    createAnimation: (from, to, tile, duration = GameConfig.ANIMATION_DURATION, type = 'move') => 
        new Animation(from, to, tile, duration, type),
    
    // Validation shortcuts
    validateMove: (from, to) => Validator.validateMove(from, to),
    validateGrid: (grid) => Validator.validateGrid(grid),
    
    // Storage shortcuts
    saveGame: (gameState) => StorageUtils.save(StorageKeys.GAME_STATE, gameState),
    loadGame: () => StorageUtils.load(StorageKeys.GAME_STATE),
    saveHighScore: (score) => StorageUtils.save(StorageKeys.HIGH_SCORE, score),
    loadHighScore: () => StorageUtils.load(StorageKeys.HIGH_SCORE, 0),
    
    // Time utilities
    wait: (ms) => TimeUtils.wait(ms),
    debounce: (func, delay) => TimeUtils.debounce(func, delay),
    throttle: (func, limit) => TimeUtils.throttle(func, limit),
    
    // Math utilities
    clamp: (value, min, max) => MathUtils.clamp(value, min, max),
    lerp: (start, end, t) => MathUtils.lerp(start, end, t),
    
    // Array utilities
    shuffle: (array) => RandomUtils.shuffle([...array]), // Non-mutating version
    removeDuplicates: (array, keyFn) => ArrayUtils.removeDuplicates(array, keyFn),
    
    // DOM utilities
    createElement: (tag, attrs, content) => DOMUtils.createElement(tag, attrs, content),
    getElement: (id) => DOMUtils.getElementById(id),
    
    // Event utilities
    createEvent: (type, data) => EventUtils.createEvent(type, data),
    addListener: (element, event, handler, options) => EventUtils.addListener(element, event, handler, options)
};