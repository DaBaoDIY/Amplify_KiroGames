#!/usr/bin/env node

// Tennis Match Puzzle - Comprehensive Test Runner
// This script runs all tests including the new comprehensive testing and performance optimization tests

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🎾 Tennis Match Puzzle - Comprehensive Test Suite');
console.log('================================================\n');

// Test categories and their descriptions
const testCategories = {
    'Unit Tests': {
        pattern: 'tests/{models,views,controllers,utils}/**/*.test.js',
        description: 'Core component unit tests'
    },
    'Integration Tests': {
        pattern: 'tests/integration/**/*.test.js',
        description: 'Component integration tests'
    },
    'End-to-End Tests': {
        pattern: 'tests/e2e/**/*.test.js',
        description: 'Complete game flow tests'
    },
    'Performance Tests': {
        pattern: 'tests/performance/**/*.test.js',
        description: 'Performance optimization tests'
    },
    'Compatibility Tests': {
        pattern: 'tests/compatibility/**/*.test.js',
        description: 'Browser compatibility tests'
    },
    'Error Handling Tests': {
        pattern: 'tests/error-handling/**/*.test.js',
        description: 'Error recovery and handling tests'
    },
    'CSS Tests': {
        pattern: 'tests/css/**/*.test.js',
        description: 'CSS and styling tests'
    }
};

// Performance thresholds
const performanceThresholds = {
    maxTestDuration: 30000, // 30 seconds per test suite
    maxMemoryUsage: 512 * 1024 * 1024, // 512MB
    minCoverage: 80 // 80% code coverage
};

// Test execution options
const testOptions = {
    verbose: process.argv.includes('--verbose'),
    coverage: process.argv.includes('--coverage'),
    watch: process.argv.includes('--watch'),
    bail: process.argv.includes('--bail'),
    performance: process.argv.includes('--performance'),
    compatibility: process.argv.includes('--compatibility'),
    errorHandling: process.argv.includes('--error-handling')
};

/**
 * Run a specific test category
 */
async function runTestCategory(categoryName, config) {
    console.log(`\n📋 Running ${categoryName}...`);
    console.log(`   ${config.description}`);
    console.log(`   Pattern: ${config.pattern}\n`);
    
    const startTime = Date.now();
    const startMemory = process.memoryUsage().heapUsed;
    
    try {
        let jestCommand = `npx jest "${config.pattern}"`;
        
        // Add options
        if (testOptions.verbose) {
            jestCommand += ' --verbose';
        }
        
        if (testOptions.coverage) {
            jestCommand += ' --coverage --coverageDirectory=coverage/' + categoryName.toLowerCase().replace(/\s+/g, '-');
        }
        
        if (testOptions.bail) {
            jestCommand += ' --bail';
        }
        
        // Add performance monitoring for performance tests
        if (categoryName === 'Performance Tests') {
            jestCommand += ' --detectOpenHandles --forceExit';
        }
        
        // Execute tests
        const output = execSync(jestCommand, { 
            encoding: 'utf8',
            stdio: testOptions.verbose ? 'inherit' : 'pipe'
        });
        
        const endTime = Date.now();
        const endMemory = process.memoryUsage().heapUsed;
        const duration = endTime - startTime;
        const memoryUsed = endMemory - startMemory;
        
        console.log(`✅ ${categoryName} completed successfully`);
        console.log(`   Duration: ${duration}ms`);
        console.log(`   Memory used: ${(memoryUsed / 1024 / 1024).toFixed(2)}MB`);
        
        // Check performance thresholds
        if (duration > performanceThresholds.maxTestDuration) {
            console.warn(`⚠️  Test duration exceeded threshold (${duration}ms > ${performanceThresholds.maxTestDuration}ms)`);
        }
        
        if (memoryUsed > performanceThresholds.maxMemoryUsage) {
            console.warn(`⚠️  Memory usage exceeded threshold (${(memoryUsed / 1024 / 1024).toFixed(2)}MB > ${(performanceThresholds.maxMemoryUsage / 1024 / 1024).toFixed(2)}MB)`);
        }
        
        return {
            success: true,
            duration,
            memoryUsed,
            output: testOptions.verbose ? '' : output
        };
        
    } catch (error) {
        console.error(`❌ ${categoryName} failed:`);
        console.error(error.stdout || error.message);
        
        return {
            success: false,
            error: error.message,
            output: error.stdout
        };
    }
}

/**
 * Generate test report
 */
