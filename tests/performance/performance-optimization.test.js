// Tennis Match Puzzle - Performance Optimization Tests

import { GameModel } from '../../js/models/GameModel.js';
import { MatchEngine } from '../../js/models/MatchEngine.js';
import { GameView } from '../../js/views/GameView.js';
import { GameController } from '../../js/controllers/GameController.js';
import { performanceMonitor } from '../../js/utils/PerformanceMonitor.js';
import { algorithmOptimizer } from '../../js/utils/AlgorithmOptimizer.js';
import { setupTestDOM, cleanupTestDOM } from '../setup.js';

describe('Performance Optimization Tests', () => {
    let gameModel;
    let matchEngine;
    let gameView;
    let gameController;
    let container;

    beforeEach(() => {
        setupTestDOM();
        container = document.getElementById('game-container');
        
        matchEngine = new MatchEngine();
        gameModel = new GameModel();
        gameView = new GameView(container);
        gameController = new GameController(gameModel, gameView);
        
        // Enable performance monitoring for tests
        performanceMonitor.setEnabled(true);
        algorithmOptimizer.setOptimizationEnabled(true);
    });

    afterEach(() => {
        cleanupTestDOM();
        performanceMonitor.clear();
        algorithmOptimizer.clearCache();
    });

    describe('Algorithm Performance', () => {
        test('should find matches efficiently in large grids', () => {
            const startTime = performance.now();
            
            // Test with multiple iterations
            for (let i = 0; i < 100; i++) {
                const matches = matchEngine.findAllMatches(gameModel.grid);
                expect(Array.isArray(matches)).toBe(true);
            }
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            // Should complete 100 iterations in reasonable time
            expect(duration).toBeLessThan(1000); // Less than 1 second
        });

        test('should optimize match finding with spatial indexing', () => {
            const grid = gameModel.grid;
            
            // Test without optimization
            algorithmOptimizer.setOptimizationEnabled(false);
            const startTimeUnoptimized = performance.now();
            
            for (let i = 0; i < 50; i++) {
                matchEngine.findAllMatches(grid);
            }
            
            const endTimeUnoptimized = performance.now();
            const unoptimizedDuration = endTimeUnoptimized - startTimeUnoptimized;
            
            // Test with optimization
            algorithmOptimizer.setOptimizationEnabled(true);
            const spatialIndex = algorithmOptimizer.createSpatialIndex(grid);
            const startTimeOptimized = performance.now();
            
            for (let i = 0; i < 50; i++) {
                algorithmOptimizer.optimizedMatchFinding(grid, spatialIndex);
            }
            
            const endTimeOptimized = performance.now();
            const optimizedDuration = endTimeOptimized - startTimeOptimized;
            
            // Optimized version should be faster or at least not significantly slower
            expect(optimizedDuration).toBeLessThanOrEqual(unoptimizedDuration * 1.5);
        });

        test('should cache expensive calculations', () => {
            const expensiveFunction = (grid) => {
                // Simulate expensive calculation
                let result = 0;
                for (let i = 0; i < 1000; i++) {
                    result += grid.length * grid[0].length;
                }
                return result;
            };
            
            const memoizedFunction = algorithmOptimizer.memoize(expensiveFunction);
            
            // First call - should be slow
            const startTime1 = performance.now();
            const result1 = memoizedFunction(gameModel.grid);
            const endTime1 = performance.now();
            const duration1 = endTime1 - startTime1;
            
            // Second call - should be fast (cached)
            const startTime2 = performance.now();
            const result2 = memoizedFunction(gameModel.grid);
            const endTime2 = performance.now();
            const duration2 = endTime2 - startTime2;
            
            expect(result1).toBe(result2);
            expect(duration2).toBeLessThan(duration1 * 0.1); // Should be much faster
        });

        test('should handle pathfinding efficiently', () => {
            const start = { row: 0, col: 0 };
            const end = { row: 7, col: 7 };
            
            const startTime = performance.now();
            
            for (let i = 0; i < 10; i++) {
                const path = algorithmOptimizer.optimizePathfinding(gameModel.grid, start, end);
                expect(Array.isArray(path) || path === null).toBe(true);
            }
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            // Should complete pathfinding quickly
            expect(duration).toBeLessThan(100); // Less than 100ms for 10 iterations
        });
    });

    describe('Rendering Performance', () => {
        test('should render grid efficiently', () => {
            const startTime = performance.now();
            
            // Test multiple renders
            for (let i = 0; i < 20; i++) {
                gameView.renderGrid(gameModel.grid);
            }
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            // Should render quickly
            expect(duration).toBeLessThan(500); // Less than 500ms for 20 renders
        });

        test('should batch DOM operations efficiently', () => {
            const operations = [];
            
            // Create multiple DOM operations
            for (let i = 0; i < 50; i++) {
                operations.push(() => {
                    const div = document.createElement('div');
                    div.textContent = `Test ${i}`;
                    return div;
                });
            }
            
            const startTime = performance.now();
            
            algorithmOptimizer.batchDOMOperations('test-batch', operations);
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            // Batched operations should be efficient
            expect(duration).toBeLessThan(100); // Less than 100ms
        });

        test('should optimize animation sequences', () => {
            const animations = [
                { element: 'tile-0-0', type: 'swap', duration: 300 },
                { element: 'tile-0-1', type: 'match', duration: 200 },
                { element: 'tile-1-0', type: 'drop', duration: 400 },
                { element: 'tile-1-1', type: 'swap', duration: 300 }
            ];
            
            const optimizedAnimations = algorithmOptimizer.optimizeAnimationSequence(animations);
            
            expect(optimizedAnimations).toHaveProperty('parallel');
            expect(optimizedAnimations).toHaveProperty('sequential');
            expect(Array.isArray(optimizedAnimations.parallel)).toBe(true);
            expect(Array.isArray(optimizedAnimations.sequential)).toBe(true);
        });
    });

    describe('Memory Management', () => {
        test('should not create memory leaks during extended gameplay', () => {
            const initialMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
            
            // Simulate extended gameplay
            for (let i = 0; i < 100; i++) {
                gameController.startGame();
                gameView.renderGrid(gameModel.grid);
                gameModel.addScore(100);
                
                // Simulate some moves
                gameController.handleTileClick({ row: 0, col: 0 });
                gameController.handleTileClick({ row: 0, col: 1 });
                
                // Force cleanup
                if (global.gc) {
                    global.gc();
                }
            }
            
            const finalMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
            
            if (performance.memory) {
                const memoryGrowth = finalMemory - initialMemory;
                // Memory growth should be reasonable
                expect(memoryGrowth).toBeLessThan(50 * 1024 * 1024); // Less than 50MB
            }
        });

        test('should clean up event listeners properly', () => {
            let callbackCount = 0;
            const callback = () => callbackCount++;
            
            // Add event listeners
            gameModel.on('test-event', callback);
            gameView.on('test-event', callback);
            
            // Trigger events
            gameModel.emit('test-event');
            gameView.emit('test-event');
            expect(callbackCount).toBe(2);
            
            // Remove listeners
            gameModel.off('test-event', callback);
            gameView.off('test-event', callback);
            
            // Trigger events again
            gameModel.emit('test-event');
            gameView.emit('test-event');
            expect(callbackCount).toBe(2); // Should not increase
        });

        test('should handle cache size limits', () => {
            const cache = algorithmOptimizer.cache;
            
            // Fill cache beyond limit
            for (let i = 0; i < 1500; i++) {
                cache.set(`key-${i}`, `value-${i}`);
            }
            
            // Cache should be limited in size
            expect(cache.size).toBeLessThanOrEqual(1000);
        });
    });

    describe('Performance Monitoring', () => {
        test('should track frame rate accurately', (done) => {
            performanceMonitor.startMonitoring();
            
            // Wait for some frames to be recorded
            setTimeout(() => {
                const stats = performanceMonitor.getStatistics();
                
                expect(stats.frameRate.current).toBeGreaterThan(0);
                expect(stats.frameRate.average).toBeGreaterThan(0);
                
                performanceMonitor.stopMonitoring();
                done();
            }, 100);
        });

        test('should measure operation performance', () => {
            const operationResult = performanceMonitor.measureOperation('test-operation', () => {
                // Simulate some work
                let sum = 0;
                for (let i = 0; i < 1000; i++) {
                    sum += i;
                }
                return sum;
            });
            
            expect(operationResult).toBe(499500); // Sum of 0 to 999
            
            const stats = performanceMonitor.getStatistics();
            expect(stats.operations['test-operation']).toBeDefined();
            expect(stats.operations['test-operation'].count).toBe(1);
        });

        test('should detect performance issues', (done) => {
            let performanceIssueDetected = false;
            
            // Listen for performance issues
            window.addEventListener('performance-issue', (event) => {
                performanceIssueDetected = true;
                expect(event.detail.type).toBeDefined();
                expect(event.detail.severity).toBeDefined();
            });
            
            // Simulate slow operation
            performanceMonitor.measureOperation('slow-operation', () => {
                const start = Date.now();
                while (Date.now() - start < 50) {
                    // Busy wait to simulate slow operation
                }
            });
            
            // Check if issue was detected
            setTimeout(() => {
                expect(performanceIssueDetected).toBe(true);
                done();
            }, 100);
        });

        test('should generate performance reports', () => {
            // Perform some operations to generate data
            performanceMonitor.measureOperation('test-op-1', () => Math.random());
            performanceMonitor.measureOperation('test-op-2', () => Math.random());
            
            const report = performanceMonitor.generateReport();
            
            expect(report).toHaveProperty('timestamp');
            expect(report).toHaveProperty('summary');
            expect(report).toHaveProperty('details');
            expect(report).toHaveProperty('recommendations');
            
            expect(report.summary.healthy).toBeDefined();
            expect(Array.isArray(report.recommendations)).toBe(true);
        });
    });

    describe('Incremental Validation', () => {
        test('should validate grid incrementally', () => {
            const validator = algorithmOptimizer.createIncrementalValidator(gameModel.grid);
            
            expect(validator).toBeDefined();
            expect(typeof validator.markDirty).toBe('function');
            expect(typeof validator.validateIncremental).toBe('function');
            
            // Mark some regions as dirty
            validator.markDirty(2, 3);
            validator.markDirty(5, 6);
            
            // Validate incrementally
            const errors = validator.validateIncremental(gameModel.grid);
            expect(Array.isArray(errors)).toBe(true);
        });

        test('should detect grid corruption', () => {
            const validator = algorithmOptimizer.createIncrementalValidator(gameModel.grid);
            
            // Corrupt the grid
            gameModel.grid[0][0] = 'invalid-tile-type';
            validator.markDirty(0, 0);
            
            const errors = validator.validateIncremental(gameModel.grid);
            
            expect(errors.length).toBeGreaterThan(0);
            expect(errors[0].type).toBe('invalid-tile-type');
        });
    });

    describe('Performance Thresholds', () => {
        test('should maintain 60fps target', (done) => {
            performanceMonitor.startMonitoring();
            
            // Simulate game loop
            let frameCount = 0;
            const maxFrames = 60;
            
            const gameLoop = () => {
                if (frameCount < maxFrames) {
                    // Simulate game operations
                    gameView.renderGrid(gameModel.grid);
                    gameModel.addScore(1);
                    
                    frameCount++;
                    requestAnimationFrame(gameLoop);
                } else {
                    const stats = performanceMonitor.getStatistics();
                    
                    // Should maintain reasonable frame rate
                    expect(stats.frameRate.average).toBeGreaterThan(30);
                    
                    performanceMonitor.stopMonitoring();
                    done();
                }
            };
            
            requestAnimationFrame(gameLoop);
        });

        test('should complete operations within time limits', () => {
            const timeLimit = 16.67; // 60fps = 16.67ms per frame
            
            const duration = performanceMonitor.measureOperation('time-critical-op', () => {
                // Simulate typical game operation
                const matches = matchEngine.findAllMatches(gameModel.grid);
                gameView.renderGrid(gameModel.grid);
                return matches;
            });
            
            // Operation should complete within frame budget
            expect(duration).toBeLessThan(timeLimit);
        });
    });

    describe('Optimization Statistics', () => {
        test('should track optimization effectiveness', () => {
            // Perform operations with optimization
            algorithmOptimizer.setOptimizationEnabled(true);
            
            const memoizedFn = algorithmOptimizer.memoize((x) => x * 2);
            memoizedFn(5);
            memoizedFn(5); // Should hit cache
            
            const stats = algorithmOptimizer.getOptimizationStats();
            
            expect(stats.optimizationEnabled).toBe(true);
            expect(stats.cacheSize).toBeGreaterThan(0);
            expect(stats.memoizedFunctions).toBeGreaterThan(0);
        });

        test('should provide performance recommendations', () => {
            // Generate some performance data
            performanceMonitor.measureOperation('slow-op', () => {
                const start = Date.now();
                while (Date.now() - start < 30) {
                    // Simulate slow operation
                }
            });
            
            const report = performanceMonitor.generateReport();
            const recommendations = report.recommendations;
            
            expect(Array.isArray(recommendations)).toBe(true);
            
            // Should have recommendations for slow operations
            const slowOpRecommendation = recommendations.find(r => 
                r.type === 'operation' && r.message.includes('slow-op')
            );
            expect(slowOpRecommendation).toBeDefined();
        });
    });
});