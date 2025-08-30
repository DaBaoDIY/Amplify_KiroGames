// Tennis Match Puzzle - Game Constants and Configuration

// Tile types enum
export const TileType = {
    TENNIS_BALL: 'tennis-ball',
    RACKET: 'racket',
    TROPHY: 'trophy',
    COURT: 'court',
    SHOES: 'shoes',
    NET: 'net'
};

// Game state enum
export const GameState = {
    IDLE: 'idle',
    SELECTING: 'selecting',
    SWAPPING: 'swapping',
    MATCHING: 'matching',
    DROPPING: 'dropping',
    GAME_OVER: 'game_over',
    PAUSED: 'paused'
};

// Game configuration
export const GameConfig = {
    GRID_WIDTH: 8,
    GRID_HEIGHT: 8,
    MIN_MATCH_LENGTH: 3,
    TILE_SIZE: 60,
    ANIMATION_DURATION: 300,
    
    // Scoring system
    SCORE_MULTIPLIER: {
        3: 100,
        4: 200,
        5: 500
    },
    
    // Combo bonuses
    COMBO_MULTIPLIER: 1.5,
    MAX_COMBO_MULTIPLIER: 5.0,
    
    // Animation timings
    SWAP_DURATION: 300,
    MATCH_DURATION: 300,
    DROP_DURATION: 300,
    SPAWN_DURATION: 300,
    
    // Game mechanics
    SHUFFLE_THRESHOLD: 5, // Minimum moves available before shuffle
    MAX_SHUFFLE_ATTEMPTS: 10,
    
    // Level-based gameplay
    LEVEL_TIME_LIMIT: 300, // 5 minutes per level in seconds
    LEVEL_TARGET_SCORES: {
        1: 1000,
        2: 2500,
        3: 5000,
        4: 8000,
        5: 12000
    },
    LEVEL_SCORE_INCREMENT: 3000, // Score increment for levels beyond predefined
    TIME_BONUS_MULTIPLIER: 10, // Points per second remaining
    
    // Visual settings
    TILE_BORDER_RADIUS: 8,
    GRID_GAP: 2,
    GRID_PADDING: 10
};

// All available tile types array
export const ALL_TILE_TYPES = Object.values(TileType);

// Direction vectors for match detection
export const DIRECTIONS = {
    HORIZONTAL: { dx: 1, dy: 0 },
    VERTICAL: { dx: 0, dy: 1 }
};

// Event names for game communication
export const GameEvents = {
    TILE_SELECTED: 'tile-selected',
    TILE_DESELECTED: 'tile-deselected',
    TILES_SWAPPED: 'tiles-swapped',
    MATCHES_FOUND: 'matches-found',
    TILES_REMOVED: 'tiles-removed',
    TILES_DROPPED: 'tiles-dropped',
    SCORE_UPDATED: 'score-updated',
    GAME_OVER: 'game-over',
    GAME_STARTED: 'game-started',
    GAME_PAUSED: 'game-paused',
    GAME_RESUMED: 'game-resumed'
};

// Error codes
export const ErrorCodes = {
    // Model errors
    INVALID_MOVE: 'INVALID_MOVE',
    INVALID_POSITION: 'INVALID_POSITION',
    INVALID_GRID_SIZE: 'INVALID_GRID_SIZE',
    INVALID_TILE_TYPE: 'INVALID_TILE_TYPE',
    INVALID_GAME_STATE: 'INVALID_GAME_STATE',
    GRID_CORRUPTION: 'GRID_CORRUPTION',
    STATE_CORRUPTION: 'STATE_CORRUPTION',
    
    // View errors
    CONTAINER_NOT_FOUND: 'CONTAINER_NOT_FOUND',
    ELEMENT_NOT_FOUND: 'ELEMENT_NOT_FOUND',
    RENDER_FAILED: 'RENDER_FAILED',
    DOM_MANIPULATION_FAILED: 'DOM_MANIPULATION_FAILED',
    CSS_ANIMATION_FAILED: 'CSS_ANIMATION_FAILED',
    
    // Controller errors
    EVENT_HANDLER_FAILED: 'EVENT_HANDLER_FAILED',
    INVALID_INPUT: 'INVALID_INPUT',
    INPUT_PROCESSING_FAILED: 'INPUT_PROCESSING_FAILED',
    
    // Animation errors
    ANIMATION_ERROR: 'ANIMATION_ERROR',
    ANIMATION_FAILED: 'ANIMATION_FAILED',
    ANIMATION_TIMEOUT: 'ANIMATION_TIMEOUT',
    ANIMATION_QUEUE_OVERFLOW: 'ANIMATION_QUEUE_OVERFLOW',
    
    // Audio errors
    AUDIO_CONTEXT_FAILED: 'AUDIO_CONTEXT_FAILED',
    AUDIO_LOAD_FAILED: 'AUDIO_LOAD_FAILED',
    AUDIO_PLAY_FAILED: 'AUDIO_PLAY_FAILED',
    AUDIO_NOT_SUPPORTED: 'AUDIO_NOT_SUPPORTED',
    
    // Validation errors
    VALIDATION_FAILED: 'VALIDATION_FAILED',
    CONSTRAINT_VIOLATION: 'CONSTRAINT_VIOLATION',
    
    // Performance errors
    PERFORMANCE_ERROR: 'PERFORMANCE_ERROR',
    MEMORY_LEAK_DETECTED: 'MEMORY_LEAK_DETECTED',
    PERFORMANCE_DEGRADATION: 'PERFORMANCE_DEGRADATION',
    FRAME_RATE_DROP: 'FRAME_RATE_DROP',
    
    // Network errors
    NETWORK_ERROR: 'NETWORK_ERROR',
    SAVE_FAILED: 'SAVE_FAILED',
    LOAD_FAILED: 'LOAD_FAILED',
    STORAGE_QUOTA_EXCEEDED: 'STORAGE_QUOTA_EXCEEDED',
    
    // Legacy errors
    STATE_ERROR: 'STATE_ERROR',
    GRID_ERROR: 'GRID_ERROR'
};

// Local storage keys
export const StorageKeys = {
    HIGH_SCORE: 'tennis-puzzle-high-score',
    GAME_STATE: 'tennis-puzzle-game-state',
    SETTINGS: 'tennis-puzzle-settings'
};

// Default game settings
export const DefaultSettings = {
    soundEnabled: true,
    animationsEnabled: true,
    difficulty: 'normal'
};