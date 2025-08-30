// Tennis Match Puzzle - Helper Utilities

import { GameConfig, ALL_TILE_TYPES } from './constants.js';
import { Position } from './dataStructures.js';

/**
 * Random number and selection utilities
 */
export class RandomUtils {
    /**
     * Generate random integer between min and max (inclusive)
     */
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * Generate random float between min and max
     */
    static randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    }

    /**
     * Select random element from array
     */
    static randomElement(array) {
        if (!Array.isArray(array) || array.length === 0) {
            throw new Error('Array must be non-empty');
        }
        return array[Math.floor(Math.random() * array.length)];
    }

    /**
     * Generate random tile type
     */
    static randomTileType() {
        return this.randomElement(ALL_TILE_TYPES);
    }

    /**
     * Generate random position within grid bounds
     */
    static randomPosition() {
        return new Position(
            this.randomInt(0, GameConfig.GRID_HEIGHT - 1),
            this.randomInt(0, GameConfig.GRID_WIDTH - 1)
        );
    }

    /**
     * Shuffle array in place using Fisher-Yates algorithm
     */
    static shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    /**
     * Generate random grid with no initial matches
     */
    static generateRandomGrid() {
        const grid = [];
        
        for (let row = 0; row < GameConfig.GRID_HEIGHT; row++) {
            grid[row] = [];
            for (let col = 0; col < GameConfig.GRID_WIDTH; col++) {
                let tileType;
                let attempts = 0;
                const maxAttempts = 50;
                
                do {
                    tileType = this.randomTileType();
                    attempts++;
                } while (attempts < maxAttempts && this.wouldCreateMatch(grid, row, col, tileType));
                
                grid[row][col] = tileType;
            }
        }
        
        return grid;
    }

    /**
     * Check if placing a tile would create an immediate match
     */
    static wouldCreateMatch(grid, row, col, tileType) {
        // Check horizontal match (left side)
        if (col >= 2 && 
            grid[row][col - 1] === tileType && 
            grid[row][col - 2] === tileType) {
            return true;
        }
        
        // Check vertical match (top side)
        if (row >= 2 && 
            grid[row - 1][col] === tileType && 
            grid[row - 2][col] === tileType) {
            return true;
        }
        
        return false;
    }
}

/**
 * Array and collection utilities
 */
export class ArrayUtils {
    /**
     * Create 2D array filled with value
     */
    static create2D(rows, cols, fillValue = null) {
        return Array(rows).fill().map(() => Array(cols).fill(fillValue));
    }

    /**
     * Deep clone 2D array
     */
    static clone2D(array) {
        return array.map(row => [...row]);
    }

    /**
     * Check if two 2D arrays are equal
     */
    static equals2D(arr1, arr2) {
        if (arr1.length !== arr2.length) return false;
        
        for (let i = 0; i < arr1.length; i++) {
            if (arr1[i].length !== arr2[i].length) return false;
            for (let j = 0; j < arr1[i].length; j++) {
                if (arr1[i][j] !== arr2[i][j]) return false;
            }
        }
        
        return true;
    }

    /**
     * Flatten 2D array to 1D
     */
    static flatten2D(array) {
        return array.flat();
    }

