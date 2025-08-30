// Tennis Match Puzzle - Algorithm Performance Optimizer

import { performanceMonitor } from './PerformanceMonitor.js';

/**
 * Algorithm optimization utilities for improving game performance
 */
export class AlgorithmOptimizer {
    constructor() {
        this.cache = new Map();
        this.memoizedFunctions = new Map();
        this.batchOperations = new Map();
        this.optimizationEnabled = true;
    }

    /**
     * Enable or disable algorithm optimizations
     */
    setOptimizationEnabled(enabled) {
        this.optimizationEnabled = enabled;
        if (!enabled) {
            this.clearCache();
        }
    }

    /**
     * Memoize function results to avoid redundant calculations
     */
    memoize(fn, keyGenerator = (...args) => JSON.stringify(args)) {
        if (!this.optimizationEnabled) return fn;
        
        const memoizedFn = (...args) => {
            const key = keyGenerator(...args);
            
            if (this.cache.has(key)) {
                return this.cache.get(key);
            }
            
            const result = fn(...args);
            this.cache.set(key, result);
            
            // Limit cache size to prevent memory issues
            if (this.cache.size > 1000) {
                const firstKey = this.cache.keys().next().value;
                this.cache.delete(firstKey);
            }
            
            return result;
        };
        
        this.memoizedFunctions.set(fn, memoizedFn);
        return memoizedFn;
    }

