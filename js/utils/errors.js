// Tennis Match Puzzle - Enhanced Error Handling and Recovery System

import { ErrorCodes } from './constants.js';

/**
 * Custom error class for game-specific errors
 */
export class GameError extends Error {
    constructor(message, code, details = null) {
        super(message);
        this.name = 'GameError';
        this.code = code;
        this.details = details;
        this.timestamp = new Date().toISOString();
        this.severity = details?.severity || 'error';
        this.recoverable = details?.recoverable !== false;
        
        // Maintain proper stack trace
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, GameError);
        }
    }

    /**
     * Convert error to JSON for logging
     */
    toJSON() {
        return {
            name: this.name,
            message: this.message,
            code: this.code,
            details: this.details,
            timestamp: this.timestamp,
            severity: this.severity,
            recoverable: this.recoverable,
            stack: this.stack
        };
    }
}

/**
 * Performance error class
 */
export class PerformanceError extends GameError {
    constructor(message, details = null) {
        super(message, ErrorCodes.PERFORMANCE_ERROR, details);
        this.name = 'PerformanceError';
    }
}

/**
 * Network error class
 */
export class NetworkError extends GameError {
    constructor(message, details = null) {
        super(message, ErrorCodes.NETWORK_ERROR, details);
        this.name = 'NetworkError';
    }
}

/**
 * Error factory functions for common game errors
 */
export const GameErrors = {
    /**
     * Create an invalid move error
     */
    invalidMove(from, to, reason = 'Move not allowed') {
        return new GameError(
            `Invalid move from ${JSON.stringify(from)} to ${JSON.stringify(to)}: ${reason}`,
            ErrorCodes.INVALID_MOVE,
            { from, to, reason }
        );
    },

    /**
     * Create an invalid position error
     */
    invalidPosition(position, reason = 'Position out of bounds') {
        return new GameError(
            `Invalid position ${JSON.stringify(position)}: ${reason}`,
            ErrorCodes.INVALID_POSITION,
            { position, reason }
        );
    },

    /**
     * Create an animation error
     */
    animationError(animationType, details = null) {
        return new GameError(
            `Animation error in ${animationType}`,
            ErrorCodes.ANIMATION_ERROR,
            { animationType, details }
        );
    },

    /**
     * Create a state error
     */
    stateError(currentState, expectedState, operation) {
        return new GameError(
            `Invalid state for operation '${operation}': expected '${expectedState}', got '${currentState}'`,
            ErrorCodes.STATE_ERROR,
            { currentState, expectedState, operation }
        );
    },

    /**
     * Create a grid error
     */
    gridError(reason, gridState = null) {
        return new GameError(
            `Grid error: ${reason}`,
            ErrorCodes.GRID_ERROR,
            { reason, gridState }
        );
    }
};

/**
 * Error recovery system
 */
export class ErrorRecovery {
    constructor() {
        this.recoveryStrategies = new Map();
        this.fallbackStates = new Map();
        this.retryAttempts = new Map();
        this.maxRetries = 3;
        
        this.setupDefaultStrategies();
    }

    /**
     * Setup default recovery strategies
     */
    setupDefaultStrategies() {
        this.addRecoveryStrategy(ErrorCodes.INVALID_MOVE, this.recoverInvalidMove.bind(this));
        this.addRecoveryStrategy(ErrorCodes.ANIMATION_ERROR, this.recoverAnimationError.bind(this));
        this.addRecoveryStrategy(ErrorCodes.STATE_ERROR, this.recoverStateError.bind(this));
        this.addRecoveryStrategy(ErrorCodes.GRID_ERROR, this.recoverGridError.bind(this));
        this.addRecoveryStrategy(ErrorCodes.PERFORMANCE_ERROR, this.recoverPerformanceError.bind(this));
    }

    /**
     * Add recovery strategy
     */
    addRecoveryStrategy(errorCode, strategy) {
        this.recoveryStrategies.set(errorCode, strategy);
    }

    /**
     * Attempt error recovery
     */
    async attemptRecovery(error, context = {}) {
        const errorCode = error.code || error.name;
        const strategy = this.recoveryStrategies.get(errorCode);
        
        if (!strategy) {
            console.warn(`No recovery strategy for error: ${errorCode}`);
            return false;
        }
        
        const retryKey = `${errorCode}-${JSON.stringify(context)}`;
        const attempts = this.retryAttempts.get(retryKey) || 0;
        
        if (attempts >= this.maxRetries) {
            console.error(`Max retry attempts reached for: ${errorCode}`);
            return false;
        }
        
        try {
            this.retryAttempts.set(retryKey, attempts + 1);
            const result = await strategy(error, context);
            
            if (result) {
                this.retryAttempts.delete(retryKey);
                console.log(`Recovery successful for: ${errorCode}`);
            }
            
            return result;
        } catch (recoveryError) {
            console.error(`Recovery failed for ${errorCode}:`, recoveryError);
            return false;
        }
    }

    /**
     * Save fallback state
     */
    saveFallbackState(key, state) {
        this.fallbackStates.set(key, JSON.parse(JSON.stringify(state)));
    }

    /**
     * Restore fallback state
     */
    restoreFallbackState(key) {
        return this.fallbackStates.get(key);
    }

    // Recovery implementations
    async recoverInvalidMove(error, context) {
        const { model } = context;
        if (!model) return false;
        
        try {
            model.selectedTile = null;
            model.setState('idle');
            return true;
        } catch (e) {
            return false;
        }
    }

    async recoverAnimationError(error, context) {
        const { view, model } = context;
        if (!view) return false;
        
        try {
            view.clearAnimations();
            if (model) {
                model.setState('idle');
            }
            return true;
        } catch (e) {
            return false;
        }
    }

