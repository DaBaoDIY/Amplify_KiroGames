// Tennis Match Puzzle - Game Model

import { GameConfig, GameState, ALL_TILE_TYPES } from '../utils/constants.js';
import { GameErrors, errorHandler } from '../utils/errors.js';

/**
 * Core game data model and state management
 */
export class GameModel {
    constructor(width = GameConfig.GRID_WIDTH, height = GameConfig.GRID_HEIGHT) {
        this.width = width;
        this.height = height;
        this.grid = [];
        this.score = 0;
        this.level = 1;
        this.moves = 0;
        this.gameState = GameState.IDLE;
        this.selectedTile = null;
        this.combo = 0;
        this.highScore = this.loadHighScore();
        
        // Enhanced game features
        this.targetScore = GameConfig.LEVEL_TARGET_SCORES[this.level] || 1000;
        this.timeRemaining = GameConfig.LEVEL_TIME_LIMIT;
        this.gameTimer = null;
        this.isPaused = false;
        this.pausedTime = 0;
        this.gameStartTime = null;
        
        // Game settings
        this.settings = this.loadSettings();
        
        // Event listeners for model changes
        this.listeners = new Map();
        
        this.initializeGrid();
    }

    /**
     * Initialize the game grid with random tiles
     */
    initializeGrid() {
        try {
            this.grid = [];
            
            for (let row = 0; row < this.height; row++) {
                this.grid[row] = [];
                for (let col = 0; col < this.width; col++) {
                    this.grid[row][col] = this.generateRandomTile();
                }
            }
            
            // Ensure no initial matches exist
            this.removeInitialMatches();
            
            this.emit('grid-initialized', { grid: this.grid });
        } catch (error) {
            errorHandler.handle(GameErrors.gridError('Failed to initialize grid'), { model: this });
            throw error;
        }
    }

    /**
     * Generate a random tile type
     */
    generateRandomTile() {
        const randomIndex = Math.floor(Math.random() * ALL_TILE_TYPES.length);
        return ALL_TILE_TYPES[randomIndex];
    }

    /**
     * Remove any initial matches that might exist after grid generation
     */
    removeInitialMatches() {
        let hasMatches = true;
        let attempts = 0;
        const maxAttempts = 100;

        while (hasMatches && attempts < maxAttempts) {
            hasMatches = false;
            
            for (let row = 0; row < this.height; row++) {
                for (let col = 0; col < this.width; col++) {
                    if (this.hasMatchAt(row, col)) {
                        this.grid[row][col] = this.generateRandomTile();
                        hasMatches = true;
                    }
                }
            }
            
            attempts++;
        }

        if (attempts >= maxAttempts) {
            console.warn('Could not remove all initial matches after maximum attempts');
        }
    }

    /**
     * Check if there's a match at the given position
     */
    hasMatchAt(row, col) {
        if (!this.isValidPosition(row, col)) {
            return false;
        }
        
        const tileType = this.grid[row][col];
        
        // Check horizontal match
        let horizontalCount = 1;
        // Count left
        for (let c = col - 1; c >= 0 && this.grid[row][c] === tileType; c--) {
            horizontalCount++;
        }
        // Count right
        for (let c = col + 1; c < this.width && this.grid[row][c] === tileType; c++) {
            horizontalCount++;
        }
        
        // Check vertical match
        let verticalCount = 1;
        // Count up
        for (let r = row - 1; r >= 0 && this.grid[r][col] === tileType; r--) {
            verticalCount++;
        }
        // Count down
        for (let r = row + 1; r < this.height && this.grid[r][col] === tileType; r++) {
            verticalCount++;
        }
        
        return horizontalCount >= GameConfig.MIN_MATCH_LENGTH || 
               verticalCount >= GameConfig.MIN_MATCH_LENGTH;
    }

    /**
     * Get tile at position
     */
    getTile(row, col) {
        if (!this.isValidPosition(row, col)) {
            throw GameErrors.invalidPosition({ row, col }, 'Position out of grid bounds');
        }
        return this.grid[row][col];
    }

