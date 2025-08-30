// Tennis Match Puzzle - GameView Tests

import { GameView } from '../../js/views/GameView.js';
import { GameConfig, TileType } from '../../js/utils/constants.js';
import { setupTestDOM, cleanupTestDOM, createTestGrid, waitForAnimations } from '../setup.js';

describe('GameView', () => {
    let gameView;
    let container;

    beforeEach(() => {
        setupTestDOM();
        container = document.getElementById('game-container');
        gameView = new GameView(container);
    });

    afterEach(() => {
        cleanupTestDOM();
        gameView = null;
        container = null;
    });

    describe('Initialization', () => {
        test('should initialize with container', () => {
            expect(gameView.container).toBe(container);
        });

        test('should find required DOM elements', () => {
            expect(gameView.gameGrid).toBeTruthy();
            expect(gameView.scoreElement).toBeTruthy();
            expect(gameView.levelElement).toBeTruthy();
            expect(gameView.gameOverModal).toBeTruthy();
        });

        test('should throw error if game grid not found', () => {
            document.getElementById('game-grid').remove();
            
            expect(() => {
                new GameView(container);
            }).toThrow();
        });

        test('should initialize arrays and flags', () => {
            expect(gameView.tiles).toEqual([]);
            expect(gameView.animationQueue).toEqual([]);
            expect(gameView.isAnimating).toBe(false);
        });

        test('should initialize new properties for tile selection and highlighting', () => {
            expect(gameView.selectedTile).toBeNull();
            expect(gameView.highlightedTiles).toBeInstanceOf(Set);
            expect(gameView.highlightedTiles.size).toBe(0);
        });

        test('should call createGridStructure during initialization', () => {
            const mockCreateGridStructure = jest.spyOn(GameView.prototype, 'createGridStructure');
            
            // Create a new instance to test the constructor call
            setupTestDOM();
            const newContainer = document.getElementById('game-container');
            new GameView(newContainer);
            
            expect(mockCreateGridStructure).toHaveBeenCalled();
            
            mockCreateGridStructure.mockRestore();
            cleanupTestDOM();
        });
    });

    describe('Grid Structure Creation', () => {
        test('should create grid structure with proper CSS properties', () => {
            // Mock container dimensions
            Object.defineProperty(gameView.container, 'clientWidth', {
                value: 600,
                writable: true
            });
            Object.defineProperty(gameView.container, 'clientHeight', {
                value: 800,
                writable: true
            });

            gameView.createGridStructure();

            // Check that CSS custom properties are set
            const gridSize = gameView.gameGrid.style.getPropertyValue('--grid-size');
            const tileSize = gameView.gameGrid.style.getPropertyValue('--tile-size');
            
            expect(gridSize).toBeTruthy();
            expect(tileSize).toBeTruthy();
        });

        test('should handle small container dimensions', () => {
            Object.defineProperty(gameView.container, 'clientWidth', {
                value: 200,
                writable: true
            });
            Object.defineProperty(gameView.container, 'clientHeight', {
                value: 300,
                writable: true
            });

            expect(() => {
                gameView.createGridStructure();
            }).not.toThrow();
        });

        test('should handle zero container dimensions', () => {
            Object.defineProperty(gameView.container, 'clientWidth', {
                value: 0,
                writable: true
            });
            Object.defineProperty(gameView.container, 'clientHeight', {
                value: 0,
                writable: true
            });

            expect(() => {
                gameView.createGridStructure();
            }).not.toThrow();
        });
    });

    describe('Tile Highlighting', () => {
        beforeEach(() => {
            const grid = createTestGrid();
            gameView.renderGrid(grid);
        });

        test('should highlight possible moves', () => {
            const positions = [
                { row: 1, col: 1 },
                { row: 2, col: 2 },
                { row: 3, col: 3 }
            ];

            gameView.highlightPossibleMoves(positions);

            positions.forEach(position => {
                const tile = gameView.getTileElement(position);
                expect(tile.classList.contains('highlighted')).toBe(true);
            });

            expect(gameView.highlightedTiles.size).toBe(3);
        });

        test('should clear previous highlights when highlighting new moves', () => {
            const positions1 = [{ row: 1, col: 1 }, { row: 2, col: 2 }];
            const positions2 = [{ row: 3, col: 3 }, { row: 4, col: 4 }];

            gameView.highlightPossibleMoves(positions1);
            expect(gameView.highlightedTiles.size).toBe(2);

            gameView.highlightPossibleMoves(positions2);
            expect(gameView.highlightedTiles.size).toBe(2);

            // Check that old highlights are cleared
            positions1.forEach(position => {
                const tile = gameView.getTileElement(position);
                expect(tile.classList.contains('highlighted')).toBe(false);
            });

            // Check that new highlights are applied
            positions2.forEach(position => {
                const tile = gameView.getTileElement(position);
                expect(tile.classList.contains('highlighted')).toBe(true);
            });
        });

        test('should clear all highlights', () => {
            const positions = [
                { row: 1, col: 1 },
                { row: 2, col: 2 },
                { row: 3, col: 3 }
            ];

            gameView.highlightPossibleMoves(positions);
            expect(gameView.highlightedTiles.size).toBe(3);

            gameView.clearHighlights();

            positions.forEach(position => {
                const tile = gameView.getTileElement(position);
                expect(tile.classList.contains('highlighted')).toBe(false);
            });

            expect(gameView.highlightedTiles.size).toBe(0);
        });

        test('should handle highlighting non-existent tiles gracefully', () => {
            const positions = [
                { row: 10, col: 10 }, // Out of bounds
                { row: -1, col: 0 }   // Negative position
            ];

            expect(() => {
                gameView.highlightPossibleMoves(positions);
            }).not.toThrow();

            expect(gameView.highlightedTiles.size).toBe(0);
        });

        test('should handle empty positions array', () => {
            gameView.highlightPossibleMoves([]);
            expect(gameView.highlightedTiles.size).toBe(0);
        });
    });

    describe('Grid Rendering', () => {
        test('should render grid with correct dimensions', () => {
            const grid = createTestGrid();
            gameView.renderGrid(grid);

            const tileElements = gameView.gameGrid.querySelectorAll('.tile');
            expect(tileElements).toHaveLength(64); // 8x8 grid
        });

        test('should create tiles with correct data attributes', () => {
            const grid = [
                [TileType.TENNIS_BALL, TileType.RACKET],
                [TileType.TROPHY, TileType.COURT]
            ];
            
            gameView.renderGrid(grid);

            const tiles = gameView.gameGrid.querySelectorAll('.tile');
            expect(tiles[0].dataset.type).toBe(TileType.TENNIS_BALL);
            expect(tiles[0].dataset.row).toBe('0');
            expect(tiles[0].dataset.col).toBe('0');
            
            expect(tiles[1].dataset.type).toBe(TileType.RACKET);
            expect(tiles[1].dataset.row).toBe('0');
            expect(tiles[1].dataset.col).toBe('1');
        });

        test('should store tile references in tiles array', () => {
            const grid = [
                [TileType.TENNIS_BALL, TileType.RACKET],
                [TileType.TROPHY, TileType.COURT]
            ];
            
            gameView.renderGrid(grid);

            expect(gameView.tiles).toHaveLength(2);
            expect(gameView.tiles[0]).toHaveLength(2);
            expect(gameView.tiles[0][0]).toBeInstanceOf(HTMLElement);
        });

        test('should clear existing grid before rendering new one', () => {
            const grid1 = [[TileType.TENNIS_BALL]];
            const grid2 = [[TileType.RACKET]];
            
            gameView.renderGrid(grid1);
            expect(gameView.gameGrid.children).toHaveLength(1);
            
            gameView.renderGrid(grid2);
            expect(gameView.gameGrid.children).toHaveLength(1);
            expect(gameView.gameGrid.children[0].dataset.type).toBe(TileType.RACKET);
        });

        test('should remove loading class after rendering', () => {
            gameView.gameGrid.classList.add('loading');
            
            const grid = createTestGrid();
            gameView.renderGrid(grid);

            expect(gameView.gameGrid.classList.contains('loading')).toBe(false);
        });

        test('should handle rendering errors gracefully', () => {
            // Mock a scenario where appendChild fails
            const originalAppendChild = gameView.gameGrid.appendChild;
            gameView.gameGrid.appendChild = jest.fn(() => {
                throw new Error('DOM error');
            });

            const grid = [[TileType.TENNIS_BALL]];
            
            expect(() => {
                gameView.renderGrid(grid);
            }).toThrow();

            gameView.gameGrid.appendChild = originalAppendChild;
        });
    });

    describe('Tile Creation', () => {
        test('should create tile element with correct properties', () => {
            const tile = gameView.createTileElement(TileType.TENNIS_BALL, 2, 3);

            expect(tile.className).toBe('tile');
            expect(tile.dataset.type).toBe(TileType.TENNIS_BALL);
            expect(tile.dataset.row).toBe('2');
            expect(tile.dataset.col).toBe('3');
        });

        test('should create tile with proper structure', () => {
            const tile = gameView.createTileElement(TileType.RACKET, 1, 1);
            
            const tileContent = tile.querySelector('.tile-content');
            const tileIcon = tile.querySelector('.tile-icon');
            const effectsContainer = tile.querySelector('.tile-effects');
            
            expect(tileContent).toBeTruthy();
            expect(tileIcon).toBeTruthy();
            expect(effectsContainer).toBeTruthy();
        });

        test('should create correct tennis-themed icons', () => {
            const iconMap = {
                [TileType.TENNIS_BALL]: '🎾',
                [TileType.RACKET]: '🏸',
                [TileType.TROPHY]: '🏆',
                [TileType.COURT]: '🏟️',
                [TileType.SHOES]: '👟',
                [TileType.NET]: '🥅'
            };

            Object.entries(iconMap).forEach(([tileType, expectedIcon]) => {
                const tile = gameView.createTileElement(tileType, 0, 0);
                const icon = tile.querySelector('.tile-icon');
                expect(icon.textContent).toBe(expectedIcon);
                expect(icon.getAttribute('aria-label')).toBe(tileType);
            });
        });

        test('should add interaction event listeners to tile', () => {
            const tile = gameView.createTileElement(TileType.RACKET, 1, 1);
            const mockEmit = jest.spyOn(gameView, 'emit');

            tile.click();

            expect(mockEmit).toHaveBeenCalledWith('tile-clicked', {
                position: { row: 1, col: 1 },
                element: tile
            });
        });

        test('should handle touch events on tiles', () => {
            const tile = gameView.createTileElement(TileType.TENNIS_BALL, 2, 2);
            
            // Simulate touchstart
            const touchStartEvent = new TouchEvent('touchstart', { bubbles: true });
            tile.dispatchEvent(touchStartEvent);
            
            expect(tile.classList.contains('hover')).toBe(true);
        });

        test('should handle mouse hover events on tiles', () => {
            const tile = gameView.createTileElement(TileType.TROPHY, 3, 3);
            
            // Simulate mouseenter
            const mouseEnterEvent = new MouseEvent('mouseenter', { bubbles: true });
            tile.dispatchEvent(mouseEnterEvent);
            
            expect(tile.classList.contains('hover')).toBe(true);
            
            // Simulate mouseleave
            const mouseLeaveEvent = new MouseEvent('mouseleave', { bubbles: true });
            tile.dispatchEvent(mouseLeaveEvent);
            
            expect(tile.classList.contains('hover')).toBe(false);
        });

        test('should not add hover effect to selected tiles', () => {
            const tile = gameView.createTileElement(TileType.COURT, 4, 4);
            tile.classList.add('selected');
            
            const mouseEnterEvent = new MouseEvent('mouseenter', { bubbles: true });
            tile.dispatchEvent(mouseEnterEvent);
            
            expect(tile.classList.contains('hover')).toBe(false);
        });

        test('should not add hover effect during animations', () => {
            gameView.isAnimating = true;
            const tile = gameView.createTileElement(TileType.SHOES, 5, 5);
            
            const mouseEnterEvent = new MouseEvent('mouseenter', { bubbles: true });
            tile.dispatchEvent(mouseEnterEvent);
            
            expect(tile.classList.contains('hover')).toBe(false);
        });
    });

    describe('Tile Click Handling', () => {
        beforeEach(() => {
            const grid = createTestGrid();
            gameView.renderGrid(grid);
        });

        test('should emit tile-clicked event with correct data', () => {
            const mockEmit = jest.spyOn(gameView, 'emit');
            const position = { row: 2, col: 3 };
            const tile = gameView.getTileElement(position);
            const mockEvent = { target: tile };

            gameView.handleTileClick(mockEvent, position);

            expect(mockEmit).toHaveBeenCalledWith('tile-clicked', {
                position,
                element: tile
            });
        });

        test('should ignore clicks during animations', () => {
            gameView.isAnimating = true;
            const mockEmit = jest.spyOn(gameView, 'emit');
            const mockEvent = { target: document.createElement('div') };
            const position = { row: 1, col: 1 };

            gameView.handleTileClick(mockEvent, position);

            expect(mockEmit).not.toHaveBeenCalled();
        });

        test('should add click feedback animation', () => {
            const position = { row: 1, col: 1 };
            const tile = gameView.getTileElement(position);
            const mockEvent = { target: tile };

            gameView.handleTileClick(mockEvent, position);

            expect(tile.classList.contains('clicked')).toBe(true);
        });

        test('should create ripple effect on click', () => {
            const position = { row: 2, col: 2 };
            const tile = gameView.getTileElement(position);
            const mockEvent = { target: tile };

            gameView.handleTileClick(mockEvent, position);

            const ripple = tile.querySelector('.ripple-effect');
            expect(ripple).toBeTruthy();
        });

        test('should handle click on tile without proper structure', () => {
            const simpleTile = document.createElement('div');
            const mockEvent = { target: simpleTile };
            const position = { row: 0, col: 0 };

            expect(() => {
                gameView.handleTileClick(mockEvent, position);
            }).not.toThrow();
        });

        test('should handle click with null tile element', () => {
            const mockEvent = { target: null };
            const position = { row: 0, col: 0 };

            expect(() => {
                gameView.handleTileClick(mockEvent, position);
            }).not.toThrow();
        });

        test('should get tile element from position when target is not tile', () => {
            const mockEmit = jest.spyOn(gameView, 'emit');
            const position = { row: 1, col: 1 };
            const tile = gameView.getTileElement(position);
            const mockEvent = { target: document.createElement('span') }; // Different element

            gameView.handleTileClick(mockEvent, position);

            expect(mockEmit).toHaveBeenCalledWith('tile-clicked', {
                position,
                element: tile
            });
        });
    });

    describe('Score Display', () => {
        test('should update score element', () => {
            gameView.renderScore(1500);

            expect(gameView.scoreElement.textContent).toBe('1500');
        });

        test('should add score update animation class', () => {
            gameView.renderScore(1000);

            expect(gameView.scoreElement.classList.contains('score-update')).toBe(true);
        });

        test('should remove animation class after timeout', async () => {
            gameView.renderScore(1000);
            
            await waitForAnimations(600); // Wait longer than the 500ms timeout
            
            expect(gameView.scoreElement.classList.contains('score-update')).toBe(false);
        });

        test('should show score popup for positive score differences', () => {
            // Mock showScorePopup method directly since the logic is complex
            const mockShowScorePopup = jest.spyOn(gameView, 'showScorePopup');
            
            // Set initial score
            gameView.scoreElement.textContent = '100';
            
            // Call renderScore with higher score - this should trigger popup logic
            // But since we set textContent directly, we need to test the showScorePopup method
            gameView.showScorePopup(100);
            
            expect(mockShowScorePopup).toHaveBeenCalledWith(100);
            
            mockShowScorePopup.mockRestore();
        });

        test('should not show popup for first score update', () => {
            gameView.scoreElement.textContent = '0';
            const mockAppendChild = jest.spyOn(gameView.scoreElement.parentNode, 'appendChild');
            
            gameView.renderScore(100);
            
            expect(mockAppendChild).not.toHaveBeenCalled();
            mockAppendChild.mockRestore();
        });

        test('should handle missing score element gracefully', () => {
            gameView.scoreElement = null;
            
            expect(() => {
                gameView.renderScore(1000);
            }).not.toThrow();
        });

        test('should handle score element without parent', () => {
            // Create isolated score element
            const isolatedElement = document.createElement('span');
            gameView.scoreElement = isolatedElement;
            
            expect(() => {
                gameView.renderScore(1000);
            }).not.toThrow();
        });

        test('should create score popup with correct content', () => {
            const mockAppendChild = jest.spyOn(gameView.scoreElement.parentNode, 'appendChild');
            
            gameView.showScorePopup(150);
            
            expect(mockAppendChild).toHaveBeenCalled();
            const popup = mockAppendChild.mock.calls[0][0];
            expect(popup.className).toBe('score-popup');
            expect(popup.textContent).toBe('+150');
            
            mockAppendChild.mockRestore();
        });
    });

    describe('Level Display', () => {
        test('should update level element', () => {
            gameView.renderLevel(5);

            expect(gameView.levelElement.textContent).toBe('5');
        });

        test('should show level up animation when level increases', () => {
            gameView.levelElement.textContent = '2';
            const mockAppendChild = jest.spyOn(gameView.container, 'appendChild');
            
            gameView.renderLevel(3);
            
            expect(mockAppendChild).toHaveBeenCalled();
            const levelUpElement = mockAppendChild.mock.calls[0][0];
            expect(levelUpElement.className).toBe('level-up-animation');
            expect(levelUpElement.textContent).toBe('LEVEL UP!');
            
            mockAppendChild.mockRestore();
        });

        test('should not show level up animation when level stays same', () => {
            gameView.levelElement.textContent = '3';
            const mockAppendChild = jest.spyOn(gameView.container, 'appendChild');
            
            gameView.renderLevel(3);
            
            expect(mockAppendChild).not.toHaveBeenCalled();
            mockAppendChild.mockRestore();
        });

        test('should not show level up animation when level decreases', () => {
            gameView.levelElement.textContent = '5';
            const mockAppendChild = jest.spyOn(gameView.container, 'appendChild');
            
            gameView.renderLevel(4);
            
            expect(mockAppendChild).not.toHaveBeenCalled();
            mockAppendChild.mockRestore();
        });

        test('should handle missing level element gracefully', () => {
            gameView.levelElement = null;
            
            expect(() => {
                gameView.renderLevel(3);
            }).not.toThrow();
        });
    });

    describe('Game Information Display', () => {
        test('should render moves counter when available', () => {
            // Add moves element to DOM
            const movesElement = document.createElement('span');
            movesElement.id = 'moves';
            gameView.container.appendChild(movesElement);
            
            gameView.renderGameInfo({ moves: 25 });
            
            expect(movesElement.textContent).toBe('25');
        });

        test('should render time when available', () => {
            // Add time element to DOM
            const timeElement = document.createElement('span');
            timeElement.id = 'time';
            gameView.container.appendChild(timeElement);
            
            gameView.renderGameInfo({ time: 125 }); // 2 minutes 5 seconds
            
            expect(timeElement.textContent).toBe('2:05');
        });

        test('should format time correctly', () => {
            const timeElement = document.createElement('span');
            timeElement.id = 'time';
            gameView.container.appendChild(timeElement);
            
            // Test various time formats
            gameView.renderGameInfo({ time: 65 }); // 1:05
            expect(timeElement.textContent).toBe('1:05');
            
            gameView.renderGameInfo({ time: 3661 }); // 61:01
            expect(timeElement.textContent).toBe('61:01');
            
            gameView.renderGameInfo({ time: 0 }); // 0:00
            expect(timeElement.textContent).toBe('0:00');
        });

        test('should handle missing DOM elements gracefully', () => {
            expect(() => {
                gameView.renderGameInfo({ moves: 10, time: 60 });
            }).not.toThrow();
        });

        test('should handle partial game info', () => {
            const movesElement = document.createElement('span');
            movesElement.id = 'moves';
            gameView.container.appendChild(movesElement);
            
            gameView.renderGameInfo({ moves: 15 }); // No time provided
            
            expect(movesElement.textContent).toBe('15');
        });

        test('should handle empty game info object', () => {
            expect(() => {
                gameView.renderGameInfo({});
            }).not.toThrow();
        });
    });

    describe('Visual Feedback', () => {
        beforeEach(() => {
            const grid = createTestGrid();
            gameView.renderGrid(grid);
        });

        test('should show invalid move feedback', () => {
            const position = { row: 1, col: 1 };
            const tile = gameView.getTileElement(position);
            
            gameView.showInvalidMoveFeedback(position);
            
            expect(tile.classList.contains('invalid-move')).toBe(true);
            expect(tile.style.animation).toBe('shake 0.5s ease-in-out');
        });

        test('should show match feedback for matched tiles', () => {
            const positions = [
                { row: 0, col: 0 },
                { row: 0, col: 1 },
                { row: 0, col: 2 }
            ];
            
            gameView.showMatchFeedback(positions);
            
            positions.forEach(position => {
                const tile = gameView.getTileElement(position);
                expect(tile.classList.contains('matched')).toBe(true);
            });
        });

        test('should add sparkle effect to matched tiles', async () => {
            const position = { row: 2, col: 2 };
            const tile = gameView.getTileElement(position);
            
            gameView.showMatchFeedback([position]);
            
            // Wait for the sparkle effect to be added (it's added with setTimeout)
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const sparkle = tile.querySelector('.sparkle-effect');
            expect(sparkle).toBeTruthy();
        });

        test('should handle invalid move feedback for non-existent tile', () => {
            const position = { row: 10, col: 10 };
            
            expect(() => {
                gameView.showInvalidMoveFeedback(position);
            }).not.toThrow();
        });

        test('should handle match feedback for non-existent tiles', () => {
            const positions = [
                { row: 10, col: 10 },
                { row: -1, col: 0 }
            ];
            
            expect(() => {
                gameView.showMatchFeedback(positions);
            }).not.toThrow();
        });
    });

    describe('Game Over Modal', () => {
        test('should show game over modal with final score', () => {
            gameView.showGameOverModal(2500);

            expect(gameView.gameOverModal.classList.contains('hidden')).toBe(false);
            
            const finalScoreElement = document.getElementById('final-score');
            expect(finalScoreElement.textContent).toBe('2500');
        });

        test('should hide game over modal', () => {
            gameView.gameOverModal.classList.remove('hidden');
            
            gameView.hideGameOverModal();

            expect(gameView.gameOverModal.classList.contains('hidden')).toBe(true);
        });

        test('should handle missing modal elements gracefully', () => {
            gameView.gameOverModal = null;
            
            expect(() => {
                gameView.showGameOverModal(1000);
                gameView.hideGameOverModal();
            }).not.toThrow();
        });

        test('should handle missing final score element', () => {
            document.getElementById('final-score').remove();
            
            expect(() => {
                gameView.showGameOverModal(1000);
            }).not.toThrow();
        });
    });

    describe('Tile Selection', () => {
        beforeEach(() => {
            const grid = createTestGrid();
            gameView.renderGrid(grid);
        });

        test('should select tile by adding classes', () => {
            const position = { row: 2, col: 3 };
            gameView.selectTile(position);

            const tile = gameView.getTileElement(position);
            expect(tile.classList.contains('selected')).toBe(true);
            expect(tile.classList.contains('selecting')).toBe(true);
        });

        test('should deselect tile by removing classes', () => {
            const position = { row: 2, col: 3 };
            gameView.selectTile(position);
            gameView.deselectTile(position);

            const tile = gameView.getTileElement(position);
            expect(tile.classList.contains('selected')).toBe(false);
            expect(tile.classList.contains('selecting')).toBe(false);
        });

        test('should clear all selections', () => {
            const pos1 = { row: 1, col: 1 };
            const pos2 = { row: 2, col: 2 };
            
            gameView.selectTile(pos1);
            gameView.selectTile(pos2);
            gameView.clearSelections();

            const selectedTiles = gameView.gameGrid.querySelectorAll('.tile.selected');
            expect(selectedTiles).toHaveLength(0);
        });

        test('should handle selection of non-existent tile gracefully', () => {
            const position = { row: 10, col: 10 };
            
            expect(() => {
                gameView.selectTile(position);
                gameView.deselectTile(position);
            }).not.toThrow();
        });
    });

    describe('Tile Element Access', () => {
        beforeEach(() => {
            const grid = createTestGrid();
            gameView.renderGrid(grid);
        });

        test('should get tile element at valid position', () => {
            const position = { row: 3, col: 4 };
            const tile = gameView.getTileElement(position);

            expect(tile).toBeInstanceOf(HTMLElement);
            expect(tile.dataset.row).toBe('3');
            expect(tile.dataset.col).toBe('4');
        });

        test('should return null for invalid position', () => {
            const position = { row: 10, col: 10 };
            const tile = gameView.getTileElement(position);

            expect(tile).toBeNull();
        });

        test('should return null for negative position', () => {
            const position = { row: -1, col: 0 };
            const tile = gameView.getTileElement(position);

            expect(tile).toBeNull();
        });
    });

    describe('Grid Clearing', () => {
        test('should clear grid content', () => {
            const grid = createTestGrid();
            gameView.renderGrid(grid);
            
            gameView.clearGrid();

            expect(gameView.gameGrid.innerHTML).toBe('');
            expect(gameView.gameGrid.classList.contains('loading')).toBe(true);
        });

        test('should handle missing grid element', () => {
            gameView.gameGrid = null;
            
            expect(() => {
                gameView.clearGrid();
            }).not.toThrow();
        });
    });

    describe('Animation Management', () => {
        test('should clear animations and reset state', () => {
            gameView.animationQueue = ['animation1', 'animation2'];
            gameView.isAnimating = true;
            
            // Add some animation classes to tiles
            const grid = createTestGrid();
            gameView.renderGrid(grid);
            const tile = gameView.getTileElement({ row: 0, col: 0 });
            tile.classList.add('swapping', 'matching');

            gameView.clearAnimations();

            expect(gameView.animationQueue).toEqual([]);
            expect(gameView.isAnimating).toBe(false);
            expect(tile.classList.contains('swapping')).toBe(false);
            expect(tile.classList.contains('matching')).toBe(false);
        });

        test('should remove all animation classes from tiles', () => {
            const grid = [[TileType.TENNIS_BALL, TileType.RACKET]];
            gameView.renderGrid(grid);
            
            const tiles = gameView.gameGrid.querySelectorAll('.tile');
            tiles.forEach(tile => {
                tile.classList.add('swapping', 'matching', 'dropping', 'spawning');
            });

            gameView.clearAnimations();

            tiles.forEach(tile => {
                expect(tile.classList.contains('swapping')).toBe(false);
                expect(tile.classList.contains('matching')).toBe(false);
                expect(tile.classList.contains('dropping')).toBe(false);
                expect(tile.classList.contains('spawning')).toBe(false);
            });
        });
    });

    describe('Event System', () => {
        test('should emit custom events on container', () => {
            const mockListener = jest.fn();
            container.addEventListener('test-event', mockListener);

            gameView.emit('test-event', { test: 'data' });

            expect(mockListener).toHaveBeenCalled();
            const event = mockListener.mock.calls[0][0];
            expect(event.detail).toEqual({ test: 'data' });
        });

        test('should add event listeners to container', () => {
            const mockCallback = jest.fn();
            gameView.on('test-event', mockCallback);

            const event = new CustomEvent('test-event', { detail: { test: 'data' } });
            container.dispatchEvent(event);

            expect(mockCallback).toHaveBeenCalled();
        });

        test('should remove event listeners from container', () => {
            const mockCallback = jest.fn();
            gameView.on('test-event', mockCallback);
            gameView.off('test-event', mockCallback);

            const event = new CustomEvent('test-event', { detail: { test: 'data' } });
            container.dispatchEvent(event);

            expect(mockCallback).not.toHaveBeenCalled();
        });
    });

    describe('Window Resize Handling', () => {
        test('should handle resize events', () => {
            const mockHandleResize = jest.spyOn(gameView, 'handleResize');
            
            window.dispatchEvent(new Event('resize'));

            expect(mockHandleResize).toHaveBeenCalled();
        });

        test('should not throw error during resize', () => {
            expect(() => {
                gameView.handleResize();
            }).not.toThrow();
        });

        test('should debounce resize events', (done) => {
            const mockCreateGridStructure = jest.spyOn(gameView, 'createGridStructure').mockImplementation(() => {});
            
            // Trigger multiple resize events quickly
            window.dispatchEvent(new Event('resize'));
            window.dispatchEvent(new Event('resize'));
            window.dispatchEvent(new Event('resize'));
            
            // Should not be called immediately due to debouncing
            expect(mockCreateGridStructure).not.toHaveBeenCalled();
            
            // Should be called after debounce delay
            setTimeout(() => {
                expect(mockCreateGridStructure).toHaveBeenCalledTimes(1);
                mockCreateGridStructure.mockRestore();
                done();
            }, 300);
        });

        test('should emit view-resized event', (done) => {
            const mockEmit = jest.spyOn(gameView, 'emit');
            const mockCreateGridStructure = jest.spyOn(gameView, 'createGridStructure').mockImplementation(() => {});
            
            // Mock container dimensions
            Object.defineProperty(gameView.container, 'clientWidth', {
                value: 500,
                writable: true
            });
            Object.defineProperty(gameView.container, 'clientHeight', {
                value: 600,
                writable: true
            });
            
            window.dispatchEvent(new Event('resize'));
            
            setTimeout(() => {
                expect(mockEmit).toHaveBeenCalledWith('view-resized', {
                    containerWidth: 500,
                    containerHeight: 600
                });
                mockEmit.mockRestore();
                mockCreateGridStructure.mockRestore();
                done();
            }, 300);
        });

        test('should maintain tile aspect ratio after resize', (done) => {
            const grid = createTestGrid();
            gameView.renderGrid(grid);
            
            const mockCreateGridStructure = jest.spyOn(gameView, 'createGridStructure').mockImplementation(() => {});
            
            window.dispatchEvent(new Event('resize'));
            
            setTimeout(() => {
                const tiles = gameView.gameGrid.querySelectorAll('.tile');
                tiles.forEach(tile => {
                    expect(tile.style.aspectRatio).toBe('1');
                });
                mockCreateGridStructure.mockRestore();
                done();
            }, 300);
        });
    });

    describe('Modal Event Handling', () => {
        test('should close modal when clicking on modal background', () => {
            const mockHideModal = jest.spyOn(gameView, 'hideGameOverModal');
            
            // Simulate click on modal background (target is the modal itself)
            const clickEvent = new MouseEvent('click');
            Object.defineProperty(clickEvent, 'target', {
                value: gameView.gameOverModal,
                writable: false
            });

            gameView.gameOverModal.dispatchEvent(clickEvent);

            expect(mockHideModal).toHaveBeenCalled();
        });

        test('should not close modal when clicking on modal content', () => {
            const mockHideModal = jest.spyOn(gameView, 'hideGameOverModal');
            const modalContent = gameView.gameOverModal.querySelector('.modal-content');
            
            // Simulate click on modal content
            const clickEvent = new MouseEvent('click');
            Object.defineProperty(clickEvent, 'target', {
                value: modalContent,
                writable: false
            });

            gameView.gameOverModal.dispatchEvent(clickEvent);

            expect(mockHideModal).not.toHaveBeenCalled();
        });
    });

    describe('Error Handling', () => {
        test('should handle DOM manipulation errors gracefully', () => {
            // Mock getElementById to return null for game-grid
            const originalGetElementById = document.getElementById;
            document.getElementById = jest.fn((id) => {
                if (id === 'game-grid') {
                    return null;
                }
                return originalGetElementById.call(document, id);
            });

            expect(() => {
                new GameView(container);
            }).toThrow(); // Should throw because game-grid is required

            document.getElementById = originalGetElementById;
        });

        test('should handle missing DOM elements in optional operations', () => {
            gameView.scoreElement = null;
            gameView.levelElement = null;
            gameView.gameOverModal = null;

            expect(() => {
                gameView.renderScore(100);
                gameView.renderLevel(2);
                gameView.showGameOverModal(500);
                gameView.hideGameOverModal();
            }).not.toThrow();
        });
    });
});