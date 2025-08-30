// Tennis Match Puzzle - Data Structure Utilities and Interfaces

import { GameConfig } from './constants.js';
import { GameErrors } from './errors.js';

/**
 * Position interface implementation
 * Represents a coordinate in the game grid
 */
export class Position {
    constructor(row, col) {
        this.row = row;
        this.col = col;
    }

    /**
     * Check if position is valid within grid bounds
     */
    isValid() {
        return this.row >= 0 && this.row < GameConfig.GRID_HEIGHT &&
               this.col >= 0 && this.col < GameConfig.GRID_WIDTH;
    }

    /**
     * Check if this position equals another position
     */
    equals(other) {
        return other instanceof Position && 
               this.row === other.row && 
               this.col === other.col;
    }

    /**
     * Check if this position is adjacent to another position
     */
    isAdjacentTo(other) {
        if (!(other instanceof Position)) return false;
        
        const rowDiff = Math.abs(this.row - other.row);
        const colDiff = Math.abs(this.col - other.col);
        
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }

    /**
     * Get distance to another position
     */
    distanceTo(other) {
        if (!(other instanceof Position)) return Infinity;
        
        return Math.abs(this.row - other.row) + Math.abs(this.col - other.col);
    }

    /**
     * Create a copy of this position
     */
    clone() {
        return new Position(this.row, this.col);
    }

    /**
     * Convert to string representation
     */
    toString() {
        return `(${this.row},${this.col})`;
    }

    /**
     * Convert to JSON
     */
    toJSON() {
        return { row: this.row, col: this.col };
    }

    /**
     * Create Position from object
     */
    static fromObject(obj) {
        if (!obj || typeof obj.row !== 'number' || typeof obj.col !== 'number') {
            throw GameErrors.invalidPosition(obj, 'Invalid position object');
        }
        return new Position(obj.row, obj.col);
    }
}

/**
 * Match interface implementation
 * Represents a group of matching tiles
 */
export class Match {
    constructor(positions, type, length = null) {
        this.positions = positions || [];
        this.type = type;
        this.length = length || this.positions.length;
        this.score = this.calculateScore();
        this.isHorizontal = this.checkIfHorizontal();
        this.isVertical = this.checkIfVertical();
    }

    /**
     * Calculate score for this match
     */
    calculateScore() {
        const baseScore = GameConfig.SCORE_MULTIPLIER[this.length] || 
                         GameConfig.SCORE_MULTIPLIER[5]; // Use max score for 5+ matches
        return baseScore;
    }

    /**
     * Check if match is horizontal
     */
    checkIfHorizontal() {
        if (this.positions.length < 2) return false;
        const firstRow = this.positions[0].row;
        return this.positions.every(pos => pos.row === firstRow);
    }

    /**
     * Check if match is vertical
     */
    checkIfVertical() {
        if (this.positions.length < 2) return false;
        const firstCol = this.positions[0].col;
        return this.positions.every(pos => pos.col === firstCol);
    }

    /**
     * Get the bounds of this match
     */
    getBounds() {
        if (this.positions.length === 0) return null;
        
        let minRow = this.positions[0].row;
        let maxRow = this.positions[0].row;
        let minCol = this.positions[0].col;
        let maxCol = this.positions[0].col;
        
        for (const pos of this.positions) {
            minRow = Math.min(minRow, pos.row);
            maxRow = Math.max(maxRow, pos.row);
            minCol = Math.min(minCol, pos.col);
            maxCol = Math.max(maxCol, pos.col);
        }
        
        return { minRow, maxRow, minCol, maxCol };
    }

    /**
     * Convert to JSON
     */
    toJSON() {
        return {
            positions: this.positions.map(pos => pos.toJSON()),
            type: this.type,
            length: this.length,
            score: this.score,
            isHorizontal: this.isHorizontal,
            isVertical: this.isVertical
        };
    }
}

/**
 * Animation interface implementation
 * Represents an animation between two positions
 */
export class Animation {
    constructor(from, to, tile, duration = GameConfig.ANIMATION_DURATION, type = 'move') {
        this.from = from instanceof Position ? from : Position.fromObject(from);
        this.to = to instanceof Position ? to : Position.fromObject(to);
        this.tile = tile;
        this.duration = duration;
        this.type = type; // 'move', 'swap', 'drop', 'spawn', 'remove'
        this.startTime = null;
        this.endTime = null;
        this.completed = false;
    }

    /**
     * Start the animation
     */
    start() {
        this.startTime = performance.now();
        this.endTime = this.startTime + this.duration;
        this.completed = false;
    }