function generateTestReport(results) {
    console.log('\n📊 Test Execution Summary');
    console.log('========================\n');
    
    const totalTests = Object.keys(results).length;
    const passedTests = Object.values(results).filter(r => r.success).length;
    const failedTests = totalTests - passedTests;
    
    console.log(`Total test categories: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${failedTests}`);
    console.log(`Success rate: ${((passedTests / totalTests) * 100).toFixed(1)}%\n`);
    
    // Performance summary
    const totalDuration = Object.values(results).reduce((sum, r) => sum + (r.duration || 0), 0);
    const totalMemory = Object.values(results).reduce((sum, r) => sum + (r.memoryUsed || 0), 0);
    
    console.log('Performance Summary:');
    console.log(`Total execution time: ${totalDuration}ms`);
    console.log(`Total memory used: ${(totalMemory / 1024 / 1024).toFixed(2)}MB\n`);
    
    // Detailed results
    console.log('Detailed Results:');
    Object.entries(results).forEach(([category, result]) => {
        const status = result.success ? '✅' : '❌';
        const duration = result.duration ? `${result.duration}ms` : 'N/A';
        const memory = result.memoryUsed ? `${(result.memoryUsed / 1024 / 1024).toFixed(2)}MB` : 'N/A';
        
        console.log(`${status} ${category.padEnd(25)} ${duration.padEnd(10)} ${memory}`);
    });
    
    // Save report to file
    const reportData = {
        timestamp: new Date().toISOString(),
        summary: {
            totalTests,
            passedTests,
            failedTests,
            successRate: (passedTests / totalTests) * 100,
            totalDuration,
            totalMemory
        },
        results,
        thresholds: performanceThresholds
    };
    
    fs.writeFileSync('test-report.json', JSON.stringify(reportData, null, 2));
    console.log('\n📄 Detailed report saved to test-report.json');
}

/**
 * Check test environment
 */
function checkTestEnvironment() {
    console.log('🔍 Checking test environment...\n');
    
    // Check Node.js version
    const nodeVersion = process.version;
    console.log(`Node.js version: ${nodeVersion}`);
    
    // Check if Jest is available
    try {
        execSync('npx jest --version', { stdio: 'pipe' });
        console.log('✅ Jest is available');
    } catch (error) {
        console.error('❌ Jest is not available');
        process.exit(1);
    }
    
    // Check if test files exist
    const testDirs = ['tests/models', 'tests/views', 'tests/controllers', 'tests/utils', 'tests/integration'];
    testDirs.forEach(dir => {
        if (fs.existsSync(dir)) {
            console.log(`✅ ${dir} exists`);
        } else {
            console.warn(`⚠️  ${dir} not found`);
        }
    });
    
    console.log('');
}

/**
 * Main execution function
 */
async function main() {
    try {
        // Check environment
        checkTestEnvironment();
        
        // Determine which tests to run
        let categoriesToRun = { ...testCategories };
        
        if (testOptions.performance) {
            categoriesToRun = { 'Performance Tests': testCategories['Performance Tests'] };
        } else if (testOptions.compatibility) {
            categoriesToRun = { 'Compatibility Tests': testCategories['Compatibility Tests'] };
        } else if (testOptions.errorHandling) {
            categoriesToRun = { 'Error Handling Tests': testCategories['Error Handling Tests'] };
        }
        
        // Run tests
        const results = {};
        
        for (const [categoryName, config] of Object.entries(categoriesToRun)) {
            // Check if test files exist for this category
            const testFiles = execSync(`find ${config.pattern} 2>/dev/null || true`, { encoding: 'utf8' }).trim();
            
            if (!testFiles) {
                console.log(`⚠️  No test files found for ${categoryName}, skipping...`);
                continue;
            }
            
            results[categoryName] = await runTestCategory(categoryName, config);
            
            // Bail on first failure if requested
            if (testOptions.bail && !results[categoryName].success) {
                console.log('\n🛑 Bailing on first failure as requested');
                break;
            }
        }
        
        // Generate report
        generateTestReport(results);
        
        // Exit with appropriate code
        const hasFailures = Object.values(results).some(r => !r.success);
        process.exit(hasFailures ? 1 : 0);
        
    } catch (error) {
        console.error('💥 Test runner failed:', error.message);
        process.exit(1);
    }
}

/**
 * Show usage information
 */
function showUsage() {
    console.log('Usage: node run-comprehensive-tests.js [options]\n');
    console.log('Options:');
    console.log('  --verbose        Show detailed test output');
    console.log('  --coverage       Generate code coverage reports');
    console.log('  --watch          Run tests in watch mode');
    console.log('  --bail           Stop on first test failure');
    console.log('  --performance    Run only performance tests');
    console.log('  --compatibility  Run only compatibility tests');
    console.log('  --error-handling Run only error handling tests');
    console.log('  --help           Show this help message\n');
    console.log('Examples:');
    console.log('  node run-comprehensive-tests.js --verbose --coverage');
    console.log('  node run-comprehensive-tests.js --performance');
    console.log('  node run-comprehensive-tests.js --bail --verbose');
}

// Handle help option
if (process.argv.includes('--help')) {
    showUsage();
    process.exit(0);
}

// Handle watch mode
if (testOptions.watch) {
    console.log('🔄 Running tests in watch mode...');
    execSync('npx jest --watch', { stdio: 'inherit' });
    process.exit(0);
}

// Run main function
main().catch(error => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
});