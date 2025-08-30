// Tennis Match Puzzle - Main Game Initialization

import { GameModel } from './models/GameModel.js';
import { MatchEngine } from './models/MatchEngine.js';
import { GameView } from './views/GameView.js';
import { GameController } from './controllers/GameController.js';
import { errorHandler } from './utils/errors.js';

/**
 * Main game class that initializes and coordinates all components
 */
class TennisMatchPuzzle {
    constructor() {
        this.model = null;
        this.view = null;
        this.controller = null;
        this.matchEngine = null;
        this.isInitialized = false;
    }

    /**
     * Initialize the game
     */
    async init() {
        try {
            console.log('Initializing Tennis Match Puzzle...');
            
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }

            // Initialize game components
            this.initializeComponents();
            
            // Setup global error handling
            this.setupGlobalErrorHandling();
            
            // Mark as initialized
            this.isInitialized = true;
            
            console.log('Tennis Match Puzzle initialized successfully!');
            
        } catch (error) {
            console.error('Failed to initialize game:', error);
            errorHandler.handle(error, { game: this });
            this.showInitializationError();
        }
    }

    /**
     * Initialize all game components
     */
    initializeComponents() {
        // Get game container
        const gameContainer = document.getElementById('game-container');
        if (!gameContainer) {
            throw new Error('Game container not found');
        }

        // Initialize match engine
        this.matchEngine = new MatchEngine();

        // Initialize model
        this.model = new GameModel();

        // Initialize view
        this.view = new GameView(gameContainer);

        // Initialize controller
        this.controller = new GameController(this.model, this.view);

        // Setup game state management
        this.setupGameStateManagement();

        // Store references for debugging
        window.tennisGame = {
            model: this.model,
            view: this.view,
            controller: this.controller,
            matchEngine: this.matchEngine,
            game: this
        };

        console.log('All game components initialized successfully');
    }

    /**
     * Setup game state management and event handling
     */
    setupGameStateManagement() {
        // Listen for game events
        this.model.on('game-started', (data) => {
            console.log('Game started:', data);
            this.onGameStarted(data);
        });

        this.model.on('game-over', (data) => {
            console.log('Game over:', data);
            this.onGameOver(data);
        });

        this.model.on('score-updated', (data) => {
            this.onScoreUpdated(data);
        });

        // Setup audio initialization on first user interaction
        this.setupAudioInitialization();

        // Auto-start game after initialization
        setTimeout(() => {
            if (this.controller && this.model.gameState === 'idle') {
                console.log('Auto-starting game...');
                this.controller.startGame();
            }
        }, 500);
    }

    /**
     * Handle game started event
     */
    onGameStarted(data) {
        // Update UI to reflect game started state
        const startButton = document.getElementById('start-game');
        if (startButton) {
            startButton.textContent = '重新开始';
        }
    }

    /**
     * Handle game over event
     */
    onGameOver(data) {
        // Log game statistics
        console.log('Game Statistics:', {
            finalScore: data.finalScore,
            highScore: data.highScore,
            moves: data.moves,
            level: data.level
        });

        // Update final score display
        const finalScoreElement = document.getElementById('final-score');
        if (finalScoreElement) {
            finalScoreElement.textContent = data.finalScore;
        }
    }

    /**
     * Handle score updated event
     */
    onScoreUpdated(data) {
        // Update score display
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
            scoreElement.textContent = data.score;
        }

        // Update high score if needed
        if (data.score > data.highScore) {
            console.log('New high score achieved:', data.score);
        }
    }

    /**
     * Setup global error handling
     */
    setupGlobalErrorHandling() {
        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            errorHandler.handle(event.reason, { type: 'unhandledrejection' });
            event.preventDefault();
        });

        // Handle general JavaScript errors
        window.addEventListener('error', (event) => {
            console.error('JavaScript error:', event.error);
            errorHandler.handle(event.error, { 
                type: 'javascript-error',
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            });
        });
    }

    /**
     * Show initialization error to user
     */
    showInitializationError() {
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            gameContainer.innerHTML = `
                <div class="error-message">
                    <h2>游戏初始化失败</h2>
                    <p>抱歉，游戏无法正常启动。请刷新页面重试。</p>
                    <button onclick="location.reload()" class="btn btn-primary">刷新页面</button>
                </div>
            `;
        }
    }

    /**
     * Setup audio system initialization
     */
    setupAudioInitialization() {
        const initializeAudio = async () => {
            try {
                if (this.view && this.view.getAudioManager) {
                    const audioManager = this.view.getAudioManager();
                    await audioManager.initialize();
                    console.log('Audio system initialized successfully');
                    
                    // Remove event listeners after initialization
                    document.removeEventListener('click', initializeAudio);
                    document.removeEventListener('touchstart', initializeAudio);
                    document.removeEventListener('keydown', initializeAudio);
                }
            } catch (error) {
                console.warn('Failed to initialize audio system:', error);
            }
        };

        // Listen for first user interaction to initialize audio
        document.addEventListener('click', initializeAudio, { once: true });
        document.addEventListener('touchstart', initializeAudio, { once: true });
        document.addEventListener('keydown', initializeAudio, { once: true });
    }

    /**
     * Get game instance for external access
     */
    getGameInstance() {
        return {
            model: this.model,
            view: this.view,
            controller: this.controller,
            matchEngine: this.matchEngine,
            isInitialized: this.isInitialized
        };
    }
}

// Initialize the game when script loads
const game = new TennisMatchPuzzle();
game.init();

// Export for potential external use
export default game;