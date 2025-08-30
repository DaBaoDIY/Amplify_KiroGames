// Tennis Match Puzzle - Game View

import { GameConfig, GameState, TileType, GameEvents } from '../utils/constants.js';
import { errorHandler, GameErrors } from '../utils/errors.js';
import { AudioManager } from '../utils/AudioManager.js';
import { FeedbackManager } from '../utils/FeedbackManager.js';

/**
 * Game rendering and visual management
 */
export class GameView {
    constructor(container) {
        this.container = container;
        this.gameGrid = null;
        this.scoreElement = null;
        this.levelElement = null;
        this.gameOverModal = null;
        this.tiles = [];
        this.animationQueue = [];
        this.isAnimating = false;
        this.selectedTile = null;
        this.highlightedTiles = new Set();
        
        // Initialize audio and feedback systems
        this.audioManager = new AudioManager();
        this.feedbackManager = new FeedbackManager(container);
        
        this.initializeElements();
        this.setupEventListeners();
        this.createGridStructure();
        this.setupAudioControls();
    }

    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.gameGrid = document.getElementById('game-grid');
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.gameOverModal = document.getElementById('game-over-modal');
        
        if (!this.gameGrid) {
            throw GameErrors.gridError('Game grid element not found');
        }
        
        // Ensure grid has proper CSS classes
        this.gameGrid.classList.add('game-grid');
        
