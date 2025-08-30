// Tennis Match Puzzle - Validation Utilities

import { GameConfig, GameState, ALL_TILE_TYPES } from './constants.js';
import { Position } from './dataStructures.js';
import { GameErrors } from './errors.js';

/**
 * Validation utilities for game data and operations
 */
export class Validator {
    /**
     * Validate grid dimensions
     */
    static validateGridDimensions(width, height) {
        if (typeof width !== 'number' || typeof height !== 'number') {
            throw new Error('Grid dimensions must be numbers');
        }
        
        if (width <= 0 || height <= 0) {
            throw new Error('Grid dimensions must be positive');
        }
        
        if (width > 20 || height > 20) {
            throw new Error('Grid dimensions too large (max 20x20)');
        }
        
        return true;
    }

    /**
     * Validate game grid structure
     */
    static validateGrid(grid) {
        if (!Array.isArray(grid)) {
            throw GameErrors.gridError('Grid must be an array');
        }
        
        if (grid.length !== GameConfig.GRID_HEIGHT) {
            throw GameErrors.gridError(`Grid height must be ${GameConfig.GRID_HEIGHT}`);
        }
        
        for (let row = 0; row < grid.length; row++) {
            if (!Array.isArray(grid[row])) {
                throw GameErrors.gridError(`Grid row ${row} must be an array`);
            }
            
            if (grid[row].length !== GameConfig.GRID_WIDTH) {
                throw GameErrors.gridError(`Grid row ${row} width must be ${GameConfig.GRID_WIDTH}`);
            }
            
            for (let col = 0; col < grid[row].length; col++) {
                if (!this.isValidTileType(grid[row][col])) {
                    throw GameErrors.gridError(`Invalid tile type at (${row},${col}): ${grid[row][col]}`);
                }
            }
        }
        
        return true;
    }

    /**
     * Validate tile type
     */
    static isValidTileType(tileType) {
        return ALL_TILE_TYPES.includes(tileType);
    }

    /**
     * Validate position
     */
    static validatePosition(position) {
        if (!(position instanceof Position)) {
            if (typeof position === 'object' && position !== null) {
                position = Position.fromObject(position);
            } else {
                throw GameErrors.invalidPosition(position, 'Position must be Position instance or valid object');
            }
        }
        
        if (!position.isValid()) {
            throw GameErrors.invalidPosition(position, 'Position out of bounds');
        }
        
        return position;
    }

    /**
     * Validate move between two positions
     */
    static validateMove(from, to) {
        const fromPos = this.validatePosition(from);
        const toPos = this.validatePosition(to);
        
        if (fromPos.equals(toPos)) {
            throw GameErrors.invalidMove(fromPos, toPos, 'Cannot move to same position');
        }
        
        if (!fromPos.isAdjacentTo(toPos)) {
            throw GameErrors.invalidMove(fromPos, toPos, 'Positions must be adjacent');
        }
        
        return { from: fromPos, to: toPos };
    }

    /**
     * Validate game state
     */
    static validateGameState(state) {
        const validStates = Object.values(GameState);
        if (!validStates.includes(state)) {
            throw GameErrors.stateError(state, validStates.join('|'), 'state validation');
        }
        
        return true;
    }

    /**
     * Validate score
     */
    static validateScore(score) {
        if (typeof score !== 'number' || score < 0 || !Number.isInteger(score)) {
            throw new Error('Score must be a non-negative integer');
        }
        
        return true;
    }

    /**
     * Validate level
     */
    static validateLevel(level) {
        if (typeof level !== 'number' || level < 1 || !Number.isInteger(level)) {
            throw new Error('Level must be a positive integer');
        }
        
        return true;
    }

    /**
     * Validate animation duration
     */
    static validateAnimationDuration(duration) {
        if (typeof duration !== 'number' || duration < 0) {
            throw new Error('Animation duration must be a non-negative number');
        }
        
        if (duration > 5000) {
            throw new Error('Animation duration too long (max 5000ms)');
        }
        
        return true;
    }

    /**
     * Validate match length
     */
    static validateMatchLength(length) {
        if (typeof length !== 'number' || length < GameConfig.MIN_MATCH_LENGTH) {
            throw new Error(`Match length must be at least ${GameConfig.MIN_MATCH_LENGTH}`);
        }
        
        return true;
    }

    /**
     * Validate positions array for match
     */
    static validateMatchPositions(positions) {
        if (!Array.isArray(positions) || positions.length < GameConfig.MIN_MATCH_LENGTH) {
            throw new Error(`Match must have at least ${GameConfig.MIN_MATCH_LENGTH} positions`);
        }
        
        // Validate each position
        for (const pos of positions) {
            this.validatePosition(pos);
        }
        
        // Check if positions form a valid line (horizontal or vertical)
        const isHorizontal = positions.every(pos => pos.row === positions[0].row);
        const isVertical = positions.every(pos => pos.col === positions[0].col);
        
        if (!isHorizontal && !isVertical) {
            throw new Error('Match positions must form a horizontal or vertical line');
        }
        
        // Check if positions are consecutive
        if (isHorizontal) {
            const cols = positions.map(pos => pos.col).sort((a, b) => a - b);
            for (let i = 1; i < cols.length; i++) {
                if (cols[i] !== cols[i-1] + 1) {
                    throw new Error('Match positions must be consecutive');
                }
            }
        } else {
            const rows = positions.map(pos => pos.row).sort((a, b) => a - b);
            for (let i = 1; i < rows.length; i++) {
                if (rows[i] !== rows[i-1] + 1) {
                    throw new Error('Match positions must be consecutive');
                }
            }
        }
        
        return true;
    }

