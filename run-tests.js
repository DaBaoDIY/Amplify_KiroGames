#!/usr/bin/env node

// Test Runner for Tennis Match Puzzle
// This script runs the test suite and generates coverage reports

import { execSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function runCommand(command, description) {
  log(`\n${colors.blue}${colors.bright}Running: ${description}${colors.reset}`);
  log(`${colors.cyan}Command: ${command}${colors.reset}`);
  
  try {
    const output = execSync(command, { 
      encoding: 'utf8', 
      stdio: 'inherit',
      cwd: process.cwd()
    });
    log(`${colors.green}✓ ${description} completed successfully${colors.reset}`);
    return true;
  } catch (error) {
    log(`${colors.red}✗ ${description} failed${colors.reset}`);
    log(`${colors.red}Error: ${error.message}${colors.reset}`);
    return false;
  }
}

function main() {
  log(`${colors.magenta}${colors.bright}Tennis Match Puzzle - Test Suite Runner${colors.reset}`);
  log(`${colors.magenta}=====================================\n${colors.reset}`);

  // Ensure coverage directory exists
  if (!existsSync('coverage')) {
    mkdirSync('coverage', { recursive: true });
  }

  const testCommands = [
    {
      command: 'npm test -- --passWithNoTests',
      description: 'Running all tests'
    },
    {
      command: 'npm run test:coverage',
      description: 'Generating coverage report'
    }
  ];

  let allPassed = true;

  for (const { command, description } of testCommands) {
    const success = runCommand(command, description);
    if (!success) {
      allPassed = false;
    }
  }

  log(`\n${colors.bright}Test Summary:${colors.reset}`);
  if (allPassed) {
    log(`${colors.green}${colors.bright}✓ All tests passed successfully!${colors.reset}`);
    log(`${colors.cyan}Coverage report available in: ./coverage/lcov-report/index.html${colors.reset}`);
  } else {
    log(`${colors.red}${colors.bright}✗ Some tests failed. Please check the output above.${colors.reset}`);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}