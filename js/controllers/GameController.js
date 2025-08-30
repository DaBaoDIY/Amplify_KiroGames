// Tennis Match Puzzle - Game Controller

import { GameState, GameConfig } from '../utils/constants.js';
import { errorHandler, GameErrors } from '../utils/errors.js';
import { MatchEngine } from '../models/MatchEngine.js';

/**
 * Game controller - coordinates between model and view
 */
export class GameController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.matchEngine = new MatchEngine();
        this.isProcessingMove = false;
        this.gameLoopRunning = false;
        
        this.setupEventListeners();
        this.setupModelListeners();
    }

    /**
     * Setup event listeners for user interactions
     */
    setupEventListeners() {
        // Game control buttons
        const startButton = document.getElementById('start-game');
        const restartButton = document.getElementById('restart-game');
        const pauseButton = document.getElementById('pause-game');
        const playAgainButton = document.getElementById('play-again');

        if (startButton) {
            startButton.addEventListener('click', () => this.startGame());
        }
        
        if (restartButton) {
            restartButton.addEventListener('click', () => this.restartGame());
        }
        
        if (pauseButton) {
            pauseButton.addEventListener('click', () => this.togglePause());
        }
        
        if (playAgainButton) {
            playAgainButton.addEventListener('click', () => this.playAgain());
        }

        // Tile click events from view
        this.view.on('tile-clicked', (event) => {
            this.handleTileClick(event.detail.position);
        });

        // Touch gesture events from view
        this.view.on('tile-swiped', (event) => {
            this.handleTileSwipe(event.detail.from, event.detail.to);
        });

        // Keyboard controls
        document.addEventListener('keydown', (event) => {
            this.handleKeyPress(event);
        });

        // Window resize handling with debouncing
        this.resizeTimeout = null;
        window.addEventListener('resize', () => {
            clearTimeout(this.resizeTimeout);
            this.resizeTimeout = setTimeout(() => {
                this.handleResize();
            }, 250);
        });

        // Orientation change handling
        window.addEventListener('orientationchange', () => {
            // Delay to allow orientation change to complete
            setTimeout(() => {
                this.handleResize();
            }, 500);
        });

        // Visibility change handling (for mobile app switching)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.model.gameState === GameState.IDLE) {
                // Auto-pause when app goes to background
                this.model.setState(GameState.PAUSED);
            }
        });
    }

    /**
     * Setup listeners for model changes
     */
    setupModelListeners() {
        this.model.on('grid-initialized', (data) => {
            this.view.renderGrid(data.grid);
        });

        this.model.on('score-updated', (data) => {
            this.view.renderScore(data.score, data.highScore);
        });

        this.model.on('state-changed', (data) => {
            this.handleStateChange(data.oldState, data.newState);
        });

        this.model.on('game-reset', () => {
            this.view.clearSelections();
            this.view.hideGameOverModal();
        });
    }

    /**
     * Start a new game
     */
    startGame() {
        try {
            // Reset the game model
            this.model.reset();
            
            // Ensure we have valid moves available
            this.ensureValidMoves();
            
            // Set initial game state
            this.model.setState(GameState.IDLE);
            
            // Update UI
            this.updateStartButton(true);
            
            // Start background music
            this.view.startBackgroundMusic();
            
            // Emit game started event
            this.model.emit('game-started', {
                score: this.model.score,
                level: this.model.level
            });
            
            console.log('Game started successfully');
            
        } catch (error) {
            errorHandler.handle(error, { controller: this });
        }
    }

    /**
     * Restart the current game
     */
    restartGame() {
        this.startGame();
    }

    /**
     * Toggle game pause
     */
    togglePause() {
        if (this.model.gameState === GameState.PAUSED) {
            this.model.setState(GameState.IDLE);
        } else if (this.model.gameState === GameState.IDLE) {
            this.model.setState(GameState.PAUSED);
        }
    }

    /**
     * Play again after game over
     */
    playAgain() {
        this.view.hideGameOverModal();
        this.startGame();
    }

    /**
     * Handle tile swipe gestures (for touch devices)
     */
    handleTileSwipe(from, to) {
        try {
            // Ignore swipes during animations or invalid states
            if (this.isProcessingMove || 
                this.gameLoopRunning ||
                this.model.gameState === GameState.PAUSED ||
                this.model.gameState === GameState.GAME_OVER ||
                [GameState.SWAPPING, GameState.MATCHING, GameState.DROPPING].includes(this.model.gameState)) {
                return;
            }

            // Validate positions
            if (!this.model.isValidPosition(from.row, from.col) || 
                !this.model.isValidPosition(to.row, to.col)) {
                return;
            }

            // Check if tiles are adjacent
            if (this.model.areAdjacent(from, to)) {
                // Clear any existing selection
                this.deselectTile();
                
                // Process the swipe as a move
                this.processMove(from, to);
            } else {
                // Show enhanced invalid move feedback for non-adjacent swipes
                this.view.showEnhancedInvalidMoveFeedback(to);
            }
        } catch (error) {
            errorHandler.handle(error, { controller: this, from, to });
        }
    }

    /**
     * Handle tile click events
     */
    handleTileClick(position) {
        try {
            // Ignore clicks during animations or invalid states
            if (this.isProcessingMove || 
                this.gameLoopRunning ||
                this.model.gameState === GameState.PAUSED ||
                this.model.gameState === GameState.GAME_OVER ||
                [GameState.SWAPPING, GameState.MATCHING, GameState.DROPPING].includes(this.model.gameState)) {
                return;
            }

            // Validate position
            if (!this.model.isValidPosition(position.row, position.col)) {
                return;
            }

            if (this.model.selectedTile === null) {
                // First tile selection
                this.selectTile(position);
            } else {
                // Second tile selection
                if (this.isSamePosition(this.model.selectedTile, position)) {
                    // Clicking same tile - deselect
                    this.deselectTile();
                } else if (this.model.areAdjacent(this.model.selectedTile, position)) {
                    // Valid adjacent tile - attempt move
                    this.processMove(this.model.selectedTile, position);
                } else {
                    // Non-adjacent tile - select new tile
                    this.deselectTile();
                    this.selectTile(position);
                }
            }
        } catch (error) {
            errorHandler.handle(error, { controller: this, position });
        }
    }

    /**
     * Select a tile
     */
    selectTile(position) {
        this.model.selectedTile = position;
        this.view.selectTile(position);
        this.model.setState(GameState.SELECTING);
        
        // Highlight possible moves for better user experience
        this.highlightPossibleMoves(position);
    }

    /**
     * Highlight possible moves for the selected tile
     */
    highlightPossibleMoves(position) {
        const possibleMoves = [];
        
        // Check all adjacent positions
        const adjacentPositions = [
            { row: position.row - 1, col: position.col }, // Up
            { row: position.row + 1, col: position.col }, // Down
            { row: position.row, col: position.col - 1 }, // Left
            { row: position.row, col: position.col + 1 }  // Right
        ];

        for (const adjPos of adjacentPositions) {
            if (this.model.isValidPosition(adjPos.row, adjPos.col)) {
                if (this.model.isValidMove(position, adjPos)) {
                    possibleMoves.push(adjPos);
                }
            }
        }

        // Highlight possible moves in the view
        this.view.highlightPossibleMoves(possibleMoves);
    }

    /**
     * Deselect current tile
     */
    deselectTile() {
        if (this.model.selectedTile) {
            this.view.deselectTile(this.model.selectedTile);
            this.view.clearHighlights(); // Clear possible move highlights
            this.model.selectedTile = null;
            this.model.setState(GameState.IDLE);
        }
    }

    /**
     * Process a move between two tiles
     */
    async processMove(from, to) {
        if (this.isProcessingMove) {
            return;
        }

        try {
            this.isProcessingMove = true;
            this.model.setState(GameState.SWAPPING);

            // Validate the move
            if (!this.model.isValidMove(from, to)) {
                this.view.showEnhancedInvalidMoveFeedback(to);
                this.deselectTile();
                return;
            }

            // Animate the swap with audio feedback
            await this.view.animateSwapWithFeedback(from, to);

            // Perform the swap in the model
            this.model.swapTiles(from, to);

            // Clear selection
            this.deselectTile();

            // Start the game loop to handle matches and cascades
            await this.runGameLoop();

        } catch (error) {
            errorHandler.handle(error, { controller: this, from, to });
            this.deselectTile();
        } finally {
            this.isProcessingMove = false;
            
            // Check for game over conditions
            if (this.checkGameOver()) {
                this.handleGameOver();
            } else {
                this.model.setState(GameState.IDLE);
            }
        }
    }

    /**
     * Run the main game loop to handle matches, drops, and cascades
     */
    async runGameLoop() {
        if (this.gameLoopRunning) {
            return;
        }

        this.gameLoopRunning = true;
        let totalCascades = 0;

        try {
            let hasMatches = true;

            while (hasMatches) {
                // Find matches in current grid
                const matches = this.matchEngine.findAllMatches(this.model.grid);
                
                if (matches.length === 0) {
                    hasMatches = false;
                    break;
                }

                totalCascades++;
                console.log(`Processing cascade ${totalCascades} with ${matches.length} matches`);

                // Set state to matching
                this.model.setState(GameState.MATCHING);

                // Show enhanced match feedback with audio and effects
                const allMatchedPositions = matches.flatMap(match => match.positions);
                const maxMatchLength = Math.max(...matches.map(m => m.length));
                this.view.showEnhancedMatchFeedback(allMatchedPositions, maxMatchLength, totalCascades);

                // Animate match elimination
                await this.view.animateMatch(allMatchedPositions);

                // Process matches in model (remove tiles, update score)
                const matchResult = this.model.processMatches(matches);
                console.log(`Cascade ${totalCascades} score: ${matchResult.totalScore}, combo: ${matchResult.combo}`);

                // Set state to dropping
                this.model.setState(GameState.DROPPING);

                // Calculate and animate tile drops with audio
                const dropAnimations = this.model.dropTiles();
                if (dropAnimations.length > 0) {
                    await this.view.animateDropWithAudio(dropAnimations);
                }

                // Fill empty spaces with new tiles
                const newTiles = this.model.fillEmptySpaces();
                if (newTiles.length > 0) {
                    // Animate new tiles spawning
                    await this.animateNewTiles(newTiles);
                }

                // Update the view with the new grid state
                this.view.renderGrid(this.model.grid);

                // Small delay between cascades for better visual flow
                if (hasMatches) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
            }

            // Reset combo when no more matches
            if (totalCascades > 0) {
                this.model.resetCombo();
                console.log(`Game loop completed with ${totalCascades} cascades`);
            }

        } catch (error) {
            errorHandler.handle(error, { controller: this });
        } finally {
            this.gameLoopRunning = false;
        }
    }

    /**
     * Animate new tiles spawning
     */
    async animateNewTiles(newTiles) {
        const spawnAnimations = newTiles.map(tileData => ({
            from: { row: tileData.spawnHeight, col: tileData.position.col },
            to: tileData.position,
            tile: tileData.tile,
            duration: 300
        }));

        if (spawnAnimations.length > 0) {
            await this.view.animateDrop(spawnAnimations);
        }
    }

    /**
     * Handle keyboard input
     */
    handleKeyPress(event) {
        // Ignore keyboard input during animations
        if (this.isProcessingMove || this.gameLoopRunning) {
            return;
        }

        switch (event.key) {
            case 'Escape':
                this.deselectTile();
                break;
            case ' ':
                event.preventDefault();
                this.togglePause();
                break;
            case 'r':
            case 'R':
                if (event.ctrlKey || event.metaKey) {
                    event.preventDefault();
                    this.restartGame();
                }
                break;
            case 'n':
            case 'N':
                if (this.model.gameState === GameState.GAME_OVER) {
                    this.playAgain();
                }
                break;
            case 'h':
            case 'H':
                // Show hint - highlight a possible move
                this.showHint();
                break;
        }
    }

    /**
     * Show a hint by highlighting a possible move
     */
    showHint() {
        if (this.model.gameState !== GameState.IDLE) {
            return;
        }

        // Find the first valid move
        for (let row = 0; row < this.model.height; row++) {
            for (let col = 0; col < this.model.width; col++) {
                const currentPos = { row, col };
                
                const adjacentPositions = [
                    { row: row - 1, col },
                    { row: row + 1, col },
                    { row, col: col - 1 },
                    { row, col: col + 1 }
                ];

                for (const adjPos of adjacentPositions) {
                    if (this.model.isValidPosition(adjPos.row, adjPos.col)) {
                        if (this.model.isValidMove(currentPos, adjPos)) {
                            // Highlight this move temporarily
                            this.view.highlightPossibleMoves([currentPos, adjPos]);
                            
                            // Clear highlight after 2 seconds
                            setTimeout(() => {
                                this.view.clearHighlights();
                            }, 2000);
                            
                            return;
                        }
                    }
                }
            }
        }
    }

    /**
     * Handle game state changes
     */
    handleStateChange(oldState, newState) {
        // Update UI based on state changes
        const gameGrid = document.querySelector('.game-grid');
        
        if (gameGrid) {
            // Remove all state classes
            gameGrid.classList.remove('paused', 'game-over', 'selecting', 'swapping', 'matching', 'dropping');
            
            // Add current state class
            switch (newState) {
                case GameState.PAUSED:
                    gameGrid.classList.add('paused');
                    break;
                case GameState.GAME_OVER:
                    gameGrid.classList.add('game-over');
                    this.view.showGameOverModal(this.model.score);
                    break;
                case GameState.SELECTING:
                    gameGrid.classList.add('selecting');
                    break;
                case GameState.SWAPPING:
                    gameGrid.classList.add('swapping');
                    break;
                case GameState.MATCHING:
                    gameGrid.classList.add('matching');
                    break;
                case GameState.DROPPING:
                    gameGrid.classList.add('dropping');
                    break;
            }
        }

        // Update button states based on game state
        this.updateButtonStates(newState);
    }

    /**
     * Update button states based on game state
     */
    updateButtonStates(gameState) {
        const startButton = document.getElementById('start-game');
        const restartButton = document.getElementById('restart-game');
        const pauseButton = document.getElementById('pause-game');

        // Disable buttons during animations
        const isAnimating = [GameState.SWAPPING, GameState.MATCHING, GameState.DROPPING].includes(gameState);
        
        if (restartButton) {
            restartButton.disabled = isAnimating;
        }
        
        if (pauseButton) {
            pauseButton.disabled = isAnimating || gameState === GameState.GAME_OVER;
            pauseButton.textContent = gameState === GameState.PAUSED ? '继续' : '暂停';
        }

        if (startButton) {
            startButton.disabled = isAnimating;
        }
    }

    /**
     * Update start button state
     */
    updateStartButton(isGameStarted) {
        const startButton = document.getElementById('start-game');
        if (startButton) {
            startButton.textContent = isGameStarted ? '重新开始' : '开始游戏';
        }
    }

    /**
     * Check if two positions are the same
     */
    isSamePosition(pos1, pos2) {
        return pos1.row === pos2.row && pos1.col === pos2.col;
    }

    /**
     * Check if game is over
     */
    checkGameOver() {
        // Check if there are any valid moves available
        const hasValidMoves = this.matchEngine.hasValidMoves(this.model.grid);
        
        if (!hasValidMoves) {
            console.log('No valid moves available - attempting shuffle');
            
            // Try to shuffle the board to create new moves
            if (this.shuffleBoard()) {
                console.log('Board shuffled successfully');
                return false; // Game continues after shuffle
            } else {
                console.log('Shuffle failed - game over');
                return true; // No moves possible even after shuffle
            }
        }
        
        return false; // Game continues
    }

    /**
     * Ensure the board has valid moves available
     */
    ensureValidMoves() {
        let attempts = 0;
        const maxAttempts = GameConfig.MAX_SHUFFLE_ATTEMPTS;
        
        while (!this.matchEngine.hasValidMoves(this.model.grid) && attempts < maxAttempts) {
            console.log(`No valid moves found, reshuffling board (attempt ${attempts + 1})`);
            this.shuffleBoard();
            attempts++;
        }
        
        if (attempts >= maxAttempts) {
            console.warn('Could not create valid moves after maximum shuffle attempts');
            // Reinitialize grid as last resort
            this.model.initializeGrid();
        }
    }

    /**
     * Shuffle the board to create new possible moves
     */
    shuffleBoard() {
        try {
            // Collect all tiles from the grid
            const tiles = [];
            for (let row = 0; row < this.model.height; row++) {
                for (let col = 0; col < this.model.width; col++) {
                    if (this.model.grid[row][col] !== null) {
                        tiles.push(this.model.grid[row][col]);
                    }
                }
            }
            
            // Shuffle the tiles array
            for (let i = tiles.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
            }
            
            // Place shuffled tiles back on the grid
            let tileIndex = 0;
            for (let row = 0; row < this.model.height; row++) {
                for (let col = 0; col < this.model.width; col++) {
                    if (tileIndex < tiles.length) {
                        this.model.grid[row][col] = tiles[tileIndex];
                        tileIndex++;
                    }
                }
            }
            
            // Remove any accidental matches created by shuffling
            this.model.removeInitialMatches();
            
            // Update the view
            this.view.renderGrid(this.model.grid);
            
            // Show shuffle feedback to user
            this.view.showShuffleFeedback();
            
            return this.matchEngine.hasValidMoves(this.model.grid);
            
        } catch (error) {
            errorHandler.handle(error, { controller: this });
            return false;
        }
    }

    /**
     * Handle game over state
     */
    handleGameOver() {
        this.model.setState(GameState.GAME_OVER);
        
        // Show enhanced game over modal with audio and effects
        this.view.showGameOverWithFeedback(this.model.score);
        
        // Update high score if needed
        if (this.model.score > this.model.highScore) {
            this.model.highScore = this.model.score;
            this.model.saveHighScore();
        }
        
        // Emit game over event
        this.model.emit('game-over', {
            finalScore: this.model.score,
            highScore: this.model.highScore,
            moves: this.model.moves,
            level: this.model.level
        });
        
        console.log('Game Over - Final Score:', this.model.score);
    }

    /**
     * Handle resize events with enhanced responsive behavior
     */
    handleResize() {
        try {
            // Get current viewport dimensions
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const isLandscape = viewportWidth > viewportHeight;
            const isMobile = viewportWidth <= 768;
            
            // Update view with resize information
            if (this.view && this.view.handleResize) {
                this.view.handleResize({
                    width: viewportWidth,
                    height: viewportHeight,
                    isLandscape,
                    isMobile
                });
            }
            
            // Adjust game layout for different orientations and screen sizes
            this.adjustGameLayout(viewportWidth, viewportHeight, isLandscape, isMobile);
            
            // Emit resize event for other components
            this.model.emit('viewport-resized', {
                width: viewportWidth,
                height: viewportHeight,
                isLandscape,
                isMobile
            });
            
        } catch (error) {
            errorHandler.handle(error, { controller: this });
        }
    }

    /**
     * Adjust game layout based on screen size and orientation
     */
    adjustGameLayout(width, height, isLandscape, isMobile) {
        const gameContainer = document.getElementById('game-container');
        const gameGrid = document.querySelector('.game-grid');
        
        if (!gameContainer || !gameGrid) return;
        
        // Remove existing responsive classes
        gameContainer.classList.remove('mobile-layout', 'landscape-layout', 'desktop-layout');
        
        if (isMobile) {
            gameContainer.classList.add('mobile-layout');
            
            if (isLandscape && height < 500) {
                gameContainer.classList.add('landscape-layout');
                
                // Adjust grid size for landscape mobile
                const maxGridSize = Math.min(height * 0.7, 250);
                gameGrid.style.maxWidth = `${maxGridSize}px`;
            } else {
                // Portrait mobile or larger landscape
                const maxGridSize = Math.min(width * 0.9, 350);
                gameGrid.style.maxWidth = `${maxGridSize}px`;
            }
        } else {
            gameContainer.classList.add('desktop-layout');
            
            // Reset grid size for desktop
            gameGrid.style.maxWidth = '';
        }
        
        // Ensure tiles maintain proper aspect ratio
        const tiles = gameGrid.querySelectorAll('.tile');
        tiles.forEach(tile => {
            tile.style.aspectRatio = '1';
        });
    }
}