    /**
     * Validate game configuration
     */
    static validateGameConfig(config) {
        const requiredKeys = [
            'GRID_WIDTH', 'GRID_HEIGHT', 'MIN_MATCH_LENGTH', 
            'TILE_SIZE', 'ANIMATION_DURATION', 'SCORE_MULTIPLIER'
        ];
        
        for (const key of requiredKeys) {
            if (!(key in config)) {
                throw new Error(`Missing required config key: ${key}`);
            }
        }
        
        this.validateGridDimensions(config.GRID_WIDTH, config.GRID_HEIGHT);
        
        if (config.MIN_MATCH_LENGTH < 3) {
            throw new Error('MIN_MATCH_LENGTH must be at least 3');
        }
        
        if (config.TILE_SIZE <= 0) {
            throw new Error('TILE_SIZE must be positive');
        }
        
        this.validateAnimationDuration(config.ANIMATION_DURATION);
        
        return true;
    }

    /**
     * Validate input event data
     */
    static validateInputEvent(event) {
        if (!event || typeof event !== 'object') {
            throw new Error('Event must be an object');
        }
        
        // Validate common event properties
        if ('clientX' in event && typeof event.clientX !== 'number') {
            throw new Error('clientX must be a number');
        }
        
        if ('clientY' in event && typeof event.clientY !== 'number') {
            throw new Error('clientY must be a number');
        }
        
        return true;
    }

    /**
     * Validate settings object
     */
    static validateSettings(settings) {
        if (!settings || typeof settings !== 'object') {
            throw new Error('Settings must be an object');
        }
        
        if ('soundEnabled' in settings && typeof settings.soundEnabled !== 'boolean') {
            throw new Error('soundEnabled must be a boolean');
        }
        
        if ('animationsEnabled' in settings && typeof settings.animationsEnabled !== 'boolean') {
            throw new Error('animationsEnabled must be a boolean');
        }
        
        if ('difficulty' in settings) {
            const validDifficulties = ['easy', 'normal', 'hard'];
            if (!validDifficulties.includes(settings.difficulty)) {
                throw new Error(`difficulty must be one of: ${validDifficulties.join(', ')}`);
            }
        }
        
        return true;
    }
}

/**
 * Input sanitization utilities
 */
export class Sanitizer {
    /**
     * Sanitize position input
     */
    static sanitizePosition(input) {
        if (input instanceof Position) {
            return input;
        }
        
        if (typeof input === 'object' && input !== null) {
            const row = parseInt(input.row);
            const col = parseInt(input.col);
            
            if (isNaN(row) || isNaN(col)) {
                throw new Error('Position coordinates must be numbers');
            }
            
            return new Position(row, col);
        }
        
        throw new Error('Invalid position input');
    }

    /**
     * Sanitize score input
     */
    static sanitizeScore(input) {
        const score = parseInt(input);
        if (isNaN(score) || score < 0) {
            return 0;
        }
        return score;
    }

    /**
     * Sanitize level input
     */
    static sanitizeLevel(input) {
        const level = parseInt(input);
        if (isNaN(level) || level < 1) {
            return 1;
        }
        return level;
    }

    /**
     * Sanitize tile type input
     */
    static sanitizeTileType(input) {
        if (typeof input === 'string' && ALL_TILE_TYPES.includes(input)) {
            return input;
        }
        
        // Return random valid tile type as fallback
        return ALL_TILE_TYPES[Math.floor(Math.random() * ALL_TILE_TYPES.length)];
    }

    /**
     * Sanitize animation duration
     */
    static sanitizeAnimationDuration(input) {
        const duration = parseFloat(input);
        if (isNaN(duration) || duration < 0) {
            return GameConfig.ANIMATION_DURATION;
        }
        
        // Cap at reasonable maximum
        return Math.min(duration, 5000);
    }
}

/**
 * Type checking utilities
 */
export class TypeChecker {
    /**
     * Check if value is a valid grid
     */
    static isGrid(value) {
        try {
            Validator.validateGrid(value);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Check if value is a valid position
     */
    static isPosition(value) {
        return value instanceof Position || 
               (typeof value === 'object' && 
                value !== null && 
                typeof value.row === 'number' && 
                typeof value.col === 'number');
    }

    /**
     * Check if value is a valid tile type
     */
    static isTileType(value) {
        return typeof value === 'string' && ALL_TILE_TYPES.includes(value);
    }

    /**
     * Check if value is a valid game state
     */
    static isGameState(value) {
        return typeof value === 'string' && Object.values(GameState).includes(value);
    }

    /**
     * Check if value is a valid match
     */
    static isMatch(value) {
        return value && 
               typeof value === 'object' &&
               Array.isArray(value.positions) &&
               this.isTileType(value.type) &&
               typeof value.length === 'number';
    }

    /**
     * Check if value is a valid animation
     */
    static isAnimation(value) {
        return value &&
               typeof value === 'object' &&
               this.isPosition(value.from) &&
               this.isPosition(value.to) &&
               this.isTileType(value.tile) &&
               typeof value.duration === 'number';
    }
}