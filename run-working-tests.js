#!/usr/bin/env node

// Run only the working tests (non-DOM dependent)
// Tennis Match Puzzle - Working Test Runner

import { execSync } from 'child_process';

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

function runWorkingTests() {
  log(`${colors.magenta}${colors.bright}Tennis Match Puzzle - Working Tests Runner${colors.reset}`);
  log(`${colors.magenta}==========================================\n${colors.reset}`);

  const workingTests = [
    'tests/utils/constants.test.js',
    'tests/utils/errors.test.js', 
    'tests/models/MatchEngine.test.js',
    'tests/utils/dataStructures.test.js',
    'tests/models/GameModel.test.js',
    'tests/utils/helpers.test.js',
    'tests/utils/validation.test.js'
  ];

  log(`${colors.blue}Running working tests (non-DOM dependent):${colors.reset}`);
  workingTests.forEach(test => {
    log(`${colors.cyan}  ✓ ${test}${colors.reset}`);
  });

  try {
    const command = `npm test -- ${workingTests.join(' ')} --coverage`;
    log(`\n${colors.yellow}Executing: ${command}${colors.reset}\n`);
    
    execSync(command, { 
      encoding: 'utf8', 
      stdio: 'inherit'
    });
    
    log(`\n${colors.green}${colors.bright}✓ Working tests completed successfully!${colors.reset}`);
    log(`${colors.cyan}Coverage report shows current implementation status.${colors.reset}`);
    
  } catch (error) {
    log(`${colors.red}✗ Tests failed: ${error.message}${colors.reset}`);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runWorkingTests();
}