    /**
     * Optimize grid operations using spatial indexing
     */
    createSpatialIndex(grid) {
        if (!this.optimizationEnabled) return null;
        
        const index = {
            byType: new Map(),
            byPosition: new Map(),
            adjacencyList: new Map()
        };
        
        // Index tiles by type
        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[row].length; col++) {
                const tileType = grid[row][col];
                const position = `${row},${col}`;
                
                // Index by type
                if (!index.byType.has(tileType)) {
                    index.byType.set(tileType, []);
                }
                index.byType.get(tileType).push({ row, col });
                
                // Index by position
                index.byPosition.set(position, tileType);
                
                // Build adjacency list
                const adjacents = this.getAdjacentPositions(row, col, grid.length, grid[0].length);
                index.adjacencyList.set(position, adjacents);
            }
        }
        
        return index;
    }

    /**
     * Get adjacent positions for a given cell
     */
    getAdjacentPositions(row, col, maxRow, maxCol) {
        const adjacents = [];
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1] // up, down, left, right
        ];
        
        for (const [dRow, dCol] of directions) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (newRow >= 0 && newRow < maxRow && newCol >= 0 && newCol < maxCol) {
                adjacents.push({ row: newRow, col: newCol });
            }
        }
        
        return adjacents;
    }

    /**
     * Optimize match finding using spatial indexing
     */
    optimizedMatchFinding(grid, spatialIndex = null) {
        if (!this.optimizationEnabled) return null;
        
        const index = spatialIndex || this.createSpatialIndex(grid);
        const matches = [];
        const visited = new Set();
        
        // Use spatial index to find matches more efficiently
        for (const [tileType, positions] of index.byType.entries()) {
            if (positions.length < 3) continue; // Need at least 3 for a match
            
            // Check horizontal matches
            const horizontalGroups = this.groupByRow(positions);
            for (const [row, rowPositions] of horizontalGroups.entries()) {
                const horizontalMatches = this.findConsecutiveMatches(rowPositions, 'col');
                matches.push(...horizontalMatches.map(match => ({
                    type: tileType,
                    positions: match,
                    direction: 'horizontal',
                    length: match.length
                })));
            }
            
            // Check vertical matches
            const verticalGroups = this.groupByColumn(positions);
            for (const [col, colPositions] of verticalGroups.entries()) {
                const verticalMatches = this.findConsecutiveMatches(colPositions, 'row');
                matches.push(...verticalMatches.map(match => ({
                    type: tileType,
                    positions: match,
                    direction: 'vertical',
                    length: match.length
                })));
            }
        }
        
        return matches;
    }

    /**
     * Group positions by row
     */
    groupByRow(positions) {
        const groups = new Map();
        
        for (const pos of positions) {
            if (!groups.has(pos.row)) {
                groups.set(pos.row, []);
            }
            groups.get(pos.row).push(pos);
        }
        
        // Sort positions within each row
        for (const [row, rowPositions] of groups.entries()) {
            rowPositions.sort((a, b) => a.col - b.col);
        }
        
        return groups;
    }

    /**
     * Group positions by column
     */
    groupByColumn(positions) {
        const groups = new Map();
        
        for (const pos of positions) {
            if (!groups.has(pos.col)) {
                groups.set(pos.col, []);
            }
            groups.get(pos.col).push(pos);
        }
        
        // Sort positions within each column
        for (const [col, colPositions] of groups.entries()) {
            colPositions.sort((a, b) => a.row - b.row);
        }
        
        return groups;
    }

    /**
     * Find consecutive matches in a sorted array of positions
     */
    findConsecutiveMatches(positions, coordinateKey) {
        const matches = [];
        let currentMatch = [];
        
        for (let i = 0; i < positions.length; i++) {
            const pos = positions[i];
            
            if (currentMatch.length === 0) {
                currentMatch.push(pos);
            } else {
                const lastPos = currentMatch[currentMatch.length - 1];
                const isConsecutive = pos[coordinateKey] === lastPos[coordinateKey] + 1;
                
                if (isConsecutive) {
                    currentMatch.push(pos);
                } else {
                    // End of consecutive sequence
                    if (currentMatch.length >= 3) {
                        matches.push([...currentMatch]);
                    }
                    currentMatch = [pos];
                }
            }
        }
        
        // Check final match
        if (currentMatch.length >= 3) {
            matches.push(currentMatch);
        }
        
        return matches;
    }

    /**
     * Batch DOM operations to reduce reflow/repaint
     */
    batchDOMOperations(operationName, operations) {
        if (!this.optimizationEnabled) {
            operations.forEach(op => op());
            return;
        }
        
        return performanceMonitor.measureOperation(`batch-${operationName}`, () => {
            // Use document fragment for batch DOM operations
            const fragment = document.createDocumentFragment();
            const elementsToUpdate = [];
            
            // Collect all DOM operations
            operations.forEach(operation => {
                if (typeof operation === 'function') {
                    const result = operation();
                    if (result && result.nodeType) {
                        fragment.appendChild(result);
                    } else if (result && result.element && result.updates) {
                        elementsToUpdate.push(result);
                    }
                }
            });
            
            // Apply all updates in a single batch
            if (fragment.children.length > 0) {
                document.body.appendChild(fragment);
            }
            
            // Apply style updates
            if (elementsToUpdate.length > 0) {
                // Force layout calculation once
                document.body.offsetHeight;
                
                elementsToUpdate.forEach(({ element, updates }) => {
                    Object.assign(element.style, updates);
                });
            }
        });
    }

    /**
     * Optimize animation sequences
     */
    optimizeAnimationSequence(animations) {
        if (!this.optimizationEnabled) return animations;
        
        // Group animations by type and timing
        const animationGroups = {
            parallel: [], // Can run simultaneously
            sequential: [] // Must run in order
        };
        
        // Analyze animation dependencies
        for (let i = 0; i < animations.length; i++) {
            const animation = animations[i];
            const hasConflicts = animations.slice(i + 1).some(otherAnim => 
                this.animationsConflict(animation, otherAnim)
            );
            
            if (hasConflicts) {
                animationGroups.sequential.push(animation);
            } else {
                animationGroups.parallel.push(animation);
            }
        }
        
        return animationGroups;
    }

    /**
     * Check if two animations conflict (affect same elements)
     */
    animationsConflict(anim1, anim2) {
        // Check if animations affect the same DOM elements
        if (anim1.element === anim2.element) return true;
        
        // Check if animations affect overlapping positions
        if (anim1.positions && anim2.positions) {
            return anim1.positions.some(pos1 => 
                anim2.positions.some(pos2 => 
                    pos1.row === pos2.row && pos1.col === pos2.col
                )
            );
        }
        
        return false;
    }

    /**
     * Optimize grid validation using incremental checking
     */
    createIncrementalValidator(grid) {
        if (!this.optimizationEnabled) return null;
        
        const validator = {
            dirtyRegions: new Set(),
            lastValidState: this.deepCloneGrid(grid),
            
            markDirty(row, col, radius = 1) {
                for (let r = Math.max(0, row - radius); r <= Math.min(grid.length - 1, row + radius); r++) {
                    for (let c = Math.max(0, col - radius); c <= Math.min(grid[0].length - 1, col + radius); c++) {
                        this.dirtyRegions.add(`${r},${c}`);
                    }
                }
            },
            
            validateIncremental(currentGrid) {
                const errors = [];
                
                // Only validate dirty regions
                for (const regionKey of this.dirtyRegions) {
                    const [row, col] = regionKey.split(',').map(Number);
                    
                    // Validate this region
                    const regionErrors = this.validateRegion(currentGrid, row, col);
                    errors.push(...regionErrors);
                }
                
                // Clear dirty regions after validation
                this.dirtyRegions.clear();
                
                // Update last valid state if no errors
                if (errors.length === 0) {
                    this.lastValidState = this.deepCloneGrid(currentGrid);
                }
                
                return errors;
            },
            
            validateRegion(grid, centerRow, centerCol) {
                const errors = [];
                const checkRadius = 2;
                
                for (let r = Math.max(0, centerRow - checkRadius); r <= Math.min(grid.length - 1, centerRow + checkRadius); r++) {
                    for (let c = Math.max(0, centerCol - checkRadius); c <= Math.min(grid[0].length - 1, centerCol + checkRadius); c++) {
                        const tile = grid[r][c];
                        
                        // Validate tile type
                        if (!this.isValidTileType(tile)) {
                            errors.push({
                                type: 'invalid-tile-type',
                                position: { row: r, col: c },
                                value: tile
                            });
                        }
                    }
                }
                
                return errors;
            },
            
            isValidTileType(tile) {
                const validTypes = ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'];
                return validTypes.includes(tile);
            }
        };
        
        return validator;
    }

    /**
     * Deep clone grid for state comparison
     */
    deepCloneGrid(grid) {
        return grid.map(row => [...row]);
    }

    /**
     * Optimize pathfinding for tile movements
     */
    optimizePathfinding(grid, start, end) {
        if (!this.optimizationEnabled) return null;
        
        // Use A* algorithm for optimal pathfinding
        const openSet = [start];
        const closedSet = new Set();
        const gScore = new Map();
        const fScore = new Map();
        const cameFrom = new Map();
        
        const startKey = `${start.row},${start.col}`;
        const endKey = `${end.row},${end.col}`;
        
        gScore.set(startKey, 0);
        fScore.set(startKey, this.heuristic(start, end));
        
        while (openSet.length > 0) {
            // Find node with lowest fScore
            let current = openSet.reduce((lowest, node) => {
                const nodeKey = `${node.row},${node.col}`;
                const lowestKey = `${lowest.row},${lowest.col}`;
                return fScore.get(nodeKey) < fScore.get(lowestKey) ? node : lowest;
            });
            
            const currentKey = `${current.row},${current.col}`;
            
            if (currentKey === endKey) {
                // Reconstruct path
                const path = [];
                while (cameFrom.has(currentKey)) {
                    path.unshift(current);
                    const parentKey = cameFrom.get(currentKey);
                    const [row, col] = parentKey.split(',').map(Number);
                    current = { row, col };
                }
                path.unshift(start);
                return path;
            }
            
            openSet.splice(openSet.indexOf(current), 1);
            closedSet.add(currentKey);
            
            // Check neighbors
            const neighbors = this.getAdjacentPositions(current.row, current.col, grid.length, grid[0].length);
            
            for (const neighbor of neighbors) {
                const neighborKey = `${neighbor.row},${neighbor.col}`;
                
                if (closedSet.has(neighborKey)) continue;
                
                const tentativeGScore = gScore.get(currentKey) + 1;
                
                if (!openSet.some(n => `${n.row},${n.col}` === neighborKey)) {
                    openSet.push(neighbor);
                } else if (tentativeGScore >= gScore.get(neighborKey)) {
                    continue;
                }
                
                cameFrom.set(neighborKey, currentKey);
                gScore.set(neighborKey, tentativeGScore);
                fScore.set(neighborKey, tentativeGScore + this.heuristic(neighbor, end));
            }
        }
        
        return null; // No path found
    }

    /**
     * Heuristic function for A* pathfinding (Manhattan distance)
     */
    heuristic(pos1, pos2) {
        return Math.abs(pos1.row - pos2.row) + Math.abs(pos1.col - pos2.col);
    }

    /**
     * Clear all caches and optimization data
     */
    clearCache() {
        this.cache.clear();
        this.memoizedFunctions.clear();
        this.batchOperations.clear();
        console.log('Algorithm optimizer cache cleared');
    }

    /**
     * Get optimization statistics
     */
    getOptimizationStats() {
        return {
            cacheSize: this.cache.size,
            memoizedFunctions: this.memoizedFunctions.size,
            batchOperations: this.batchOperations.size,
            optimizationEnabled: this.optimizationEnabled
        };
    }
}

// Create singleton instance
export const algorithmOptimizer = new AlgorithmOptimizer();