        // Initialize score and level displays
        if (this.scoreElement) {
            this.scoreElement.textContent = '0';
        }
        if (this.levelElement) {
            this.levelElement.textContent = '1';
        }
    }

    /**
     * Create the grid structure with proper sizing
     */
    createGridStructure() {
        // Check if gameGrid exists (important for tests and cleanup scenarios)
        if (!this.gameGrid) {
            return;
        }
        
        // Set up CSS custom properties for dynamic sizing
        const gridSize = Math.min(
            this.container.clientWidth - 40, // Account for padding
            this.container.clientHeight - 200 // Account for header and controls
        );
        
        this.gameGrid.style.setProperty('--grid-size', `${gridSize}px`);
        this.gameGrid.style.setProperty('--tile-size', `${gridSize / GameConfig.GRID_WIDTH - GameConfig.GRID_GAP}px`);
    }

    /**
     * Setup event listeners for view interactions
     */
    setupEventListeners() {
        // Handle window resize for responsive design
        window.addEventListener('resize', () => this.handleResize());
        
        // Handle modal close events
        if (this.gameOverModal) {
            this.gameOverModal.addEventListener('click', (e) => {
                if (e.target === this.gameOverModal) {
                    this.hideGameOverModal();
                }
            });
        }

        // Setup touch gesture handling
        this.setupTouchGestures();
        
        // Initialize audio on first user interaction
        this.initializeAudioOnInteraction();
    }

    /**
     * Setup touch gesture recognition for mobile devices
     */
    setupTouchGestures() {
        if (!this.gameGrid) return;

        let touchStartPos = null;
        let touchStartTile = null;
        let touchStartTime = 0;
        const minSwipeDistance = 30; // Minimum distance for swipe recognition
        const maxSwipeTime = 500; // Maximum time for swipe gesture

        // Touch start
        this.gameGrid.addEventListener('touchstart', (e) => {
            e.preventDefault(); // Prevent scrolling
            
            const touch = e.touches[0];
            const tile = this.getTileFromPoint(touch.clientX, touch.clientY);
            
            if (tile) {
                touchStartPos = { x: touch.clientX, y: touch.clientY };
                touchStartTile = this.getTilePosition(tile);
                touchStartTime = Date.now();
                
                // Add visual feedback for touch start
                tile.classList.add('touching');
            }
        }, { passive: false });

        // Touch move (for visual feedback)
        this.gameGrid.addEventListener('touchmove', (e) => {
            e.preventDefault();
            
            if (!touchStartPos || !touchStartTile) return;
            
            const touch = e.touches[0];
            const deltaX = touch.clientX - touchStartPos.x;
            const deltaY = touch.clientY - touchStartPos.y;
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            
            // If moved enough, show swipe direction
            if (distance > minSwipeDistance) {
                const direction = this.getSwipeDirection(deltaX, deltaY);
                this.showSwipePreview(touchStartTile, direction);
            }
        }, { passive: false });

        // Touch end
        this.gameGrid.addEventListener('touchend', (e) => {
            e.preventDefault();
            
            if (!touchStartPos || !touchStartTile) {
                this.clearTouchFeedback();
                return;
            }
            
            const touch = e.changedTouches[0];
            const deltaX = touch.clientX - touchStartPos.x;
            const deltaY = touch.clientY - touchStartPos.y;
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            const duration = Date.now() - touchStartTime;
            
            // Clear visual feedback
            this.clearTouchFeedback();
            
            if (distance < minSwipeDistance || duration > maxSwipeTime) {
                // Treat as tap if movement is small or too slow
                this.emit('tile-clicked', { 
                    detail: { position: touchStartTile } 
                });
            } else {
                // Process as swipe gesture
                const direction = this.getSwipeDirection(deltaX, deltaY);
                const targetTile = this.getAdjacentTile(touchStartTile, direction);
                
                if (targetTile) {
                    this.emit('tile-swiped', {
                        detail: { 
                            from: touchStartTile, 
                            to: targetTile 
                        }
                    });
                }
            }
            
            // Reset touch state
            touchStartPos = null;
            touchStartTile = null;
            touchStartTime = 0;
        }, { passive: false });

        // Touch cancel
        this.gameGrid.addEventListener('touchcancel', () => {
            this.clearTouchFeedback();
            touchStartPos = null;
            touchStartTile = null;
            touchStartTime = 0;
        });
    }

    /**
     * Get tile element from screen coordinates
     */
    getTileFromPoint(x, y) {
        const element = document.elementFromPoint(x, y);
        return element?.closest('.tile');
    }

    /**
     * Get tile position from tile element
     */
    getTilePosition(tileElement) {
        const row = parseInt(tileElement.dataset.row);
        const col = parseInt(tileElement.dataset.col);
        return { row, col };
    }

    /**
     * Determine swipe direction from delta values
     */
    getSwipeDirection(deltaX, deltaY) {
        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);
        
        if (absDeltaX > absDeltaY) {
            return deltaX > 0 ? 'right' : 'left';
        } else {
            return deltaY > 0 ? 'down' : 'up';
        }
    }

    /**
     * Get adjacent tile position based on direction
     */
    getAdjacentTile(position, direction) {
        const { row, col } = position;
        
        switch (direction) {
            case 'up':
                return { row: row - 1, col };
            case 'down':
                return { row: row + 1, col };
            case 'left':
                return { row, col: col - 1 };
            case 'right':
                return { row, col: col + 1 };
            default:
                return null;
        }
    }

    /**
     * Show swipe direction preview
     */
    showSwipePreview(fromTile, direction) {
        const targetTile = this.getAdjacentTile(fromTile, direction);
        if (!targetTile) return;
        
        const fromElement = this.getTileElement(fromTile);
        const toElement = this.getTileElement(targetTile);
        
        if (fromElement && toElement) {
            fromElement.classList.add('swipe-from');
            toElement.classList.add('swipe-to');
        }
    }

    /**
     * Clear touch-related visual feedback
     */
    clearTouchFeedback() {
        const tiles = this.gameGrid.querySelectorAll('.tile');
        tiles.forEach(tile => {
            tile.classList.remove('touching', 'swipe-from', 'swipe-to');
        });
    }

    /**
     * Render the complete game grid
     */
    renderGrid(grid) {
        try {
            this.clearGrid();
            this.tiles = [];
            
            const fragment = document.createDocumentFragment();
            
            for (let row = 0; row < grid.length; row++) {
                this.tiles[row] = [];
                for (let col = 0; col < grid[row].length; col++) {
                    const tile = this.createTileElement(grid[row][col], row, col);
                    this.tiles[row][col] = tile;
                    fragment.appendChild(tile);
                }
            }
            
            this.gameGrid.appendChild(fragment);
            this.gameGrid.classList.remove('loading');
            
            // Add staggered entrance animation
            this.animateGridEntrance();
            
        } catch (error) {
            errorHandler.handle(GameErrors.gridError('Failed to render grid'), { view: this });
            throw error;
        }
    }

    /**
     * Animate grid entrance with staggered tile appearance
     */
    animateGridEntrance() {
        const allTiles = this.gameGrid.querySelectorAll('.tile');
        allTiles.forEach((tile, index) => {
            tile.style.opacity = '0';
            tile.style.transform = 'scale(0.5)';
            
            setTimeout(() => {
                tile.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                tile.style.opacity = '1';
                tile.style.transform = 'scale(1)';
            }, index * 20); // Stagger by 20ms per tile
        });
    }

    /**
     * Create a single tile element with enhanced visual features
     */
    createTileElement(tileType, row, col) {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.dataset.type = tileType;
        tile.dataset.row = row;
        tile.dataset.col = col;
        
        // Create inner content container for better styling
        const tileContent = document.createElement('div');
        tileContent.className = 'tile-content';
        
        // Add tennis-themed icon based on tile type
        const icon = this.createTileIcon(tileType);
        tileContent.appendChild(icon);
        
        // Add visual effects container
        const effectsContainer = document.createElement('div');
        effectsContainer.className = 'tile-effects';
        tileContent.appendChild(effectsContainer);
        
        tile.appendChild(tileContent);
        
        // Add interaction event listeners
        this.addTileInteractionListeners(tile, { row, col });
        
        return tile;
    }

    /**
     * Create enhanced tennis-themed icon for tile
     */
    createTileIcon(tileType) {
        const icon = document.createElement('div');
        icon.className = 'tile-icon';
        
        // Create CSS-based tennis icons for better visual consistency
        switch (tileType) {
            case TileType.TENNIS_BALL:
                icon.innerHTML = '<span style="font-size: 1.8em; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">🎾</span>';
                break;
            case TileType.RACKET:
                icon.innerHTML = '<span style="font-size: 1.6em; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">🏸</span>';
                break;
            case TileType.TROPHY:
                icon.innerHTML = '<span style="font-size: 1.7em; text-shadow: 0 2px 4px rgba(255,215,0,0.5);">🏆</span>';
                break;
            case TileType.COURT:
                icon.innerHTML = '<span style="font-size: 1.5em; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">🏟️</span>';
                break;
            case TileType.SHOES:
                icon.innerHTML = '<span style="font-size: 1.6em; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">👟</span>';
                break;
            case TileType.NET:
                icon.innerHTML = '<span style="font-size: 1.5em; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">🥅</span>';
                break;
            default:
                icon.innerHTML = '<span style="font-size: 1.8em; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">🎾</span>';
        }
        
        icon.setAttribute('aria-label', tileType);
        
        // Add subtle hover animation to icons
        icon.style.transition = 'transform 0.2s ease';
        
        return icon;
    }

    /**
     * Add interaction listeners to tile
     */
    addTileInteractionListeners(tile, position) {
        // Click/tap handler
        tile.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleTileClick(e, position);
        });
        
        // Touch handlers for mobile
        tile.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.addTileHoverEffect(tile);
        });
        
        tile.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.removeTileHoverEffect(tile);
            this.handleTileClick(e, position);
        });
        
        // Mouse hover effects for desktop
        tile.addEventListener('mouseenter', () => {
            this.addTileHoverEffect(tile);
        });
        
        tile.addEventListener('mouseleave', () => {
            this.removeTileHoverEffect(tile);
        });
    }

    /**
     * Add hover effect to tile
     */
    addTileHoverEffect(tile) {
        if (!tile.classList.contains('selected') && !this.isAnimating) {
            tile.classList.add('hover');
        }
    }

    /**
     * Remove hover effect from tile
     */
    removeTileHoverEffect(tile) {
        tile.classList.remove('hover');
    }  
    /**
     * Handle tile click events with visual feedback
     */
    handleTileClick(event, position) {
        // Prevent clicks during animations
        if (this.isAnimating) {
            return;
        }
        
        // Get the tile element - either from position or from event target
        let tile = event.target;
        if (position) {
            tile = this.getTileElement(position) || event.target;
        }
        
        if (!tile) {
            return;
        }
        
        // Add click feedback animation
        this.addClickFeedback(tile);
        
        // Emit event for controller to handle - maintain backward compatibility
        this.emit('tile-clicked', { 
            position, 
            element: tile
        });
    }

    /**
     * Add visual click feedback
     */
    addClickFeedback(tile) {
        if (!tile || !tile.classList) {
            return;
        }
        
        tile.classList.add('clicked');
        
        // Create ripple effect only if tile has the proper structure
        const effectsContainer = tile.querySelector('.tile-effects');
        if (effectsContainer) {
            const ripple = document.createElement('div');
            ripple.className = 'ripple-effect';
            effectsContainer.appendChild(ripple);
            
            // Remove ripple after animation
            setTimeout(() => {
                if (ripple.parentNode) {
                    ripple.parentNode.removeChild(ripple);
                }
            }, 600);
        }
        
        // Remove clicked class after animation
        setTimeout(() => {
            if (tile && tile.classList) {
                tile.classList.remove('clicked');
            }
        }, 150);
    }

    /**
     * Update score display with animation
     */
    renderScore(score, highScore = null) {
        if (this.scoreElement) {
            // For immediate updates (like tests), set the score directly
            this.scoreElement.textContent = score;
            
            // Add animation class for visual feedback
            this.scoreElement.classList.add('score-update');
            
            // Animate score change for enhanced experience
            const currentScore = parseInt(this.scoreElement.textContent) || 0;
            const scoreDiff = score - currentScore;
            
            if (scoreDiff > 0 && currentScore > 0) {
                this.showScorePopup(scoreDiff);
            }
            
            // Remove animation class after timeout
            setTimeout(() => {
                if (this.scoreElement) {
                    this.scoreElement.classList.remove('score-update');
                }
            }, 500);
        }
    }

    /**
     * Animate score increase
     */
    animateScoreIncrease(fromScore, toScore) {
        const duration = 500;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentScore = Math.floor(fromScore + (toScore - fromScore) * progress);
            this.scoreElement.textContent = currentScore;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.scoreElement.classList.add('score-update');
                setTimeout(() => {
                    this.scoreElement.classList.remove('score-update');
                }, 300);
            }
        };
        
        requestAnimationFrame(animate);
    }

    /**
     * Show score popup animation
     */
    showScorePopup(points) {
        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.textContent = `+${points}`;
        
        this.scoreElement.parentNode.appendChild(popup);
        
        // Animate popup
        setTimeout(() => {
            popup.style.opacity = '0';
            popup.style.transform = 'translateY(-30px)';
        }, 100);
        
        // Remove popup after animation
        setTimeout(() => {
            if (popup.parentNode) {
                popup.parentNode.removeChild(popup);
            }
        }, 1000);
    }

    /**
     * Update level display
     */
    renderLevel(level) {
        if (this.levelElement) {
            const currentLevel = parseInt(this.levelElement.textContent) || 1;
            this.levelElement.textContent = level;
            
            // Add level up animation if level increased
            if (level > currentLevel) {
                this.showLevelUpAnimation();
            }
        }
    }

    /**
     * Show level up animation
     */
    showLevelUpAnimation() {
        const levelUpText = document.createElement('div');
        levelUpText.className = 'level-up-animation';
        levelUpText.textContent = 'LEVEL UP!';
        
        this.container.appendChild(levelUpText);
        
        setTimeout(() => {
            levelUpText.style.opacity = '0';
            levelUpText.style.transform = 'scale(1.5) translateY(-50px)';
        }, 100);
        
        setTimeout(() => {
            if (levelUpText.parentNode) {
                levelUpText.parentNode.removeChild(levelUpText);
            }
        }, 2000);
    }

    /**
     * Render game information (moves, time, etc.)
     */
    renderGameInfo(gameInfo) {
        // Update moves counter if available
        if (gameInfo.moves !== undefined) {
            const movesElement = document.getElementById('moves');
            if (movesElement) {
                movesElement.textContent = gameInfo.moves;
            }
        }
        
        // Update time if available
        if (gameInfo.time !== undefined) {
            const timeElement = document.getElementById('time');
            if (timeElement) {
                const minutes = Math.floor(gameInfo.time / 60);
                const seconds = gameInfo.time % 60;
                timeElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        }
    }

    /**
     * Show game over modal
     */
    showGameOverModal(finalScore) {
        if (this.gameOverModal) {
            const finalScoreElement = document.getElementById('final-score');
            if (finalScoreElement) {
                finalScoreElement.textContent = finalScore;
            }
            
            this.gameOverModal.classList.remove('hidden');
        }
    }

    /**
     * Hide game over modal
     */
    hideGameOverModal() {
        if (this.gameOverModal) {
            this.gameOverModal.classList.add('hidden');
        }
    }

    /**
     * Highlight a tile as selected
     */
    selectTile(position) {
        const tile = this.getTileElement(position);
        if (tile) {
            tile.classList.add('selected');
            tile.classList.add('selecting');
        }
    }

    /**
     * Remove selection from a tile
     */
    deselectTile(position) {
        const tile = this.getTileElement(position);
        if (tile) {
            tile.classList.remove('selected');
            tile.classList.remove('selecting');
        }
    }

    /**
     * Clear all tile selections
     */
    clearSelections() {
        const selectedTiles = this.gameGrid.querySelectorAll('.tile.selected');
        selectedTiles.forEach(tile => {
            tile.classList.remove('selected', 'selecting');
        });
        this.selectedTile = null;
        this.highlightedTiles.clear();
    }

    /**
     * Highlight possible moves for selected tile
     */
    highlightPossibleMoves(positions) {
        // Clear previous highlights
        this.clearHighlights();
        
        positions.forEach(position => {
            const tile = this.getTileElement(position);
            if (tile) {
                tile.classList.add('highlighted');
                this.highlightedTiles.add(`${position.row}-${position.col}`);
            }
        });
    }

    /**
     * Clear all highlights
     */
    clearHighlights() {
        const highlightedTiles = this.gameGrid.querySelectorAll('.tile.highlighted');
        highlightedTiles.forEach(tile => {
            tile.classList.remove('highlighted');
        });
        this.highlightedTiles.clear();
    }

    /**
     * Show invalid move feedback
     */
    showInvalidMoveFeedback(position) {
        const tile = this.getTileElement(position);
        if (tile) {
            tile.classList.add('invalid-move');
            
            // Create shake animation
            tile.style.animation = 'shake 0.5s ease-in-out';
            
            setTimeout(() => {
                tile.classList.remove('invalid-move');
                tile.style.animation = '';
            }, 500);
        }
    }

    /**
     * Show enhanced match feedback for matched tiles
     */
    showMatchFeedback(matchedPositions, comboCount = 1) {
        matchedPositions.forEach((position, index) => {
            const tile = this.getTileElement(position);
            if (tile) {
                tile.classList.add('matched');
                
                // Add type-specific match animation
                const tileType = tile.dataset.type;
                if (tileType) {
                    tile.classList.add(`matched-${tileType}`);
                }
                
                // Add sparkle effect with delay for visual appeal
                setTimeout(() => {
                    this.addSparkleEffect(tile);
                }, index * 50);
                
                // Add combo effect for multiple matches
                if (comboCount > 1) {
                    setTimeout(() => {
                        this.addComboEffect(tile, comboCount);
                    }, index * 50 + 200);
                }
            }
        });
    }

    /**
     * Add combo effect for multiple consecutive matches
     */
    addComboEffect(tile, comboCount) {
        const effectsContainer = tile.querySelector('.tile-effects');
        if (!effectsContainer) return;
        
        // Create combo text
        const comboText = document.createElement('div');
        comboText.className = 'combo-effect';
        comboText.textContent = `COMBO x${comboCount}`;
        comboText.style.cssText = `
            position: absolute;
            top: -20px;
            left: 50%;
            transform: translateX(-50%);
            color: #FFD700;
            font-weight: bold;
            font-size: 10px;
            text-shadow: 0 0 8px rgba(255, 215, 0, 0.8);
            animation: comboFloat 1.5s ease-out;
            pointer-events: none;
            z-index: 20;
        `;
        
        effectsContainer.appendChild(comboText);
        
        // Add combo animation keyframes if not already added
        if (!document.querySelector('#combo-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'combo-animation-styles';
            style.textContent = `
                @keyframes comboFloat {
                    0% {
                        opacity: 0;
                        transform: translateX(-50%) translateY(0) scale(0.5);
                    }
                    30% {
                        opacity: 1;
                        transform: translateX(-50%) translateY(-10px) scale(1.2);
                    }
                    70% {
                        opacity: 1;
                        transform: translateX(-50%) translateY(-15px) scale(1);
                    }
                    100% {
                        opacity: 0;
                        transform: translateX(-50%) translateY(-25px) scale(0.8);
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Clean up combo effect
        setTimeout(() => {
            if (comboText.parentNode) {
                comboText.parentNode.removeChild(comboText);
            }
        }, 1500);
    }

    /**
     * Add enhanced tennis-themed sparkle effect to tile
     */
    addSparkleEffect(tile) {
        const effectsContainer = tile.querySelector('.tile-effects');
        if (!effectsContainer) return;
        
        // Add sparkle background
        const sparkleBackground = document.createElement('div');
        sparkleBackground.className = 'sparkle-background';
        effectsContainer.appendChild(sparkleBackground);
        
        // Add main sparkle effect
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle-effect';
        effectsContainer.appendChild(sparkle);
        
        // Add tennis particle burst for special tiles
        const tileType = tile.dataset.type;
        if (tileType === 'trophy' || tileType === 'tennis-ball') {
            const particleBurst = document.createElement('div');
            particleBurst.className = 'tennis-particle-burst';
            effectsContainer.appendChild(particleBurst);
            
            setTimeout(() => {
                if (particleBurst.parentNode) {
                    particleBurst.parentNode.removeChild(particleBurst);
                }
            }, 1000);
        }
        
        // Clean up effects after animation
        setTimeout(() => {
            if (sparkleBackground.parentNode) {
                sparkleBackground.parentNode.removeChild(sparkleBackground);
            }
            if (sparkle.parentNode) {
                sparkle.parentNode.removeChild(sparkle);
            }
        }, 1200);
    }

    /**
     * Show enhanced shuffle feedback with tennis theme
     */
    showShuffleFeedback() {
        // Add shuffle class to grid for visual feedback
        if (this.gameGrid) {
            this.gameGrid.classList.add('shuffling');
            
            // Create tennis-themed shuffle notification
            const notification = document.createElement('div');
            notification.className = 'shuffle-notification';
            notification.innerHTML = '🎾 重新洗牌 🎾';
            notification.style.cssText += `
                background: linear-gradient(135deg, #FFD700, #FFA500);
                border: 2px solid #FF8C00;
                color: #333;
                text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
            `;
            
            this.container.appendChild(notification);
            
            // Add tennis ball animation around the notification
            this.addShuffleAnimation();
            
            // Remove effects after animation
            setTimeout(() => {
                this.gameGrid.classList.remove('shuffling');
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 1500);
        }
    }

    /**
     * Add tennis ball animation during shuffle
     */
    addShuffleAnimation() {
        const balls = [];
        for (let i = 0; i < 3; i++) {
            const ball = document.createElement('div');
            ball.innerHTML = '🎾';
            ball.style.cssText = `
                position: fixed;
                font-size: 20px;
                pointer-events: none;
                z-index: 1001;
                animation: tennisBallFloat 1.5s ease-in-out;
                animation-delay: ${i * 0.2}s;
            `;
            
            // Position balls around the container
            const containerRect = this.container.getBoundingClientRect();
            ball.style.left = `${containerRect.left + Math.random() * containerRect.width}px`;
            ball.style.top = `${containerRect.top + Math.random() * containerRect.height}px`;
            
            document.body.appendChild(ball);
            balls.push(ball);
        }
        
        // Add animation keyframes if not already added
        if (!document.querySelector('#shuffle-ball-animation')) {
            const style = document.createElement('style');
            style.id = 'shuffle-ball-animation';
            style.textContent = `
                @keyframes tennisBallFloat {
                    0% {
                        transform: translateY(0) rotate(0deg) scale(0.5);
                        opacity: 0;
                    }
                    50% {
                        transform: translateY(-30px) rotate(180deg) scale(1.2);
                        opacity: 1;
                    }
                    100% {
                        transform: translateY(-60px) rotate(360deg) scale(0.5);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Clean up balls after animation
        setTimeout(() => {
            balls.forEach(ball => {
                if (ball.parentNode) {
                    ball.parentNode.removeChild(ball);
                }
            });
        }, 2000);
    }

    /**
     * Get tile element at position
     */
    getTileElement(position) {
        if (this.tiles[position.row] && this.tiles[position.row][position.col]) {
            return this.tiles[position.row][position.col];
        }
        return null;
    }

    /**
     * Clear the game grid
     */
    clearGrid() {
        if (this.gameGrid) {
            this.gameGrid.innerHTML = '';
            this.gameGrid.classList.add('loading');
        }
    }

    /**
     * Handle window resize with enhanced responsive behavior
     */
    handleResize(resizeInfo = null) {
        // Debounce resize events
        clearTimeout(this.resizeTimeout);
        this.resizeTimeout = setTimeout(() => {
            // Get resize information
            const info = resizeInfo || {
                width: window.innerWidth,
                height: window.innerHeight,
                isLandscape: window.innerWidth > window.innerHeight,
                isMobile: window.innerWidth <= 768
            };
            
            // Recreate grid structure for new dimensions
            this.createGridStructure();
            
            // Apply responsive adjustments
            this.applyResponsiveAdjustments(info);
            
            // Ensure tiles maintain proper aspect ratio
            if (this.gameGrid) {
                const tiles = this.gameGrid.querySelectorAll('.tile');
                tiles.forEach(tile => {
                    tile.style.aspectRatio = '1';
                });
            }
            
            // Adjust touch targets for mobile
            if (info.isMobile) {
                this.adjustTouchTargets(info);
            }
            
            // Emit resize event for other components
            this.emit('view-resized', {
                containerWidth: this.container.clientWidth,
                containerHeight: this.container.clientHeight,
                ...info
            });
        }, 250);
    }

    /**
     * Apply responsive adjustments based on screen size and orientation
     */
    applyResponsiveAdjustments(info) {
        if (!this.gameGrid) return;
        
        const { width, height, isLandscape, isMobile } = info;
        
        // Adjust grid size based on screen dimensions
        if (isMobile) {
            if (isLandscape && height < 500) {
                // Landscape mobile - make grid smaller
                const maxSize = Math.min(height * 0.6, 250);
                this.gameGrid.style.maxWidth = `${maxSize}px`;
                this.gameGrid.style.maxHeight = `${maxSize}px`;
            } else {
                // Portrait mobile or larger landscape
                const maxSize = Math.min(width * 0.85, 350);
                this.gameGrid.style.maxWidth = `${maxSize}px`;
                this.gameGrid.style.maxHeight = `${maxSize}px`;
            }
        } else {
            // Desktop - reset to CSS defaults
            this.gameGrid.style.maxWidth = '';
            this.gameGrid.style.maxHeight = '';
        }
        
        // Adjust tile font sizes for readability
        const tiles = this.gameGrid.querySelectorAll('.tile-icon');
        const baseFontSize = isMobile ? (isLandscape ? 1.0 : 1.2) : 1.8;
        
        tiles.forEach(icon => {
            icon.style.fontSize = `${baseFontSize}rem`;
        });
    }

    /**
     * Adjust touch targets for mobile devices
     */
    adjustTouchTargets(info) {
        if (!this.gameGrid) return;
        
        const tiles = this.gameGrid.querySelectorAll('.tile');
        const minTouchSize = info.isLandscape ? 35 : 40; // Minimum touch target size
        
        tiles.forEach(tile => {
            tile.style.minWidth = `${minTouchSize}px`;
            tile.style.minHeight = `${minTouchSize}px`;
        });
        
        // Adjust button sizes
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(button => {
            button.style.minHeight = '44px';
            button.style.minWidth = info.isLandscape ? '80px' : '120px';
        });
    }

    /**
     * Animate tile swap with smooth transition
     * @param {Object} pos1 - First tile position {row, col}
     * @param {Object} pos2 - Second tile position {row, col}
     * @returns {Promise} - Resolves when animation completes
     */
    async animateSwap(pos1, pos2) {
        return new Promise((resolve, reject) => {
            try {
                const tile1 = this.getTileElement(pos1);
                const tile2 = this.getTileElement(pos2);
                
                if (!tile1 || !tile2) {
                    reject(new Error('Tiles not found for swap animation'));
                    return;
                }
                
                // Mark tiles as swapping
                tile1.classList.add('swapping');
                tile2.classList.add('swapping');
                
                // Calculate swap distances
                const tile1Rect = tile1.getBoundingClientRect();
                const tile2Rect = tile2.getBoundingClientRect();
                
                const deltaX = tile2Rect.left - tile1Rect.left;
                const deltaY = tile2Rect.top - tile1Rect.top;
                
                // Apply transforms for swap animation
                tile1.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
                tile2.style.transform = `translate(${-deltaX}px, ${-deltaY}px)`;
                
                // Wait for animation to complete
                setTimeout(() => {
                    // Reset transforms and classes
                    tile1.style.transform = '';
                    tile2.style.transform = '';
                    tile1.classList.remove('swapping');
                    tile2.classList.remove('swapping');
                    
                    resolve();
                }, GameConfig.SWAP_DURATION);
                
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Animate match elimination with visual effects
     * @param {Array} matchedPositions - Array of positions to animate
     * @returns {Promise} - Resolves when animation completes
     */
    async animateMatch(matchedPositions) {
        return new Promise((resolve, reject) => {
            try {
                if (!matchedPositions || matchedPositions.length === 0) {
                    resolve();
                    return;
                }
                
                const tilesToAnimate = [];
                
                // Apply match animation to all matched tiles
                matchedPositions.forEach(position => {
                    const tile = this.getTileElement(position);
                    if (tile) {
                        tile.classList.add('matching');
                        tilesToAnimate.push(tile);
                        
                        // Add sparkle effect for enhanced visual feedback
                        this.addSparkleEffect(tile);
                    }
                });
                
                // Wait for match animation to complete
                setTimeout(() => {
                    // Remove tiles from DOM after animation
                    tilesToAnimate.forEach(tile => {
                        tile.classList.remove('matching');
                        tile.style.opacity = '0';
                        tile.style.transform = 'scale(0)';
                    });
                    
                    resolve();
                }, GameConfig.MATCH_DURATION);
                
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Animate tile dropping with physics-like motion
     * @param {Array} dropAnimations - Array of drop animation data
     * @returns {Promise} - Resolves when all drops complete
     */
    async animateDrop(dropAnimations) {
        return new Promise((resolve, reject) => {
            try {
                if (!dropAnimations || dropAnimations.length === 0) {
                    resolve();
                    return;
                }
                
                const animationPromises = [];
                
                dropAnimations.forEach(animation => {
                    const promise = this.animateSingleDrop(animation);
                    animationPromises.push(promise);
                });
                
                // Wait for all drop animations to complete
                Promise.all(animationPromises)
                    .then(() => resolve())
                    .catch(error => reject(error));
                
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Animate a single tile drop
     * @param {Object} animation - Drop animation data {from, to, tile, duration}
     * @returns {Promise} - Resolves when drop completes
     */
    async animateSingleDrop(animation) {
        return new Promise((resolve, reject) => {
            try {
                const { from, to, tile: tileType } = animation;
                const tile = this.getTileElement(from);
                
                if (!tile) {
                    // Create new tile if it doesn't exist
                    const newTile = this.createTileElement(tileType, to.row, to.col);
                    newTile.classList.add('spawning');
                    
                    // Update tiles array
                    if (!this.tiles[to.row]) {
                        this.tiles[to.row] = [];
                    }
                    this.tiles[to.row][to.col] = newTile;
                    
                    this.gameGrid.appendChild(newTile);
                    
                    setTimeout(() => {
                        newTile.classList.remove('spawning');
                        resolve();
                    }, GameConfig.SPAWN_DURATION);
                    
                    return;
                }
                
                // Mark tile as dropping
                tile.classList.add('dropping');
                
                // Calculate drop distance
                const dropDistance = (to.row - from.row) * (GameConfig.TILE_SIZE + GameConfig.GRID_GAP);
                
                // Apply drop transform with easing
                tile.style.transform = `translateY(${dropDistance}px)`;
                
                // Update tile position data
                tile.dataset.row = to.row;
                tile.dataset.col = to.col;
                
                // Update tiles array
                if (!this.tiles[to.row]) {
                    this.tiles[to.row] = [];
                }
                this.tiles[to.row][to.col] = tile;
                
                // Clear old position if different
                if (from.row !== to.row || from.col !== to.col) {
                    if (this.tiles[from.row]) {
                        this.tiles[from.row][from.col] = null;
                    }
                }
                
                // Wait for drop animation to complete
                setTimeout(() => {
                    tile.style.transform = '';
                    tile.classList.remove('dropping');
                    resolve();
                }, animation.duration || GameConfig.DROP_DURATION);
                
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Queue animation for sequential execution
     * @param {Function} animationFunction - Animation function to queue
     * @returns {Promise} - Resolves when animation completes
     */
    async queueAnimation(animationFunction) {
        return new Promise((resolve, reject) => {
            this.animationQueue.push({
                execute: animationFunction,
                resolve,
                reject
            });
            
            // Process queue if not already processing
            if (!this.isAnimating) {
                this.processAnimationQueue();
            }
        });
    }

    /**
     * Process animation queue sequentially
     */
    async processAnimationQueue() {
        if (this.isAnimating || this.animationQueue.length === 0) {
            return;
        }
        
        this.isAnimating = true;
        
        while (this.animationQueue.length > 0) {
            const animation = this.animationQueue.shift();
            
            try {
                await animation.execute();
                animation.resolve();
            } catch (error) {
                animation.reject(error);
            }
        }
        
        this.isAnimating = false;
    }

    /**
     * Clear any running animations
     */
    clearAnimations() {
        this.animationQueue = [];
        this.isAnimating = false;
        
        // Remove animation classes from all tiles
        const animatedTiles = this.gameGrid.querySelectorAll('.tile.swapping, .tile.matching, .tile.dropping, .tile.spawning');
        animatedTiles.forEach(tile => {
            tile.classList.remove('swapping', 'matching', 'dropping', 'spawning');
            tile.style.transform = '';
            tile.style.opacity = '';
        });
    }

    /**
     * Setup audio control buttons and handlers
     */
    setupAudioControls() {
        // Create audio control panel if it doesn't exist
        let audioControls = document.getElementById('audio-controls');
        if (!audioControls) {
            audioControls = document.createElement('div');
            audioControls.id = 'audio-controls';
            audioControls.className = 'audio-controls';
            audioControls.innerHTML = `
                <button id="toggle-sound" class="audio-btn" title="切换音效">🔊</button>
                <button id="toggle-music" class="audio-btn" title="切换背景音乐">🎵</button>
                <div class="volume-controls">
                    <label for="volume-slider">音效:</label>
                    <input type="range" id="volume-slider" min="0" max="100" value="70" class="volume-slider">
                    <label for="music-volume-slider">音乐:</label>
                    <input type="range" id="music-volume-slider" min="0" max="100" value="30" class="volume-slider">
                </div>
            `;
            
            // Add to container
            const gameHeader = this.container.querySelector('.game-header') || this.container;
            gameHeader.appendChild(audioControls);
        }

        // Setup event listeners
        const soundToggle = document.getElementById('toggle-sound');
        const musicToggle = document.getElementById('toggle-music');
        const volumeSlider = document.getElementById('volume-slider');
        const musicVolumeSlider = document.getElementById('music-volume-slider');

        if (soundToggle) {
            soundToggle.addEventListener('click', () => {
                const isEnabled = this.audioManager.toggleSound();
                soundToggle.textContent = isEnabled ? '🔊' : '🔇';
                soundToggle.title = isEnabled ? '关闭音效' : '开启音效';
            });
        }

        if (musicToggle) {
            musicToggle.addEventListener('click', () => {
                const isEnabled = this.audioManager.toggleMusic();
                musicToggle.textContent = isEnabled ? '🎵' : '🔇';
                musicToggle.title = isEnabled ? '关闭背景音乐' : '开启背景音乐';
            });
        }

        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.audioManager.setVolume(e.target.value / 100);
            });
        }

        if (musicVolumeSlider) {
            musicVolumeSlider.addEventListener('input', (e) => {
                this.audioManager.setMusicVolume(e.target.value / 100);
            });
        }

        // Update button states based on current settings
        this.updateAudioControlStates();
    }

    /**
     * Initialize audio system on first user interaction
     */
    initializeAudioOnInteraction() {
        const initAudio = async () => {
            try {
                await this.audioManager.initialize();
                console.log('Audio system initialized');
                
                // Remove the event listeners after initialization
                document.removeEventListener('click', initAudio);
                document.removeEventListener('touchstart', initAudio);
                document.removeEventListener('keydown', initAudio);
            } catch (error) {
                console.warn('Failed to initialize audio:', error);
            }
        };

        // Listen for any user interaction to initialize audio
        document.addEventListener('click', initAudio, { once: true });
        document.addEventListener('touchstart', initAudio, { once: true });
        document.addEventListener('keydown', initAudio, { once: true });
    }

    /**
     * Update audio control button states
     */
    updateAudioControlStates() {
        const status = this.audioManager.getStatus();
        
        const soundToggle = document.getElementById('toggle-sound');
        const musicToggle = document.getElementById('toggle-music');
        const volumeSlider = document.getElementById('volume-slider');
        const musicVolumeSlider = document.getElementById('music-volume-slider');

        if (soundToggle) {
            soundToggle.textContent = status.isEnabled ? '🔊' : '🔇';
            soundToggle.title = status.isEnabled ? '关闭音效' : '开启音效';
        }

        if (musicToggle) {
            musicToggle.textContent = status.musicEnabled ? '🎵' : '🔇';
            musicToggle.title = status.musicEnabled ? '关闭背景音乐' : '开启背景音乐';
        }

        if (volumeSlider) {
            volumeSlider.value = status.volume * 100;
        }

        if (musicVolumeSlider) {
            musicVolumeSlider.value = status.musicVolume * 100;
        }
    }

    /**
     * Enhanced tile click handler with audio feedback
     */
    handleTileClickWithAudio(event, position) {
        // Play selection sound
        this.audioManager.playSelectSound();
        
        // Create ripple effect
        const tile = this.getTileElement(position);
        if (tile) {
            this.feedbackManager.createRippleEffect(tile, '#4CAF50');
        }
        
        // Call original handler
        this.handleTileClick(event, position);
    }

    /**
     * Enhanced swap animation with audio and visual feedback
     */
    async animateSwapWithFeedback(pos1, pos2) {
        // Play swap sound
        this.audioManager.playSwapSound();
        
        // Create visual feedback
        const tile1 = this.getTileElement(pos1);
        const tile2 = this.getTileElement(pos2);
        
        if (tile1 && tile2) {
            this.feedbackManager.createRippleEffect(tile1, '#2196F3');
            this.feedbackManager.createRippleEffect(tile2, '#2196F3');
        }
        
        // Perform original swap animation
        return this.animateSwap(pos1, pos2);
    }

    /**
     * Enhanced match feedback with audio and particles
     */
    showEnhancedMatchFeedback(matchedPositions, matchLength = 3, comboCount = 1) {
        // Play match sound with variations
        this.audioManager.playMatchSound(matchLength, comboCount);
        
        // Create visual effects for each matched tile
        matchedPositions.forEach((position, index) => {
            const tile = this.getTileElement(position);
            if (tile) {
                // Stagger effects for better visual appeal
                setTimeout(() => {
                    // Sparkle effect
                    this.feedbackManager.createSparkleEffect(tile, matchLength / 3);
                    
                    // Tennis ball particles for special matches
                    if (matchLength >= 4) {
                        const rect = tile.getBoundingClientRect();
                        const containerRect = this.container.getBoundingClientRect();
                        const centerX = rect.left - containerRect.left + rect.width / 2;
                        const centerY = rect.top - containerRect.top + rect.height / 2;
                        
                        this.feedbackManager.createTennisBallParticles(centerX, centerY, matchLength);
                    }
                    
                    // Combo burst for multiple matches
                    if (comboCount > 1 && index === 0) {
                        this.feedbackManager.createComboBurst(tile, comboCount);
                    }
                }, index * 50);
            }
        });
        
        // Screen shake for big matches
        if (matchLength >= 5 || comboCount >= 3) {
            this.feedbackManager.createScreenShake(Math.min(matchLength / 3, 2), 200);
        }
        
        // Call original match feedback
        this.showMatchFeedback(matchedPositions, comboCount);
    }

    /**
     * Enhanced drop animation with audio
     */
    async animateDropWithAudio(dropAnimations) {
        if (dropAnimations.length > 0) {
            // Play drop sound
            this.audioManager.playDropSound(dropAnimations.length);
        }
        
        // Perform original drop animation
        return this.animateDrop(dropAnimations);
    }

    /**
     * Enhanced invalid move feedback
     */
    showEnhancedInvalidMoveFeedback(position) {
        // Play invalid sound
        this.audioManager.playInvalidSound();
        
        // Create visual feedback
        const tile = this.getTileElement(position);
        if (tile) {
            this.feedbackManager.createRippleEffect(tile, '#F44336');
            this.feedbackManager.createScreenShake(0.5, 150);
        }
        
        // Call original invalid move feedback
        this.showInvalidMoveFeedback(position);
    }

    /**
     * Enhanced score update with floating text
     */
    renderScoreWithFeedback(score, previousScore = 0, highScore = null) {
        const scoreDiff = score - previousScore;
        
        if (scoreDiff > 0 && this.scoreElement) {
            // Play score sound for significant increases
            if (scoreDiff >= 200) {
                this.audioManager.playMatchSound(4, 1);
            }
            
            // Create floating score text
            this.feedbackManager.createFloatingScore(this.scoreElement, scoreDiff);
        }
        
        // Call original score rendering
        this.renderScore(score, highScore);
    }

    /**
     * Enhanced game over with audio and effects
     */
    showGameOverWithFeedback(finalScore) {
        // Play game over sound
        this.audioManager.playGameOverSound();
        
        // Stop background music
        this.audioManager.stopBackgroundMusic();
        
        // Create dramatic visual effect
        if (this.gameGrid) {
            this.feedbackManager.createScreenShake(1.5, 500);
            
            // Create trophy particles if high score
            const rect = this.gameGrid.getBoundingClientRect();
            const containerRect = this.container.getBoundingClientRect();
            const centerX = rect.left - containerRect.left + rect.width / 2;
            const centerY = rect.top - containerRect.top + rect.height / 2;
            
            this.feedbackManager.createTrophyParticles(centerX, centerY, 6);
        }
        
        // Call original game over modal
        this.showGameOverModal(finalScore);
    }

    /**
     * Enhanced level up feedback
     */
    showLevelUpWithFeedback(level) {
        // Play level up sound
        this.audioManager.playLevelUpSound();
        
        // Create celebration effects
        if (this.gameGrid) {
            const rect = this.gameGrid.getBoundingClientRect();
            const containerRect = this.container.getBoundingClientRect();
            const centerX = rect.left - containerRect.left + rect.width / 2;
            const centerY = rect.top - containerRect.top + rect.height / 2;
            
            // Trophy particles
            this.feedbackManager.createTrophyParticles(centerX, centerY, 8);
            
            // Screen shake
            this.feedbackManager.createScreenShake(1, 300);
        }
        
        // Call original level rendering
        this.renderLevel(level);
    }

    /**
     * Start background music
     */
    startBackgroundMusic() {
        this.audioManager.startBackgroundMusic();
    }

    /**
     * Stop background music
     */
    stopBackgroundMusic() {
        this.audioManager.stopBackgroundMusic();
    }

    /**
     * Get audio manager instance
     */
    getAudioManager() {
        return this.audioManager;
    }

    /**
     * Get feedback manager instance
     */
    getFeedbackManager() {
        return this.feedbackManager;
    }

    /**
     * Cleanup audio and feedback resources
     */
    cleanup() {
        if (this.audioManager) {
            this.audioManager.cleanup();
        }
        
        if (this.feedbackManager) {
            this.feedbackManager.cleanup();
        }
    }

    /**
     * Event system for view events
     */
    emit(event, data) {
        const customEvent = new CustomEvent(event, { detail: data });
        this.container.dispatchEvent(customEvent);
    }

    /**
     * Add event listener
     */
    on(event, callback) {
        this.container.addEventListener(event, callback);
    }

    /**
     * Remove event listener
     */
    off(event, callback) {
        this.container.removeEventListener(event, callback);
    }
}