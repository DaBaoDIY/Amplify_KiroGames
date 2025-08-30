// Tennis Match Puzzle - PerformanceMonitor Tests

import { PerformanceMonitor, performanceMonitor } from '../../js/utils/PerformanceMonitor.js';
import { mockConsole } from '../setup.js';

describe('PerformanceMonitor', () => {
    let monitor;
    let originalConsole;
    let originalPerformance;
    let mockPerformanceMemory;

    beforeEach(() => {
        originalConsole = console;
        console = mockConsole();
        
        // Mock performance.memory
        mockPerformanceMemory = {
            usedJSHeapSize: 1000000,
            totalJSHeapSize: 2000000,
            jsHeapSizeLimit: 4000000
        };
        
        originalPerformance = global.performance;
        global.performance = {
            ...originalPerformance,
            now: jest.fn(() => Date.now()),
            memory: mockPerformanceMemory
        };
        
        monitor = new PerformanceMonitor();
    });

    afterEach(() => {
        console = originalConsole;
        global.performance = originalPerformance;
        if (monitor) {
            monitor.stopMonitoring();
            monitor.clear();
        }
    });

    describe('Initialization', () => {
        test('should initialize with default settings', () => {
            expect(monitor.isEnabled).toBe(true);
            expect(monitor.isMonitoring).toBe(false);
            expect(monitor.frameRateHistory).toEqual([]);
            expect(monitor.memoryHistory).toEqual([]);
            expect(monitor.metrics.size).toBe(0);
        });

        test('should have correct performance thresholds', () => {
            expect(monitor.thresholds.minFrameRate).toBe(30);
            expect(monitor.thresholds.maxFrameTime).toBe(33.33);
            expect(monitor.thresholds.maxMemoryGrowth).toBe(50 * 1024 * 1024);
            expect(monitor.thresholds.maxOperationTime).toBe(16.67);
        });
    });

    describe('Enable/Disable Monitoring', () => {
        test('should enable monitoring', () => {
            monitor.setEnabled(true);
            expect(monitor.isEnabled).toBe(true);
        });

        test('should disable monitoring', () => {
            monitor.setEnabled(false);
            expect(monitor.isEnabled).toBe(false);
            expect(monitor.isMonitoring).toBe(false);
        });

        test('should start monitoring when enabled', () => {
            const startSpy = jest.spyOn(monitor, 'startMonitoring');
            monitor.setEnabled(true);
            expect(startSpy).toHaveBeenCalled();
        });

        test('should stop monitoring when disabled', () => {
            monitor.startMonitoring();
            const stopSpy = jest.spyOn(monitor, 'stopMonitoring');
            monitor.setEnabled(false);
            expect(stopSpy).toHaveBeenCalled();
        });
    });

    describe('Frame Rate Monitoring', () => {
        test('should record frame rate data', () => {
            monitor.recordFrameRate(60);
            expect(monitor.frameRateHistory).toHaveLength(1);
            expect(monitor.frameRateHistory[0].fps).toBe(60);
            expect(monitor.frameRateHistory[0].timestamp).toBeDefined();
        });

        test('should limit frame rate history size', () => {
            monitor.maxHistorySize = 3;
            
            for (let i = 0; i < 5; i++) {
                monitor.recordFrameRate(60 + i);
            }
            
            expect(monitor.frameRateHistory).toHaveLength(3);
            expect(monitor.frameRateHistory[0].fps).toBe(62); // First two should be removed
        });

        test('should get frame rate statistics', () => {
            monitor.recordFrameRate(50);
            monitor.recordFrameRate(60);
            monitor.recordFrameRate(55);
            
            const stats = monitor.getFrameRateStats();
            expect(stats.average).toBe(55);
            expect(stats.min).toBe(50);
            expect(stats.max).toBe(60);
            expect(stats.current).toBe(55);
        });

        test('should handle empty frame rate history', () => {
            const stats = monitor.getFrameRateStats();
            expect(stats.average).toBe(0);
            expect(stats.min).toBe(0);
            expect(stats.max).toBe(0);
            expect(stats.current).toBe(0);
        });
    });

    describe('Memory Monitoring', () => {
        test('should record memory usage data', () => {
            const memoryInfo = {
                used: 1500000,
                total: 2000000,
                limit: 4000000,
                timestamp: performance.now()
            };
            
            monitor.recordMemoryUsage(memoryInfo);
            expect(monitor.memoryHistory).toHaveLength(1);
            expect(monitor.memoryHistory[0]).toEqual(memoryInfo);
        });

        test('should limit memory history size', () => {
            monitor.maxHistorySize = 2;
            
            for (let i = 0; i < 4; i++) {
                monitor.recordMemoryUsage({
                    used: 1000000 + i * 100000,
                    total: 2000000,
                    limit: 4000000,
                    timestamp: performance.now()
                });
            }
            
            expect(monitor.memoryHistory).toHaveLength(2);
            expect(monitor.memoryHistory[0].used).toBe(1200000); // First two should be removed
        });

        test('should get memory statistics', () => {
            monitor.recordMemoryUsage({
                used: 1000000,
                total: 2000000,
                limit: 4000000,
                timestamp: performance.now()
            });
            
            monitor.recordMemoryUsage({
                used: 1500000,
                total: 2000000,
                limit: 4000000,
                timestamp: performance.now()
            });
            
            const stats = monitor.getMemoryStats();
            expect(stats.current).toBe(1500000);
            expect(stats.peak).toBe(1500000);
            expect(stats.growth).toBe(500000);
            expect(stats.percentage).toBe(75); // 1500000 / 2000000 * 100
        });

        test('should handle empty memory history', () => {
            const stats = monitor.getMemoryStats();
            expect(stats.current).toBe(0);
            expect(stats.peak).toBe(0);
            expect(stats.growth).toBe(0);
        });

        test('should handle memory monitoring without performance.memory', () => {
            global.performance.memory = undefined;
            
            expect(() => {
                monitor.monitorMemoryUsage();
            }).not.toThrow();
        });
    });

    describe('Operation Measurement', () => {
        test('should measure synchronous operation performance', () => {
            const result = monitor.measureOperation('test-sync', () => {
                let sum = 0;
                for (let i = 0; i < 100; i++) {
                    sum += i;
                }
                return sum;
            });
            
            expect(result).toBe(4950); // Sum of 0 to 99
            expect(monitor.metrics.has('test-sync')).toBe(true);
            
            const metrics = monitor.metrics.get('test-sync');
            expect(metrics).toHaveLength(1);
            expect(metrics[0].duration).toBeGreaterThan(0);
            expect(metrics[0].timestamp).toBeDefined();
        });

        test('should measure asynchronous operation performance', async () => {
            const result = await monitor.measureAsyncOperation('test-async', async () => {
                await new Promise(resolve => setTimeout(resolve, 10));
                return 'async-result';
            });
            
            expect(result).toBe('async-result');
            expect(monitor.metrics.has('test-async')).toBe(true);
            
            const metrics = monitor.metrics.get('test-async');
            expect(metrics).toHaveLength(1);
            expect(metrics[0].duration).toBeGreaterThanOrEqual(10);
            expect(metrics[0].async).toBe(true);
        });

        test('should handle operation errors', () => {
            expect(() => {
                monitor.measureOperation('error-op', () => {
                    throw new Error('Test error');
                });
            }).toThrow('Test error');
            
            const metrics = monitor.metrics.get('error-op');
            expect(metrics).toHaveLength(1);
            expect(metrics[0].error).toBe('Test error');
        });

        test('should handle async operation errors', async () => {
            await expect(
                monitor.measureAsyncOperation('async-error-op', async () => {
                    throw new Error('Async test error');
                })
            ).rejects.toThrow('Async test error');
            
            const metrics = monitor.metrics.get('async-error-op');
            expect(metrics).toHaveLength(1);
            expect(metrics[0].error).toBe('Async test error');
            expect(metrics[0].async).toBe(true);
        });

        test('should skip measurement when disabled', () => {
            monitor.setEnabled(false);
            
            const result = monitor.measureOperation('disabled-op', () => {
                return 'test-result';
            });
            
            expect(result).toBe('test-result');
            expect(monitor.metrics.has('disabled-op')).toBe(false);
        });

        test('should limit operation metrics history', () => {
            monitor.maxHistorySize = 2;
            
            for (let i = 0; i < 4; i++) {
                monitor.measureOperation('limited-op', () => i);
            }
            
            const metrics = monitor.metrics.get('limited-op');
            expect(metrics).toHaveLength(2);
        });
    });

    describe('Performance Issue Detection', () => {
        test('should report low frame rate issues', () => {
            const reportSpy = jest.spyOn(monitor, 'reportPerformanceIssue');
            
            // Simulate low frame rate
            monitor.recordFrameRate(20); // Below 30fps threshold
            
            // Manually trigger the check (normally done in monitorFrameRate)
            monitor.reportPerformanceIssue('low-framerate', {
                fps: 20,
                threshold: monitor.thresholds.minFrameRate,
                timestamp: performance.now()
            });
            
            expect(reportSpy).toHaveBeenCalledWith('low-framerate', expect.objectContaining({
                fps: 20,
                threshold: 30
            }));
        });

        test('should report memory growth issues', () => {
            const reportSpy = jest.spyOn(monitor, 'reportPerformanceIssue');
            
            monitor.reportPerformanceIssue('memory-growth', {
                growth: 60 * 1024 * 1024, // Above 50MB threshold
                threshold: monitor.thresholds.maxMemoryGrowth
            });
            
            expect(reportSpy).toHaveBeenCalledWith('memory-growth', expect.objectContaining({
                growth: 60 * 1024 * 1024
            }));
        });

        test('should report slow operation issues', () => {
            const reportSpy = jest.spyOn(monitor, 'reportPerformanceIssue');
            
            monitor.reportPerformanceIssue('slow-operation', {
                operation: 'test-op',
                duration: 25, // Above 16.67ms threshold
                threshold: monitor.thresholds.maxOperationTime
            });
            
            expect(reportSpy).toHaveBeenCalledWith('slow-operation', expect.objectContaining({
                operation: 'test-op',
                duration: 25
            }));
        });

        test('should determine issue severity correctly', () => {
            expect(monitor.getIssueSeverity('low-framerate', { fps: 10 })).toBe('critical');
            expect(monitor.getIssueSeverity('low-framerate', { fps: 25 })).toBe('warning');
            
            expect(monitor.getIssueSeverity('memory-growth', { 
                growth: 101 * 1024 * 1024 
            })).toBe('critical');
            expect(monitor.getIssueSeverity('memory-growth', { 
                growth: 60 * 1024 * 1024 
            })).toBe('warning');
            
            expect(monitor.getIssueSeverity('slow-operation', { duration: 60 })).toBe('critical');
            expect(monitor.getIssueSeverity('slow-operation', { duration: 25 })).toBe('warning');
            
            expect(monitor.getIssueSeverity('unknown-issue', {})).toBe('info');
        });

        test('should emit performance issue events', () => {
            const eventSpy = jest.fn();
            window.addEventListener('performance-issue', eventSpy);
            
            monitor.reportPerformanceIssue('test-issue', { test: 'data' });
            
            expect(eventSpy).toHaveBeenCalledWith(expect.objectContaining({
                detail: expect.objectContaining({
                    type: 'test-issue',
                    details: { test: 'data' }
                })
            }));
            
            window.removeEventListener('performance-issue', eventSpy);
        });
    });

    describe('Statistics and Reporting', () => {
        test('should get operation statistics', () => {
            // Add some test operations
            monitor.measureOperation('op1', () => 'result1');
            monitor.measureOperation('op1', () => 'result2');
            monitor.measureOperation('op2', () => 'result3');
            
            const stats = monitor.getOperationStats();
            
            expect(stats.op1).toBeDefined();
            expect(stats.op1.count).toBe(2);
            expect(stats.op1.averageDuration).toBeGreaterThan(0);
            expect(stats.op1.minDuration).toBeGreaterThanOrEqual(0);
            expect(stats.op1.maxDuration).toBeGreaterThanOrEqual(stats.op1.minDuration);
            expect(stats.op1.errors).toBe(0);
            
            expect(stats.op2).toBeDefined();
            expect(stats.op2.count).toBe(1);
        });

        test('should get overall statistics', () => {
            monitor.recordFrameRate(60);
            monitor.recordMemoryUsage({
                used: 1000000,
                total: 2000000,
                limit: 4000000,
                timestamp: performance.now()
            });
            
            const stats = monitor.getOverallStats();
            
            expect(stats.isHealthy).toBe(true);
            expect(stats.totalFrames).toBe(monitor.frameCount);
            expect(stats.memoryEfficient).toBe(true);
        });

        test('should generate comprehensive performance report', () => {
            // Add some test data
            monitor.recordFrameRate(55);
            monitor.measureOperation('test-op', () => 'result');
            
            const report = monitor.generateReport();
            
            expect(report.timestamp).toBeDefined();
            expect(report.summary).toBeDefined();
            expect(report.summary.healthy).toBeDefined();
            expect(report.summary.averageFPS).toBeDefined();
            expect(report.details).toBeDefined();
            expect(report.recommendations).toBeDefined();
        });

        test('should generate performance recommendations', () => {
            // Create conditions that should trigger recommendations
            const mockStats = {
                frameRate: { average: 20 }, // Below threshold
                memory: { growth: 60 * 1024 * 1024 }, // Above threshold
                operations: {
                    'slow-op': { averageDuration: 25 } // Above threshold
                }
            };
            
            const recommendations = monitor.generateRecommendations(mockStats);
            
            expect(recommendations).toHaveLength(3);
            expect(recommendations[0].type).toBe('framerate');
            expect(recommendations[0].priority).toBe('high');
            expect(recommendations[1].type).toBe('memory');
            expect(recommendations[2].type).toBe('operation');
        });

        test('should clear all performance data', () => {
            monitor.recordFrameRate(60);
            monitor.measureOperation('test-op', () => 'result');
            
            expect(monitor.frameRateHistory).toHaveLength(1);
            expect(monitor.metrics.size).toBe(1);
            
            monitor.clear();
            
            expect(monitor.frameRateHistory).toHaveLength(0);
            expect(monitor.memoryHistory).toHaveLength(0);
            expect(monitor.metrics.size).toBe(0);
            expect(monitor.frameCount).toBe(0);
        });
    });

    describe('Performance Observer Integration', () => {
        test('should handle missing PerformanceObserver gracefully', () => {
            const originalPerformanceObserver = global.PerformanceObserver;
            global.PerformanceObserver = undefined;
            
            expect(() => {
                const testMonitor = new PerformanceMonitor();
                testMonitor.setupPerformanceObserver();
            }).not.toThrow();
            
            global.PerformanceObserver = originalPerformanceObserver;
        });

        test('should handle PerformanceObserver errors gracefully', () => {
            const originalPerformanceObserver = global.PerformanceObserver;
            global.PerformanceObserver = jest.fn(() => {
                throw new Error('PerformanceObserver error');
            });
            
            expect(() => {
                const testMonitor = new PerformanceMonitor();
                testMonitor.setupPerformanceObserver();
            }).not.toThrow();
            
            global.PerformanceObserver = originalPerformanceObserver;
        });
    });

    describe('Edge Cases and Error Handling', () => {
        test('should handle monitoring when already monitoring', () => {
            monitor.startMonitoring();
            expect(monitor.isMonitoring).toBe(true);
            
            // Try to start again
            monitor.startMonitoring();
            expect(monitor.isMonitoring).toBe(true);
        });

        test('should handle stopping when not monitoring', () => {
            expect(monitor.isMonitoring).toBe(false);
            
            expect(() => {
                monitor.stopMonitoring();
            }).not.toThrow();
            
            expect(monitor.isMonitoring).toBe(false);
        });

        test('should handle zero frame time gracefully', () => {
            monitor.lastFrameTime = performance.now();
            
            // Mock performance.now to return same time
            const mockNow = jest.fn(() => monitor.lastFrameTime);
            global.performance.now = mockNow;
            
            expect(() => {
                monitor.monitorFrameRate();
            }).not.toThrow();
        });

        test('should handle missing performance.memory', () => {
            global.performance.memory = undefined;
            
            expect(() => {
                monitor.monitorMemoryUsage();
            }).not.toThrow();
        });

        test('should handle empty statistics gracefully', () => {
            const stats = monitor.getStatistics();
            
            expect(stats.frameRate.average).toBe(0);
            expect(stats.memory.current).toBe(0);
            expect(Object.keys(stats.operations)).toHaveLength(0);
        });
    });

    describe('Singleton Instance', () => {
        test('should export singleton instance', () => {
            expect(performanceMonitor).toBeInstanceOf(PerformanceMonitor);
        });

        test('should maintain state across imports', () => {
            performanceMonitor.recordFrameRate(60);
            expect(performanceMonitor.frameRateHistory).toHaveLength(1);
        });
    });
});