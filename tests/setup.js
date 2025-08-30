// Test Setup and Configuration
// Tennis Match Puzzle - Test Environment Setup

// Mock performance API if not available
if (typeof performance === 'undefined') {
    global.performance = {
        now: jest.fn(() => Date.now())
    };
}

/**
 * Mock DOM environment for testing
 */
export function setupTestDOM() {
    // Create basic DOM structure for testing
    document.body.innerHTML = `
        <div id="game-container">
            <header class="game-header">
                <h1>网球版消消乐</h1>
                <div class="score-display">
                    <span>分数: <span id="score">0</span></span>
                    <span>关卡: <span id="level">1</span></span>
                </div>
            </header>
            
            <main class="game-main">
                <div id="game-grid" class="game-grid">
                    <!-- Game tiles will be dynamically generated here -->
                </div>
                
                <div class="game-controls">
                    <button id="start-game" class="btn btn-primary">开始游戏</button>
                    <button id="restart-game" class="btn btn-secondary">重新开始</button>
                    <button id="pause-game" class="btn btn-secondary">暂停</button>
                </div>
            </main>
            
            <div id="game-over-modal" class="modal hidden">
                <div class="modal-content">
                    <h2>游戏结束</h2>
                    <p>最终分数: <span id="final-score">0</span></p>
                    <button id="play-again" class="btn btn-primary">再玩一次</button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Clean up DOM after tests
 */
export function cleanupTestDOM() {
    document.body.innerHTML = '';
}

/**
 * Mock localStorage for testing
 */
export function mockLocalStorage() {
    const store = {};
    
    return {
        getItem: jest.fn((key) => store[key] || null),
        setItem: jest.fn((key, value) => {
            store[key] = value.toString();
        }),
        removeItem: jest.fn((key) => {
            delete store[key];
        }),
        clear: jest.fn(() => {
            Object.keys(store).forEach(key => delete store[key]);
        })
    };
}

/**
 * Create a test grid with known pattern
 */
export function createTestGrid(pattern = null) {
    if (pattern) {
        return pattern;
    }
    
    // Default 8x8 test grid with no initial matches
    return [
        ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
        ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy'],
        ['trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court'],
        ['court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes'],
        ['shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'],
        ['net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball'],
        ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
        ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy']
    ];
}

/**
 * Create a grid with specific matches for testing
 */
export function createGridWithMatches() {
    return [
        ['tennis-ball', 'tennis-ball', 'tennis-ball', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
        ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy'],
        ['trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court'],
        ['court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes'],
        ['shoes', 'net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net'],
        ['net', 'tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball'],
        ['tennis-ball', 'racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket'],
        ['racket', 'trophy', 'court', 'shoes', 'net', 'tennis-ball', 'racket', 'trophy']
    ];
}

/**
 * Wait for animations to complete
 */
export function waitForAnimations(duration = 350) {
    return new Promise(resolve => setTimeout(resolve, duration));
}

/**
 * Mock console methods for testing
 */
export function mockConsole() {
    return {
        log: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        info: jest.fn()
    };
}

/**
 * Create mock event object
 */
export function createMockEvent(type, properties = {}) {
    return {
        type,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
        target: null,
        ...properties
    };
}