    /**
     * Set tile at position
     */
    setTile(row, col, tileType) {
        if (!this.isValidPosition(row, col)) {
            throw GameErrors.invalidPosition({ row, col }, 'Position out of grid bounds');
        }
        
        const oldTile = this.grid[row][col];
        this.grid[row][col] = tileType;
        
        this.emit('tile-changed', { 
            position: { row, col }, 
            oldTile, 
            newTile: tileType 
        });
    }

    /**
     * Check if position is valid
     */
    isValidPosition(row, col) {
        return row >= 0 && row < this.height && col >= 0 && col < this.width;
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
     * Swap tiles at two positions
     */
    swapTiles(pos1, pos2) {
        // Validate positions
        if (!this.isValidPosition(pos1.row, pos1.col)) {
            throw GameErrors.invalidPosition(pos1, 'First position out of grid bounds');
        }
        if (!this.isValidPosition(pos2.row, pos2.col)) {
            throw GameErrors.invalidPosition(pos2, 'Second position out of grid bounds');
        }

        // Check if positions are adjacent
        if (!this.areAdjacent(pos1, pos2)) {
            throw GameErrors.invalidMove(pos1, pos2, 'Positions are not adjacent');
        }

        // Perform the swap
        const tile1 = this.grid[pos1.row][pos1.col];
        const tile2 = this.grid[pos2.row][pos2.col];
        
        this.grid[pos1.row][pos1.col] = tile2;
        this.grid[pos2.row][pos2.col] = tile1;

        // Increment moves counter
        this.moves++;

        // Emit swap event
        this.emit('tiles-swapped', {
            pos1,
            pos2,
            tile1,
            tile2,
            moves: this.moves
        });

        return true;
    }

    /**
     * Check if a move would create valid matches
     */
    isValidMove(pos1, pos2) {
        // Validate positions
        if (!this.isValidPosition(pos1.row, pos1.col) || 
            !this.isValidPosition(pos2.row, pos2.col)) {
            return false;
        }

        // Check if positions are adjacent
        if (!this.areAdjacent(pos1, pos2)) {
            return false;
        }

        // Create a temporary copy of the grid to test the move
        const originalGrid = this.grid.map(row => [...row]);
        
        try {
            // Perform temporary swap
            const tile1 = this.grid[pos1.row][pos1.col];
            const tile2 = this.grid[pos2.row][pos2.col];
            
            this.grid[pos1.row][pos1.col] = tile2;
            this.grid[pos2.row][pos2.col] = tile1;

            // Check if the swap creates any matches
            const hasMatches = this.hasMatchAt(pos1.row, pos1.col) || 
                              this.hasMatchAt(pos2.row, pos2.col);

            return hasMatches;
        } finally {
            // Restore original grid
            this.grid = originalGrid;
        }
    }

    /**
     * Check if there are any valid moves available on the board
     */
    hasValidMoves() {
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                const currentPos = { row, col };
                
                // Check all adjacent positions
                const adjacentPositions = [
                    { row: row - 1, col }, // Up
                    { row: row + 1, col }, // Down
                    { row, col: col - 1 }, // Left
                    { row, col: col + 1 }  // Right
                ];

                for (const adjPos of adjacentPositions) {
                    if (this.isValidPosition(adjPos.row, adjPos.col)) {
                        if (this.isValidMove(currentPos, adjPos)) {
                            return true;
                        }
                    }
                }
            }
        }

