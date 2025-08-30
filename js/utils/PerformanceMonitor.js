// Tennis Match Puzzle - Performance Monitoring System

/**
 * Performance monitoring utility for tracking game performance metrics
 */
export class PerformanceMonitor {
    constructor() {
        this.metrics = new Map();
        this.isEnabled = true;
        this.frameRateHistory = [];
        this.memoryHistory = [];
        this.maxHistorySize = 100;
        this.lastFrameTime = performance.now();
        this.frameCount = 0;
        this.isMonitoring = false;
        
        // Performance thresholds
        this.thresholds = {
            minFrameRate: 30,
            maxFrameTime: 33.33, // 30fps = 33.33ms per frame
            maxMemoryGrowth: 50 * 1024 * 1024, // 50MB
            maxOperationTime: 16.67 // 60fps = 16.67ms per frame
        };
        
        this.setupPerformanceObserver();
    }

    /**
     * Enable or disable performance monitoring
     */
    setEnabled(enabled) {
        this.isEnabled = enabled;
        if (enabled && !this.isMonitoring) {
            this.startMonitoring();
        } else if (!enabled && this.isMonitoring) {
            this.stopMonitoring();
        }
    }

    /**
     * Start performance monitoring
     */
    startMonitoring() {
        if (!this.isEnabled || this.isMonitoring) return;
        
        this.isMonitoring = true;
        this.lastFrameTime = performance.now();
        this.frameCount = 0;
        
        // Start frame rate monitoring
        this.monitorFrameRate();
        
        // Start memory monitoring
        this.monitorMemoryUsage();
        
        console.log('Performance monitoring started');
    }

    /**
     * Stop performance monitoring
     */
    stopMonitoring() {
        this.isMonitoring = false;
        console.log('Performance monitoring stopped');
    }

    /**
     * Monitor frame rate
     */
    monitorFrameRate() {
        if (!this.isMonitoring) return;
        
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        
        if (deltaTime > 0) {
            const fps = 1000 / deltaTime;
            this.recordFrameRate(fps);
            
            // Check for performance issues
            if (fps < this.thresholds.minFrameRate) {
                this.reportPerformanceIssue('low-framerate', {
                    fps,
                    threshold: this.thresholds.minFrameRate,
                    timestamp: currentTime
                });
            }
        }
        
        this.lastFrameTime = currentTime;
        this.frameCount++;
        
        // Continue monitoring
        requestAnimationFrame(() => this.monitorFrameRate());
    }

    /**
     * Monitor memory usage
     */
    monitorMemoryUsage() {
        if (!this.isMonitoring || !performance.memory) return;
        
        const memoryInfo = {
            used: performance.memory.usedJSHeapSize,
            total: performance.memory.totalJSHeapSize,
            limit: performance.memory.jsHeapSizeLimit,
            timestamp: performance.now()
        };
        
        this.recordMemoryUsage(memoryInfo);
        
        // Check for memory issues
        if (this.memoryHistory.length > 1) {
            const previous = this.memoryHistory[this.memoryHistory.length - 2];
            const growth = memoryInfo.used - previous.used;
            
            if (growth > this.thresholds.maxMemoryGrowth) {
                this.reportPerformanceIssue('memory-growth', {
                    growth,
                    threshold: this.thresholds.maxMemoryGrowth,
                    current: memoryInfo.used,
                    previous: previous.used
                });
            }
        }
        
        // Continue monitoring every 5 seconds
        setTimeout(() => this.monitorMemoryUsage(), 5000);
    }

    /**
     * Record frame rate data
     */
    recordFrameRate(fps) {
        this.frameRateHistory.push({
            fps,
            timestamp: performance.now()
        });
        
        // Limit history size
        if (this.frameRateHistory.length > this.maxHistorySize) {
            this.frameRateHistory.shift();
        }
    }

    /**
     * Record memory usage data
     */
    recordMemoryUsage(memoryInfo) {
        this.memoryHistory.push(memoryInfo);
        
        // Limit history size
        if (this.memoryHistory.length > this.maxHistorySize) {
            this.memoryHistory.shift();
        }
    }