    /**
     * Remove duplicates from array
     */
    static removeDuplicates(array, keyFn = null) {
        if (keyFn) {
            const seen = new Set();
            return array.filter(item => {
                const key = keyFn(item);
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        }
        
        return [...new Set(array)];
    }

    /**
     * Group array elements by key function
     */
    static groupBy(array, keyFn) {
        return array.reduce((groups, item) => {
            const key = keyFn(item);
            if (!groups[key]) groups[key] = [];
            groups[key].push(item);
            return groups;
        }, {});
    }

    /**
     * Find all indices where predicate is true
     */
    static findAllIndices(array, predicate) {
        const indices = [];
        for (let i = 0; i < array.length; i++) {
            if (predicate(array[i], i)) {
                indices.push(i);
            }
        }
        return indices;
    }
}

/**
 * Math and calculation utilities
 */
export class MathUtils {
    /**
     * Clamp value between min and max
     */
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /**
     * Linear interpolation between two values
     */
    static lerp(start, end, t) {
        return start + (end - start) * t;
    }

    /**
     * Map value from one range to another
     */
    static map(value, fromMin, fromMax, toMin, toMax) {
        const t = (value - fromMin) / (fromMax - fromMin);
        return this.lerp(toMin, toMax, t);
    }

    /**
     * Calculate distance between two points
     */
    static distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Calculate Manhattan distance between two points
     */
    static manhattanDistance(x1, y1, x2, y2) {
        return Math.abs(x2 - x1) + Math.abs(y2 - y1);
    }

    /**
     * Round to specified decimal places
     */
    static roundTo(value, decimals) {
        const factor = Math.pow(10, decimals);
        return Math.round(value * factor) / factor;
    }

    /**
     * Check if number is within tolerance of target
     */
    static isNear(value, target, tolerance = 0.001) {
        return Math.abs(value - target) <= tolerance;
    }
}

/**
 * Time and performance utilities
 */
export class TimeUtils {
    /**
     * Create a debounced function
     */
    static debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    }

    /**
     * Create a throttled function
     */
    static throttle(func, limit) {
        let inThrottle;
        return function (...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Wait for specified milliseconds
     */
    static wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Measure execution time of a function
     */
    static async measureTime(func, ...args) {
        const start = performance.now();
        const result = await func(...args);
        const end = performance.now();
        return {
            result,
            duration: end - start
        };
    }

    /**
     * Format milliseconds to human readable string
     */
    static formatDuration(ms) {
        if (ms < 1000) return `${Math.round(ms)}ms`;
        if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}m ${seconds}s`;
    }
}

/**
 * DOM and browser utilities
 */
export class DOMUtils {
    /**
     * Get element by ID with error handling
     */
    static getElementById(id) {
        const element = document.getElementById(id);
        if (!element) {
            throw new Error(`Element with ID '${id}' not found`);
        }
        return element;
    }

    /**
     * Create element with attributes and content
     */
    static createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        for (const [key, value] of Object.entries(attributes)) {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'style' && typeof value === 'object') {
                Object.assign(element.style, value);
            } else {
                element.setAttribute(key, value);
            }
        }
        
        if (content) {
            element.textContent = content;
        }
        
        return element;
    }

    /**
     * Get element position relative to viewport
     */
    static getElementPosition(element) {
        const rect = element.getBoundingClientRect();
        return {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height
        };
    }

    /**
     * Check if element is visible in viewport
     */
    static isElementVisible(element) {
        const rect = element.getBoundingClientRect();
        return rect.top >= 0 && 
               rect.left >= 0 && 
               rect.bottom <= window.innerHeight && 
               rect.right <= window.innerWidth;
    }

    /**
     * Add CSS class with animation support
     */
    static addClassWithAnimation(element, className, duration = 300) {
        return new Promise(resolve => {
            element.classList.add(className);
            setTimeout(() => {
                resolve();
            }, duration);
        });
    }

    /**
     * Remove CSS class with animation support
     */
    static removeClassWithAnimation(element, className, duration = 300) {
        return new Promise(resolve => {
            element.classList.remove(className);
            setTimeout(() => {
                resolve();
            }, duration);
        });
    }
}

/**
 * Local storage utilities
 */
export class StorageUtils {
    /**
     * Save data to localStorage with error handling
     */
    static save(key, data) {
        try {
            const serialized = JSON.stringify(data);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
            return false;
        }
    }

    /**
     * Load data from localStorage with error handling
     */
    static load(key, defaultValue = null) {
        try {
            const serialized = localStorage.getItem(key);
            if (serialized === null) return defaultValue;
            return JSON.parse(serialized);
        } catch (error) {
            console.error('Failed to load from localStorage:', error);
            return defaultValue;
        }
    }

    /**
     * Remove data from localStorage
     */
    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Failed to remove from localStorage:', error);
            return false;
        }
    }

    /**
     * Clear all localStorage data
     */
    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Failed to clear localStorage:', error);
            return false;
        }
    }

    /**
     * Check if localStorage is available
     */
    static isAvailable() {
        try {
            const test = '__localStorage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch {
            return false;
        }
    }
}

/**
 * Event utilities
 */
export class EventUtils {
    /**
     * Create custom event with data
     */
    static createEvent(type, data = {}) {
        return new CustomEvent(type, { detail: data });
    }

    /**
     * Add event listener with automatic cleanup
     */
    static addListener(element, event, handler, options = {}) {
        element.addEventListener(event, handler, options);
        
        // Return cleanup function
        return () => {
            element.removeEventListener(event, handler, options);
        };
    }

    /**
     * Add multiple event listeners
     */
    static addListeners(element, events) {
        const cleanupFunctions = [];
        
        for (const [event, handler, options] of events) {
            const cleanup = this.addListener(element, event, handler, options);
            cleanupFunctions.push(cleanup);
        }
        
        // Return function to cleanup all listeners
        return () => {
            cleanupFunctions.forEach(cleanup => cleanup());
        };
    }

    /**
     * Dispatch event on element
     */
    static dispatch(element, event) {
        element.dispatchEvent(event);
    }
}