        return false;
    }

    /**
     * Remove tiles at specified positions
     * @param {Array<{row: number, col: number}>} positions - Positions of tiles to remove
     * @returns {Array<{position: {row: number, col: number}, tile: string}>} - Removed tiles data
     */
    removeTiles(positions) {
        if (!Array.isArray(positions)) {
            throw GameErrors.invalidMove(null, null, 'Positions must be an array');
        }

        const removedTiles = [];

        try {
            // Validate all positions first
            for (const pos of positions) {
                if (!this.isValidPosition(pos.row, pos.col)) {
                    throw GameErrors.invalidPosition(pos, 'Position out of grid bounds');
                }
            }

            // Remove tiles and collect data
            for (const pos of positions) {
                const tileType = this.grid[pos.row][pos.col];
                this.grid[pos.row][pos.col] = null; // Mark as empty
                
                removedTiles.push({
                    position: { row: pos.row, col: pos.col },
                    tile: tileType
                });
            }

            this.emit('tiles-removed', { 
                removedTiles,
                positions 
            });

            return removedTiles;
        } catch (error) {
            errorHandler.handle(error, { positions, model: this });
            throw error;
        }
    }

    /**
     * Calculate drop animations for tiles after removal
     * @returns {Array<{from: {row: number, col: number}, to: {row: number, col: number}, tile: string, distance: number}>}
     */
    dropTiles() {
        const dropAnimations = [];

        try {
            // Process each column from bottom to top
            for (let col = 0; col < this.width; col++) {
                let writeIndex = this.height - 1; // Bottom of the column

                // Scan from bottom to top
                for (let readIndex = this.height - 1; readIndex >= 0; readIndex--) {
                    const tile = this.grid[readIndex][col];
                    
                    if (tile !== null) {
                        // If tile needs to drop
                        if (readIndex !== writeIndex) {
                            const dropDistance = writeIndex - readIndex;
                            
                            dropAnimations.push({
                                from: { row: readIndex, col },
                                to: { row: writeIndex, col },
                                tile: tile,
                                distance: dropDistance
                            });

                            // Move tile in grid
                            this.grid[writeIndex][col] = tile;
                            this.grid[readIndex][col] = null;
                        }
                        writeIndex--;
                    }
                }
            }

            this.emit('tiles-dropped', { 
                dropAnimations,
                grid: this.grid 
            });

            return dropAnimations;
        } catch (error) {
            errorHandler.handle(GameErrors.gridError('Failed to calculate drop animations'), { model: this });
            throw error;
        }
    }

    /**
     * Fill empty spaces with new tiles
     * @returns {Array<{position: {row: number, col: number}, tile: string, spawnHeight: number}>}
     */
    fillEmptySpaces() {
        const newTiles = [];

        try {
            for (let col = 0; col < this.width; col++) {
                let spawnRow = -1; // Start spawning above the grid
                
                for (let row = 0; row < this.height; row++) {
                    if (this.grid[row][col] === null) {
                        const newTile = this.generateRandomTile();
                        this.grid[row][col] = newTile;
                        
                        newTiles.push({
                            position: { row, col },
                            tile: newTile,
                            spawnHeight: spawnRow
                        });
                        
                        spawnRow--; // Next tile spawns higher
                    }
                }
            }

            this.emit('tiles-spawned', { 
                newTiles,
                grid: this.grid 
            });

            return newTiles;
        } catch (error) {
            errorHandler.handle(GameErrors.gridError('Failed to fill empty spaces'), { model: this });
            throw error;
        }
    }

    /**
     * Process matches and handle scoring with combo detection
     * @param {Array} matches - Array of match objects from MatchEngine
     * @returns {Object} - Processing results including score, combo, and removed tiles
     */
    processMatches(matches) {
        if (!Array.isArray(matches) || matches.length === 0) {
            this.resetCombo();
            return {
                totalScore: 0,
                combo: 0,
                removedTiles: [],
                hasMatches: false
            };
        }

        try {
            // Increment combo for consecutive matches
            this.incrementCombo();

            // Calculate combo multiplier
            const comboMultiplier = Math.min(
                1 + (this.combo - 1) * (GameConfig.COMBO_MULTIPLIER - 1),
                GameConfig.MAX_COMBO_MULTIPLIER
            );

            // Collect all positions to remove (avoid duplicates)
            const positionsToRemove = new Set();
            let totalScore = 0;

            for (const match of matches) {
                // Add positions to removal set
                for (const pos of match.positions) {
                    positionsToRemove.add(`${pos.row},${pos.col}`);
                }

                // Calculate score for this match
                const matchScore = this.calculateMatchScore(match.length, comboMultiplier);
                totalScore += matchScore;
            }

            // Convert set back to position objects
            const positions = Array.from(positionsToRemove).map(posStr => {
                const [row, col] = posStr.split(',').map(Number);
                return { row, col };
            });

            // Remove the tiles
            const removedTiles = this.removeTiles(positions);

            // Add score
            this.addScore(totalScore);

            this.emit('matches-processed', {
                matches,
                totalScore,
                combo: this.combo,
                comboMultiplier,
                removedTiles
            });

            return {
                totalScore,
                combo: this.combo,
                comboMultiplier,
                removedTiles,
                hasMatches: true
            };
        } catch (error) {
            errorHandler.handle(error, { matches, model: this });
            throw error;
        }
    }

    /**
     * Calculate score for a single match
     * @param {number} matchLength - Length of the match
     * @param {number} comboMultiplier - Current combo multiplier
     * @returns {number} - Score for this match
     */
    calculateMatchScore(matchLength, comboMultiplier = 1) {
        const baseScore = GameConfig.SCORE_MULTIPLIER[matchLength] || 
                         GameConfig.SCORE_MULTIPLIER[5]; // Use max score for 5+ matches
        
        return Math.floor(baseScore * comboMultiplier);
    }

    /**
     * Set game state
     */
    setState(newState) {
        const oldState = this.gameState;
        this.gameState = newState;
        this.emit('state-changed', { oldState, newState });
    }

    /**
     * Update score
     */
    addScore(points) {
        this.score += points;
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }
        
        this.emit('score-updated', { score: this.score, highScore: this.highScore });
    }

    /**
     * Reset combo counter
     */
    resetCombo() {
        this.combo = 0;
        this.emit('combo-reset');
    }

    /**
     * Increment combo counter
     */
    incrementCombo() {
        this.combo++;
        this.emit('combo-updated', { combo: this.combo });
    }

    /**
     * Load high score from local storage
     */
    loadHighScore() {
        try {
            const saved = localStorage.getItem('tennis-puzzle-high-score');
            const parsed = saved ? parseInt(saved, 10) : 0;
            return isNaN(parsed) ? 0 : parsed;
        } catch (error) {
            console.warn('Could not load high score:', error);
            return 0;
        }
    }

    /**
     * Save high score to local storage
     */
    saveHighScore() {
        try {
            localStorage.setItem('tennis-puzzle-high-score', this.highScore.toString());
        } catch (error) {
            console.warn('Could not save high score:', error);
        }
    }

    /**
     * Load game settings from local storage
     */
    loadSettings() {
        try {
            const saved = localStorage.getItem('tennis-puzzle-settings');
            const defaultSettings = {
                soundEnabled: true,
                musicEnabled: true,
                difficulty: 'normal',
                showHints: true,
                animationSpeed: 'normal'
            };
            
            if (saved) {
                return { ...defaultSettings, ...JSON.parse(saved) };
            }
            return defaultSettings;
        } catch (error) {
            console.warn('Could not load settings:', error);
            return {
                soundEnabled: true,
                musicEnabled: true,
                difficulty: 'normal',
                showHints: true,
                animationSpeed: 'normal'
            };
        }
    }

    /**
     * Save game settings to local storage
     */
    saveSettings() {
        try {
            localStorage.setItem('tennis-puzzle-settings', JSON.stringify(this.settings));
            this.emit('settings-saved', { settings: this.settings });
        } catch (error) {
            console.warn('Could not save settings:', error);
        }
    }

    /**
     * Update a specific setting
     */
    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        this.emit('setting-changed', { key, value, settings: this.settings });
    }

    /**
     * Start game timer for level-based gameplay
     */
    startTimer() {
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
        }

        this.gameStartTime = Date.now() - this.pausedTime;
        this.timeRemaining = GameConfig.LEVEL_TIME_LIMIT;
        
        this.gameTimer = setInterval(() => {
            if (!this.isPaused && this.gameState !== GameState.GAME_OVER) {
                this.timeRemaining--;
                this.emit('timer-updated', { timeRemaining: this.timeRemaining });
                
                if (this.timeRemaining <= 0) {
                    this.handleTimeUp();
                }
            }
        }, 1000);
    }

    /**
     * Pause the game timer
     */
    pauseTimer() {
        this.isPaused = true;
        if (this.gameStartTime) {
            this.pausedTime = Date.now() - this.gameStartTime;
        }
    }

    /**
     * Resume the game timer
     */
    resumeTimer() {
        this.isPaused = false;
        if (this.gameStartTime) {
            this.gameStartTime = Date.now() - this.pausedTime;
        }
    }

    /**
     * Stop the game timer
     */
    stopTimer() {
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
        this.isPaused = false;
        this.pausedTime = 0;
    }

    /**
     * Handle time up scenario
     */
    handleTimeUp() {
        this.stopTimer();
        this.setState(GameState.GAME_OVER);
        this.emit('time-up', { 
            finalScore: this.score, 
            level: this.level,
            targetReached: this.score >= this.targetScore
        });
    }

    /**
     * Check if level is completed
     */
    checkLevelCompletion() {
        if (this.score >= this.targetScore) {
            this.completeLevel();
            return true;
        }
        return false;
    }

    /**
     * Complete current level and advance to next
     */
    completeLevel() {
        this.level++;
        this.targetScore = GameConfig.LEVEL_TARGET_SCORES[this.level] || 
                          (this.targetScore + GameConfig.LEVEL_SCORE_INCREMENT);
        
        // Bonus points for time remaining
        const timeBonus = Math.floor(this.timeRemaining * GameConfig.TIME_BONUS_MULTIPLIER);
        this.addScore(timeBonus);
        
        // Reset timer for next level
        this.timeRemaining = GameConfig.LEVEL_TIME_LIMIT;
        
        this.emit('level-completed', {
            level: this.level,
            targetScore: this.targetScore,
            timeBonus,
            totalScore: this.score
        });
    }

    /**
     * Save game state for pause/resume functionality
     */
    saveGameState() {
        try {
            const gameState = {
                grid: this.grid,
                score: this.score,
                level: this.level,
                moves: this.moves,
                combo: this.combo,
                targetScore: this.targetScore,
                timeRemaining: this.timeRemaining,
                pausedTime: this.pausedTime,
                gameStartTime: this.gameStartTime,
                timestamp: Date.now()
            };
            
            localStorage.setItem('tennis-puzzle-saved-game', JSON.stringify(gameState));
            this.emit('game-saved', { gameState });
        } catch (error) {
            console.warn('Could not save game state:', error);
        }
    }

    /**
     * Load saved game state
     */
    loadGameState() {
        try {
            const saved = localStorage.getItem('tennis-puzzle-saved-game');
            if (!saved) return null;
            
            const gameState = JSON.parse(saved);
            
            // Check if save is not too old (24 hours)
            const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
            if (Date.now() - gameState.timestamp > maxAge) {
                this.clearSavedGame();
                return null;
            }
            
            return gameState;
        } catch (error) {
            console.warn('Could not load game state:', error);
            return null;
        }
    }

    /**
     * Restore game from saved state
     */
    restoreGameState(gameState) {
        try {
            this.grid = gameState.grid;
            this.score = gameState.score;
            this.level = gameState.level;
            this.moves = gameState.moves;
            this.combo = gameState.combo;
            this.targetScore = gameState.targetScore;
            this.timeRemaining = gameState.timeRemaining;
            this.pausedTime = gameState.pausedTime;
            this.gameStartTime = gameState.gameStartTime;
            
            this.emit('game-restored', { gameState });
            return true;
        } catch (error) {
            console.warn('Could not restore game state:', error);
            return false;
        }
    }

    /**
     * Clear saved game state
     */
    clearSavedGame() {
        try {
            localStorage.removeItem('tennis-puzzle-saved-game');
        } catch (error) {
            console.warn('Could not clear saved game:', error);
        }
    }

    /**
     * Reset game to initial state
     */
    reset() {
        this.stopTimer();
        this.score = 0;
        this.level = 1;
        this.moves = 0;
        this.combo = 0;
        this.selectedTile = null;
        this.targetScore = GameConfig.LEVEL_TARGET_SCORES[1] || 1000;
        this.timeRemaining = GameConfig.LEVEL_TIME_LIMIT;
        this.isPaused = false;
        this.pausedTime = 0;
        this.gameStartTime = null;
        this.setState(GameState.IDLE);
        this.initializeGrid();
        
        this.emit('game-reset');
    }

    /**
     * Event system for model changes
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    /**
     * Remove event listener
     */
    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    /**
     * Emit event to listeners
     */
    emit(event, data = null) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    errorHandler.handle(error, { event, data });
                }
            });
        }
    }

    /**
     * Get current game state as JSON
     */
    toJSON() {
        return {
            grid: this.grid,
            score: this.score,
            level: this.level,
            moves: this.moves,
            gameState: this.gameState,
            combo: this.combo,
            highScore: this.highScore
        };
    }
}