    /**
     * Measure operation performance
     */
    measureOperation(name, operation) {
        if (!this.isEnabled) {
            return operation();
        }
        
        const startTime = performance.now();
        const startMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
        
        try {
            const result = operation();
            
            const endTime = performance.now();
            const endMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
            
            const metrics = {
                duration: endTime - startTime,
                memoryDelta: endMemory - startMemory,
                timestamp: startTime
            };
            
            this.recordOperationMetrics(name, metrics);
            
            // Check for performance issues
            if (metrics.duration > this.thresholds.maxOperationTime) {
                this.reportPerformanceIssue('slow-operation', {
                    operation: name,
                    duration: metrics.duration,
                    threshold: this.thresholds.maxOperationTime
                });
            }
            
            return result;
        } catch (error) {
            const endTime = performance.now();
            this.recordOperationMetrics(name, {
                duration: endTime - startTime,
                error: error.message,
                timestamp: startTime
            });
            throw error;
        }
    }

    /**
     * Measure async operation performance
     */
    async measureAsyncOperation(name, operation) {
        if (!this.isEnabled) {
            return await operation();
        }
        
        const startTime = performance.now();
        const startMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
        
        try {
            const result = await operation();
            
            const endTime = performance.now();
            const endMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
            
            const metrics = {
                duration: endTime - startTime,
                memoryDelta: endMemory - startMemory,
                timestamp: startTime,
                async: true
            };
            
            this.recordOperationMetrics(name, metrics);
            
            return result;
        } catch (error) {
            const endTime = performance.now();
            this.recordOperationMetrics(name, {
                duration: endTime - startTime,
                error: error.message,
                timestamp: startTime,
                async: true
            });
            throw error;
        }
    }

    /**
     * Record operation metrics
     */
    recordOperationMetrics(name, metrics) {
        if (!this.metrics.has(name)) {
            this.metrics.set(name, []);
        }
        
        const operationMetrics = this.metrics.get(name);
        operationMetrics.push(metrics);
        
        // Limit history size per operation
        if (operationMetrics.length > this.maxHistorySize) {
            operationMetrics.shift();
        }
    }

    /**
     * Get performance statistics
     */
    getStatistics() {
        const stats = {
            frameRate: this.getFrameRateStats(),
            memory: this.getMemoryStats(),
            operations: this.getOperationStats(),
            overall: this.getOverallStats()
        };
        
        return stats;
    }

    /**
     * Get frame rate statistics
     */
    getFrameRateStats() {
        if (this.frameRateHistory.length === 0) {
            return { average: 0, min: 0, max: 0, current: 0 };
        }
        
        const fps = this.frameRateHistory.map(entry => entry.fps);
        const current = fps[fps.length - 1];
        const average = fps.reduce((a, b) => a + b, 0) / fps.length;
        const min = Math.min(...fps);
        const max = Math.max(...fps);
        
        return { average, min, max, current };
    }

    /**
     * Get memory usage statistics
     */
    getMemoryStats() {
        if (this.memoryHistory.length === 0) {
            return { current: 0, peak: 0, growth: 0 };
        }
        
        const current = this.memoryHistory[this.memoryHistory.length - 1];
        const peak = Math.max(...this.memoryHistory.map(entry => entry.used));
        const initial = this.memoryHistory[0];
        const growth = current.used - initial.used;
        
        return {
            current: current.used,
            peak,
            growth,
            percentage: current.total > 0 ? (current.used / current.total) * 100 : 0
        };
    }

    /**
     * Get operation statistics
     */
    getOperationStats() {
        const operationStats = {};
        
        for (const [name, metrics] of this.metrics.entries()) {
            const durations = metrics.map(m => m.duration);
            const memoryDeltas = metrics.map(m => m.memoryDelta || 0);
            
            operationStats[name] = {
                count: metrics.length,
                averageDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
                minDuration: Math.min(...durations),
                maxDuration: Math.max(...durations),
                totalMemoryDelta: memoryDeltas.reduce((a, b) => a + b, 0),
                errors: metrics.filter(m => m.error).length
            };
        }
        
        return operationStats;
    }

