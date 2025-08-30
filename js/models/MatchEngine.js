// Tennis Match Puzzle - Match Detection Engine

import { GameConfig } from '../utils/constants.js';

/**
 * Match detection and scoring algorithms
 */
export class MatchEngine {
    constructor() {
        // Cache for performance optimization
        this.matchCache = new Map();
    }

    /**
     * Find all matches in the grid
     */
    findAllMatches(grid) {
        const matches = [];
        
        // Find horizontal matches
        matches.push(...this.findHorizontalMatches(grid));
        
        // Find vertical matches
        matches.push(...this.findVerticalMatches(grid));
        
        // Remove duplicate positions and merge overlapping matches
        return this.mergeOverlappingMatches(matches);
    }

    /**
     * Find horizontal matches in the grid
     */
    findHorizontalMatches(grid) {
        const matches = [];
        const height = grid.length;
        
        if (height === 0) {
            return matches;
        }
        
        const width = grid[0].length;

        for (let row = 0; row < height; row++) {
            let currentMatch = [];
            let currentType = null;

            for (let col = 0; col < width; col++) {
                const tileType = grid[row][col];

                if (tileType === currentType) {
                    currentMatch.push({ row, col });
                } else {
                    // Check if previous match is valid
                    if (currentMatch.length >= GameConfig.MIN_MATCH_LENGTH) {
                        matches.push({
                            positions: [...currentMatch],
                            type: currentType,
                            length: currentMatch.length,
                            direction: 'horizontal'
                        });
                    }

                    // Start new match
                    currentMatch = [{ row, col }];
                    currentType = tileType;
                }
            }

            // Check final match in row
            if (currentMatch.length >= GameConfig.MIN_MATCH_LENGTH) {
                matches.push({
                    positions: [...currentMatch],
                    type: currentType,
                    length: currentMatch.length,
                    direction: 'horizontal'
                });
            }
        }

        return matches;
    }    /**

     * Find vertical matches in the grid
     */
    findVerticalMatches(grid) {
        const matches = [];
        const height = grid.length;
        
        if (height === 0) {
            return matches;
        }
        
        const width = grid[0].length;

        for (let col = 0; col < width; col++) {
            let currentMatch = [];
            let currentType = null;

            for (let row = 0; row < height; row++) {
                const tileType = grid[row][col];

                if (tileType === currentType) {
                    currentMatch.push({ row, col });
                } else {
                    // Check if previous match is valid
                    if (currentMatch.length >= GameConfig.MIN_MATCH_LENGTH) {
                        matches.push({
                            positions: [...currentMatch],
                            type: currentType,
                            length: currentMatch.length,
                            direction: 'vertical'
                        });
                    }

                    // Start new match
                    currentMatch = [{ row, col }];
                    currentType = tileType;
                }
            }

            // Check final match in column
            if (currentMatch.length >= GameConfig.MIN_MATCH_LENGTH) {
                matches.push({
                    positions: [...currentMatch],
                    type: currentType,
                    length: currentMatch.length,
                    direction: 'vertical'
                });
            }
        }

        return matches;
    }

    /**
     * Merge overlapping matches to avoid double-counting
     */
    mergeOverlappingMatches(matches) {
        // For now, return all matches - merging logic can be added later if needed
        return matches;
    }

    /**
     * Calculate score for a match
     */
    calculateScore(matchLength, comboMultiplier = 1) {
        const baseScore = GameConfig.SCORE_MULTIPLIER[matchLength] || 
                         GameConfig.SCORE_MULTIPLIER[5]; // Use max score for 5+ matches
        
        return Math.floor(baseScore * comboMultiplier);
    }

    /**
     * Check if a move would create valid matches
     */
    isValidMove(grid, from, to) {
        // Validate positions
        const height = grid.length;
        const width = height > 0 ? grid[0].length : 0;
        
        if (!this.isValidPosition(from, height, width) || 
            !this.isValidPosition(to, height, width)) {
            return false;
        }

        // Check if positions are adjacent
        if (!this.areAdjacent(from, to)) {
            return false;
        }

        // Create a copy of the grid with the swap
        const testGrid = this.createGridCopy(grid);
        this.swapInGrid(testGrid, from, to);
        
        // Check if the swap creates any matches
        const matches = this.findAllMatches(testGrid);
        return matches.length > 0;
    }

    /**
     * Check if there are any valid moves available
     */
    hasValidMoves(grid) {
        const height = grid.length;
        const width = grid[0].length;

        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                const currentPos = { row, col };
                
                // Check all adjacent positions
                const adjacentPositions = [
                    { row: row - 1, col },
                    { row: row + 1, col },
                    { row, col: col - 1 },
                    { row, col: col + 1 }
                ];

                for (const adjPos of adjacentPositions) {
                    if (this.isValidPosition(adjPos, height, width)) {
                        if (this.isValidMove(grid, currentPos, adjPos)) {
                            return true;
                        }
                    }
                }
            }
        }

        return false;
    }

    /**
     * Create a deep copy of the grid
     */
    createGridCopy(grid) {
        return grid.map(row => [...row]);
    }

    /**
     * Swap two tiles in a grid
     */
    swapInGrid(grid, pos1, pos2) {
        const temp = grid[pos1.row][pos1.col];
        grid[pos1.row][pos1.col] = grid[pos2.row][pos2.col];
        grid[pos2.row][pos2.col] = temp;
    }

    /**
     * Check if position is valid for given grid dimensions
     */
    isValidPosition(pos, height, width) {
        return pos.row >= 0 && pos.row < height && pos.col >= 0 && pos.col < width;
    }

    /**
     * Check if two positions are adjacent
     */
    areAdjacent(pos1, pos2) {
        const rowDiff = Math.abs(pos1.row - pos2.row);
        const colDiff = Math.abs(pos1.col - pos2.col);
        
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }

    /**
     * Clear the match cache
     */
    clearCache() {
        this.matchCache.clear();
    }
}