    /**
     * Get animation progress (0-1)
     */
    getProgress(currentTime = performance.now()) {
        if (!this.startTime) return 0;
        if (this.completed) return 1;
        
        const elapsed = currentTime - this.startTime;
        const progress = Math.min(elapsed / this.duration, 1);
        
        if (progress >= 1) {
            this.completed = true;
        }
        
        return progress;
    }

    /**
     * Check if animation is complete
     */
    isComplete(currentTime = performance.now()) {
        if (this.completed) return true;
        if (!this.startTime) return false;
        return currentTime >= this.endTime;
    }

    /**
     * Get interpolated position at current time
     */
    getCurrentPosition(currentTime = performance.now()) {
        const progress = this.getProgress(currentTime);
        const easeProgress = this.easeInOutCubic(progress);
        
        return {
            row: this.from.row + (this.to.row - this.from.row) * easeProgress,
            col: this.from.col + (this.to.col - this.from.col) * easeProgress
        };
    }

    /**
     * Easing function for smooth animation
     */
    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    /**
     * Convert to JSON
     */
    toJSON() {
        return {
            from: this.from.toJSON(),
            to: this.to.toJSON(),
            tile: this.tile,
            duration: this.duration,
            type: this.type,
            completed: this.completed
        };
    }
}

/**
 * Utility functions for data structure operations
 */
export const DataUtils = {
    /**
     * Create a new position with validation
     */
    createPosition(row, col) {
        const pos = new Position(row, col);
        if (!pos.isValid()) {
            throw GameErrors.invalidPosition(pos, 'Position out of grid bounds');
        }
        return pos;
    },

    /**
     * Validate position array
     */
    validatePositions(positions) {
        if (!Array.isArray(positions)) {
            throw new Error('Positions must be an array');
        }
        
        for (const pos of positions) {
            if (!(pos instanceof Position) && !this.isValidPositionObject(pos)) {
                throw GameErrors.invalidPosition(pos, 'Invalid position in array');
            }
        }
        
        return true;
    },

    /**
     * Check if object is a valid position
     */
    isValidPositionObject(obj) {
        if (!obj || typeof obj !== 'object') return false;
        return typeof obj.row === 'number' && 
               typeof obj.col === 'number' &&
               obj.row >= 0 && obj.row < GameConfig.GRID_HEIGHT &&
               obj.col >= 0 && obj.col < GameConfig.GRID_WIDTH;
    },

    /**
     * Get all adjacent positions for a given position
     */
    getAdjacentPositions(position) {
        const adjacent = [];
        const directions = [
            { row: -1, col: 0 }, // up
            { row: 1, col: 0 },  // down
            { row: 0, col: -1 }, // left
            { row: 0, col: 1 }   // right
        ];
        
        for (const dir of directions) {
            const newRow = position.row + dir.row;
            const newCol = position.col + dir.col;
            const newPos = new Position(newRow, newCol);
            
            if (newPos.isValid()) {
                adjacent.push(newPos);
            }
        }
        
        return adjacent;
    },

    /**
     * Convert grid coordinates to pixel coordinates
     */
    gridToPixel(position, tileSize = GameConfig.TILE_SIZE, gridGap = GameConfig.GRID_GAP) {
        return {
            x: position.col * (tileSize + gridGap),
            y: position.row * (tileSize + gridGap)
        };
    },

    /**
     * Convert pixel coordinates to grid coordinates
     */
    pixelToGrid(x, y, tileSize = GameConfig.TILE_SIZE, gridGap = GameConfig.GRID_GAP) {
        const col = Math.floor(x / (tileSize + gridGap));
        const row = Math.floor(y / (tileSize + gridGap));
        return new Position(row, col);
    },

    /**
     * Check if two position arrays are equal
     */
    positionArraysEqual(arr1, arr2) {
        if (arr1.length !== arr2.length) return false;
        
        for (let i = 0; i < arr1.length; i++) {
            if (!arr1[i].equals(arr2[i])) return false;
        }
        
        return true;
    },

    /**
     * Sort positions by row then column
     */
    sortPositions(positions) {
        return positions.sort((a, b) => {
            if (a.row !== b.row) return a.row - b.row;
            return a.col - b.col;
        });
    },

    /**
     * Remove duplicate positions from array
     */
    removeDuplicatePositions(positions) {
        const unique = [];
        const seen = new Set();
        
        for (const pos of positions) {
            const key = `${pos.row},${pos.col}`;
            if (!seen.has(key)) {
                seen.add(key);
                unique.push(pos);
            }
        }
        
        return unique;
    }
};