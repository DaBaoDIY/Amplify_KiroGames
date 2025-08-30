# Project Structure

## File Organization

```
/
├── index.html              # Main game entry point
├── css/
│   ├── styles.css         # Main stylesheet and tennis theme
│   └── animations.css     # Animation definitions (300ms transitions)
├── js/
│   ├── models/
│   │   ├── GameModel.js   # Core game state, grid, score management
│   │   └── MatchEngine.js # Match detection and scoring algorithms
│   ├── views/
│   │   └── GameView.js    # DOM rendering and animation management
│   ├── controllers/
│   │   └── GameController.js # Input handling and game flow coordination
│   ├── utils/
│   │   ├── constants.js   # Game constants, enums, and configuration
│   │   └── errors.js      # Custom error classes and error handling
│   └── main.js           # Game initialization and startup
├── assets/
│   ├── images/           # Tennis-themed tile graphics (6 types)
│   └── sounds/           # Audio effects (optional Web Audio API)
└── .kiro/
    ├── specs/           # Project specifications and requirements
    └── steering/        # AI assistant guidelines
```

## Component Architecture

### Core Classes (MVC Pattern)

- **GameModel**: Game state, 8x8 grid, score, level, tile management
- **GameView**: DOM rendering, CSS animations, visual feedback
- **GameController**: Event handling, input processing, game flow
- **MatchEngine**: Match detection algorithms, score calculation

### Supporting Components

- **Animation Manager**: Queue management for sequential animations
- **Input Handler**: Touch/mouse event processing and validation
- **Error Handler**: Custom GameError class with specific error codes

### Data Flow Pattern

1. **User Input** → GameController (event handling)
2. **GameController** → GameModel (state validation & updates)
3. **GameModel** → MatchEngine (match detection & scoring)
4. **GameModel** → GameView (render updates & animations)
5. **GameView** → DOM (visual output & CSS transitions)

## Core Data Structures

### Enums and Constants
```javascript
// TileType: TENNIS_BALL, RACKET, TROPHY, COURT, SHOES, NET
// GameState: IDLE, SELECTING, SWAPPING, MATCHING, DROPPING, GAME_OVER
// GameConfig: GRID_WIDTH(8), GRID_HEIGHT(8), MIN_MATCH_LENGTH(3)
```

### Interfaces
```javascript
// Position: {row, col}
// Match: {positions[], type, length}
// Animation: {from, to, tile, duration}
```

## Naming Conventions

- **Classes**: PascalCase (GameModel, MatchEngine, GameError)
- **Methods**: camelCase (findMatches, renderGrid, handleTileClick)
- **Constants**: UPPER_SNAKE_CASE (TILE_SIZE, ANIMATION_DURATION)
- **Enums**: PascalCase.UPPER_CASE (TileType.TENNIS_BALL, GameState.IDLE)
- **Files**: PascalCase.js for classes, camelCase.js for utilities

## Code Organization Principles

- **Single Responsibility**: One class per file, clear separation of concerns
- **Pure Functions**: Stateless algorithms in MatchEngine where possible
- **Event-Driven**: Loose coupling between components via events
- **Configuration-Driven**: GameConfig object for all game parameters
- **Error Boundaries**: Comprehensive error handling with custom error types
- **State Management**: Centralized game state with validation
- **Performance**: Object pooling for animations, batch DOM operations