    /**
     * Get overall performance statistics
     */
    getOverallStats() {
        const frameStats = this.getFrameRateStats();
        const memoryStats = this.getMemoryStats();
        
        return {
            isHealthy: frameStats.average >= this.thresholds.minFrameRate,
            uptime: this.isMonitoring ? performance.now() - this.frameRateHistory[0]?.timestamp : 0,
            totalFrames: this.frameCount,
            memoryEfficient: memoryStats.growth < this.thresholds.maxMemoryGrowth
        };
    }

    /**
     * Report performance issue
     */
    reportPerformanceIssue(type, details) {
        const issue = {
            type,
            details,
            timestamp: performance.now(),
            severity: this.getIssueSeverity(type, details)
        };
        
        console.warn('Performance issue detected:', issue);
        
        // Emit event for external handling
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('performance-issue', {
                detail: issue
            }));
        }
    }

    /**
     * Get issue severity level
     */
    getIssueSeverity(type, details) {
        switch (type) {
            case 'low-framerate':
                return details.fps < 15 ? 'critical' : 'warning';
            case 'memory-growth':
                return details.growth > this.thresholds.maxMemoryGrowth * 2 ? 'critical' : 'warning';
            case 'slow-operation':
                return details.duration > this.thresholds.maxOperationTime * 3 ? 'critical' : 'warning';
            default:
                return 'info';
        }
    }

    /**
     * Setup Performance Observer for additional metrics
     */
    setupPerformanceObserver() {
        if (typeof PerformanceObserver === 'undefined') return;
        
        try {
            // Observe long tasks
            const longTaskObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.duration > 50) { // Tasks longer than 50ms
                        this.reportPerformanceIssue('long-task', {
                            duration: entry.duration,
                            startTime: entry.startTime,
                            name: entry.name
                        });
                    }
                }
            });
            
            longTaskObserver.observe({ entryTypes: ['longtask'] });
            
            // Observe layout shifts
            const layoutShiftObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.value > 0.1) { // Significant layout shift
                        this.reportPerformanceIssue('layout-shift', {
                            value: entry.value,
                            startTime: entry.startTime
                        });
                    }
                }
            });
            
            layoutShiftObserver.observe({ entryTypes: ['layout-shift'] });
            
        } catch (error) {
            console.warn('Performance Observer not fully supported:', error);
        }
    }

    /**
     * Generate performance report
     */
    generateReport() {
        const stats = this.getStatistics();
        const timestamp = new Date().toISOString();
        
        const report = {
            timestamp,
            summary: {
                healthy: stats.overall.isHealthy,
                uptime: stats.overall.uptime,
                averageFPS: stats.frameRate.average,
                memoryUsage: stats.memory.current,
                memoryGrowth: stats.memory.growth
            },
            details: stats,
            recommendations: this.generateRecommendations(stats)
        };
        
        return report;
    }

    /**
     * Generate performance recommendations
     */
    generateRecommendations(stats) {
        const recommendations = [];
        
        if (stats.frameRate.average < this.thresholds.minFrameRate) {
            recommendations.push({
                type: 'framerate',
                message: 'Frame rate is below optimal. Consider reducing visual effects or optimizing rendering.',
                priority: 'high'
            });
        }
        
        if (stats.memory.growth > this.thresholds.maxMemoryGrowth) {
            recommendations.push({
                type: 'memory',
                message: 'Memory usage is growing. Check for memory leaks and optimize object creation.',
                priority: 'medium'
            });
        }
        
        // Check for slow operations
        for (const [name, opStats] of Object.entries(stats.operations)) {
            if (opStats.averageDuration > this.thresholds.maxOperationTime) {
                recommendations.push({
                    type: 'operation',
                    message: `Operation "${name}" is slow (${opStats.averageDuration.toFixed(2)}ms average). Consider optimization.`,
                    priority: 'medium'
                });
            }
        }
        
        return recommendations;
    }

    /**
     * Clear all performance data
     */
    clear() {
        this.metrics.clear();
        this.frameRateHistory = [];
        this.memoryHistory = [];
        this.frameCount = 0;
        console.log('Performance data cleared');
    }
}

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();