    async recoverStateError(error, context) {
        const { model } = context;
        if (!model) return false;
        
        try {
            model.setState('idle');
            model.selectedTile = null;
            return true;
        } catch (e) {
            return false;
        }
    }

    async recoverGridError(error, context) {
        const { model } = context;
        if (!model) return false;
        
        try {
            const fallbackGrid = this.restoreFallbackState('grid');
            if (fallbackGrid) {
                model.grid = fallbackGrid;
                return true;
            }
            
            model.initializeGrid();
            return true;
        } catch (e) {
            return false;
        }
    }

    async recoverPerformanceError(error, context) {
        const { view } = context;
        
        try {
            if (view && view.setLowPerformanceMode) {
                view.setLowPerformanceMode(true);
            }
            
            // Force garbage collection if available
            if (global.gc) {
                global.gc();
            }
            
            return true;
        } catch (e) {
            return false;
        }
    }
}

/**
 * Enhanced error handler utility class
 */
export class ErrorHandler {
    constructor() {
        this.errorLog = [];
        this.maxLogSize = 100;
        this.recovery = new ErrorRecovery();
        this.performanceMetrics = {
            errorCount: 0,
            recoveryCount: 0,
            criticalErrors: 0
        };
    }

    /**
     * Handle and log an error with recovery attempts
     */
    async handle(error, context = null) {
        const errorEntry = {
            error: error instanceof GameError ? error.toJSON() : {
                name: error.name,
                message: error.message,
                stack: error.stack
            },
            context,
            timestamp: new Date().toISOString(),
            recovered: false
        };

        this.errorLog.push(errorEntry);
        this.performanceMetrics.errorCount++;
        
        // Track critical errors
        if (error.severity === 'critical') {
            this.performanceMetrics.criticalErrors++;
        }
        
        // Keep log size manageable
        if (this.errorLog.length > this.maxLogSize) {
            this.errorLog.shift();
        }

        // Log to console
        console.error('Game Error:', errorEntry);

        // Attempt recovery if error is recoverable
        if (error.recoverable !== false) {
            try {
                const recovered = await this.recovery.attemptRecovery(error, context);
                errorEntry.recovered = recovered;
                
                if (recovered) {
                    this.performanceMetrics.recoveryCount++;
                    console.log('Error recovery successful');
                }
            } catch (recoveryError) {
                console.error('Recovery failed:', recoveryError);
            }
        }

        // Handle specific error types
        if (error instanceof GameError) {
            this.handleGameError(error, context);
        } else {
            this.handleGenericError(error, context);
        }

        // Emit error event
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('game-error', {
                detail: { error, context, recovered: errorEntry.recovered }
            }));
        }

        return errorEntry.recovered;
    }

    /**
     * Handle game-specific errors
     */
    handleGameError(error, context) {
        switch (error.code) {
            case ErrorCodes.INVALID_MOVE:
                this.showUserFeedback('无效移动', 'error');
                break;
            case ErrorCodes.ANIMATION_ERROR:
                this.showUserFeedback('动画错误', 'warning');
                break;
            case ErrorCodes.STATE_ERROR:
                this.showUserFeedback('游戏状态错误', 'warning');
                break;
            case ErrorCodes.PERFORMANCE_ERROR:
                this.showUserFeedback('性能问题检测到', 'info');
                break;
            default:
                this.showUserFeedback('游戏错误', 'error');
        }
    }

    /**
     * Handle generic JavaScript errors
     */
    handleGenericError(error, context) {
        console.error('Unexpected error:', error);
        this.showUserFeedback('发生了意外错误', 'error');
        
        // Try to recover from common issues
        if (context) {
            this.recovery.attemptRecovery(error, context);
        }
    }

    /**
     * Show user feedback
     */
    showUserFeedback(message, type = 'info') {
        console.log(`User feedback (${type}): ${message}`);
        
        // Emit feedback event for UI
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('user-feedback', {
                detail: { message, type }
            }));
        }
    }

    /**
     * Wrap function with error handling
     */
    wrap(fn, context = {}) {
        return async (...args) => {
            try {
                return fn(...args);
            } catch (error) {
                const recovered = await this.handle(error, { ...context, args });
                if (!recovered) {
                    throw error;
                }
                return fn(...args);
            }
        };
    }

    /**
     * Wrap async function with error handling
     */
    wrapAsync(fn, context = {}) {
        return async (...args) => {
            try {
                return await fn(...args);
            } catch (error) {
                const recovered = await this.handle(error, { ...context, args });
                if (!recovered) {
                    throw error;
                }
                return await fn(...args);
            }
        };
    }

    /**
     * Get error statistics
     */
    getErrorStats() {
        const stats = {
            ...this.performanceMetrics,
            recoveryRate: this.performanceMetrics.errorCount > 0 
                ? (this.performanceMetrics.recoveryCount / this.performanceMetrics.errorCount) * 100 
                : 0,
            recentErrors: this.errorLog.slice(-10),
            errorsByType: {}
        };

        // Count errors by type
        this.errorLog.forEach(entry => {
            const errorType = entry.error.name || 'Unknown';
            stats.errorsByType[errorType] = (stats.errorsByType[errorType] || 0) + 1;
        });

        return stats;
    }

    /**
     * Get recent errors for debugging
     */
    getRecentErrors(count = 10) {
        return this.errorLog.slice(-count);
    }

    /**
     * Clear error log
     */
    clearLog() {
        this.errorLog = [];
        this.performanceMetrics = {
            errorCount: 0,
            recoveryCount: 0,
            criticalErrors: 0
        };
    }
}

// Global error handler instance
export const errorHandler = new ErrorHandler();