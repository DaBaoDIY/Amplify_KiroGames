// Tests for helper utilities

import { 
    RandomUtils, 
    ArrayUtils, 
    MathUtils, 
    TimeUtils,
    DOMUtils,
    StorageUtils,
    EventUtils
} from '../../js/utils/helpers.js';
import { ALL_TILE_TYPES, GameConfig } from '../../js/utils/constants.js';
import { Position } from '../../js/utils/dataStructures.js';

// Mock localStorage for testing
const localStorageMock = {
    store: {},
    getItem: jest.fn((key) => localStorageMock.store[key] || null),
    setItem: jest.fn((key, value) => { localStorageMock.store[key] = value; }),
    removeItem: jest.fn((key) => { delete localStorageMock.store[key]; }),
    clear: jest.fn(() => { localStorageMock.store = {}; })
};

// Mock global localStorage
global.localStorage = localStorageMock;

describe('Helper Utilities', () => {
    describe('RandomUtils', () => {
        describe('randomInt', () => {
            test('should generate integers within range', () => {
                for (let i = 0; i < 100; i++) {
                    const result = RandomUtils.randomInt(1, 5);
                    expect(result).toBeGreaterThanOrEqual(1);
                    expect(result).toBeLessThanOrEqual(5);
                    expect(Number.isInteger(result)).toBe(true);
                }
            });

            test('should handle single value range', () => {
                const result = RandomUtils.randomInt(5, 5);
                expect(result).toBe(5);
            });
        });

        describe('randomFloat', () => {
            test('should generate floats within range', () => {
                for (let i = 0; i < 100; i++) {
                    const result = RandomUtils.randomFloat(1.0, 5.0);
                    expect(result).toBeGreaterThanOrEqual(1.0);
                    expect(result).toBeLessThan(5.0);
                }
            });
        });

        describe('randomElement', () => {
            test('should select element from array', () => {
                const array = [1, 2, 3, 4, 5];
                for (let i = 0; i < 50; i++) {
                    const result = RandomUtils.randomElement(array);
                    expect(array).toContain(result);
                }
            });

            test('should throw for empty array', () => {
                expect(() => RandomUtils.randomElement([])).toThrow();
            });

            test('should throw for non-array', () => {
                expect(() => RandomUtils.randomElement('not array')).toThrow();
            });
        });

        describe('randomTileType', () => {
            test('should return valid tile type', () => {
                for (let i = 0; i < 50; i++) {
                    const result = RandomUtils.randomTileType();
                    expect(ALL_TILE_TYPES).toContain(result);
                }
            });
        });

        describe('randomPosition', () => {
            test('should return valid position within grid', () => {
                for (let i = 0; i < 50; i++) {
                    const result = RandomUtils.randomPosition();
                    expect(result.isValid()).toBe(true);
                }
            });
        });

        describe('shuffle', () => {
            test('should shuffle array in place', () => {
                const original = [1, 2, 3, 4, 5];
                const toShuffle = [...original];
                const result = RandomUtils.shuffle(toShuffle);
                
                expect(result).toBe(toShuffle); // Same reference
                expect(result).toHaveLength(original.length);
                expect(result.sort()).toEqual(original.sort()); // Same elements
            });
        });

        describe('generateRandomGrid', () => {
            test('should generate valid grid', () => {
                const grid = RandomUtils.generateRandomGrid();
                
                expect(grid).toHaveLength(GameConfig.GRID_HEIGHT);
                expect(grid[0]).toHaveLength(GameConfig.GRID_WIDTH);
                
                // Check all tiles are valid
                for (let row = 0; row < GameConfig.GRID_HEIGHT; row++) {
                    for (let col = 0; col < GameConfig.GRID_WIDTH; col++) {
                        expect(ALL_TILE_TYPES).toContain(grid[row][col]);
                    }
                }
            });

            test('should not create immediate matches', () => {
                const grid = RandomUtils.generateRandomGrid();
                
                // Check for horizontal matches
                for (let row = 0; row < GameConfig.GRID_HEIGHT; row++) {
                    for (let col = 0; col < GameConfig.GRID_WIDTH - 2; col++) {
                        const hasMatch = grid[row][col] === grid[row][col + 1] && 
                                        grid[row][col] === grid[row][col + 2];
                        expect(hasMatch).toBe(false);
                    }
                }
                
                // Check for vertical matches
                for (let row = 0; row < GameConfig.GRID_HEIGHT - 2; row++) {
                    for (let col = 0; col < GameConfig.GRID_WIDTH; col++) {
                        const hasMatch = grid[row][col] === grid[row + 1][col] && 
                                        grid[row][col] === grid[row + 2][col];
                        expect(hasMatch).toBe(false);
                    }
                }
            });
        });
    });

    describe('ArrayUtils', () => {
        describe('create2D', () => {
            test('should create 2D array with correct dimensions', () => {
                const array = ArrayUtils.create2D(3, 4, 'test');
                
                expect(array).toHaveLength(3);
                expect(array[0]).toHaveLength(4);
                expect(array[1][2]).toBe('test');
            });

            test('should create with null default', () => {
                const array = ArrayUtils.create2D(2, 2);
                expect(array[0][0]).toBe(null);
            });
        });

        describe('clone2D', () => {
            test('should create deep copy of 2D array', () => {
                const original = [['a', 'b'], ['c', 'd']];
                const cloned = ArrayUtils.clone2D(original);
                
                expect(cloned).toEqual(original);
                expect(cloned).not.toBe(original);
                expect(cloned[0]).not.toBe(original[0]);
                
                // Modify clone shouldn't affect original
                cloned[0][0] = 'modified';
                expect(original[0][0]).toBe('a');
            });
        });

        describe('equals2D', () => {
            test('should compare 2D arrays correctly', () => {
                const arr1 = [['a', 'b'], ['c', 'd']];
                const arr2 = [['a', 'b'], ['c', 'd']];
                const arr3 = [['a', 'b'], ['c', 'x']];
                
                expect(ArrayUtils.equals2D(arr1, arr2)).toBe(true);
                expect(ArrayUtils.equals2D(arr1, arr3)).toBe(false);
            });

            test('should handle different dimensions', () => {
                const arr1 = [['a', 'b']];
                const arr2 = [['a'], ['b']];
                
                expect(ArrayUtils.equals2D(arr1, arr2)).toBe(false);
            });
        });

        describe('removeDuplicates', () => {
            test('should remove duplicates from simple array', () => {
                const array = [1, 2, 2, 3, 1, 4];
                const result = ArrayUtils.removeDuplicates(array);
                
                expect(result).toEqual([1, 2, 3, 4]);
            });

            test('should remove duplicates using key function', () => {
                const array = [
                    { id: 1, name: 'a' },
                    { id: 2, name: 'b' },
                    { id: 1, name: 'c' }
                ];
                const result = ArrayUtils.removeDuplicates(array, item => item.id);
                
                expect(result).toHaveLength(2);
                expect(result[0].id).toBe(1);
                expect(result[1].id).toBe(2);
            });
        });

        describe('groupBy', () => {
            test('should group array elements by key', () => {
                const array = [
                    { type: 'a', value: 1 },
                    { type: 'b', value: 2 },
                    { type: 'a', value: 3 }
                ];
                const result = ArrayUtils.groupBy(array, item => item.type);
                
                expect(result.a).toHaveLength(2);
                expect(result.b).toHaveLength(1);
                expect(result.a[0].value).toBe(1);
                expect(result.a[1].value).toBe(3);
            });
        });
    });

    describe('MathUtils', () => {
        describe('clamp', () => {
            test('should clamp values within range', () => {
                expect(MathUtils.clamp(5, 0, 10)).toBe(5);
                expect(MathUtils.clamp(-5, 0, 10)).toBe(0);
                expect(MathUtils.clamp(15, 0, 10)).toBe(10);
            });
        });

        describe('lerp', () => {
            test('should interpolate between values', () => {
                expect(MathUtils.lerp(0, 10, 0.5)).toBe(5);
                expect(MathUtils.lerp(0, 10, 0)).toBe(0);
                expect(MathUtils.lerp(0, 10, 1)).toBe(10);
            });
        });

        describe('distance', () => {
            test('should calculate Euclidean distance', () => {
                expect(MathUtils.distance(0, 0, 3, 4)).toBe(5);
                expect(MathUtils.distance(0, 0, 0, 0)).toBe(0);
            });
        });

        describe('manhattanDistance', () => {
            test('should calculate Manhattan distance', () => {
                expect(MathUtils.manhattanDistance(0, 0, 3, 4)).toBe(7);
                expect(MathUtils.manhattanDistance(0, 0, 0, 0)).toBe(0);
            });
        });

        describe('roundTo', () => {
            test('should round to specified decimal places', () => {
                expect(MathUtils.roundTo(3.14159, 2)).toBe(3.14);
                expect(MathUtils.roundTo(3.14159, 0)).toBe(3);
            });
        });

        describe('isNear', () => {
            test('should check if values are within tolerance', () => {
                expect(MathUtils.isNear(1.0001, 1.0, 0.001)).toBe(true);
                expect(MathUtils.isNear(1.01, 1.0, 0.001)).toBe(false);
            });
        });
    });

    describe('TimeUtils', () => {
        describe('wait', () => {
            test('should resolve after specified time', async () => {
                const start = Date.now();
                await TimeUtils.wait(50);
                const elapsed = Date.now() - start;
                
                expect(elapsed).toBeGreaterThanOrEqual(45); // Allow some variance
            });
        });

        describe('debounce', () => {
            test('should debounce function calls', (done) => {
                let callCount = 0;
                const debouncedFn = TimeUtils.debounce(() => {
                    callCount++;
                }, 50);
                
                // Call multiple times quickly
                debouncedFn();
                debouncedFn();
                debouncedFn();
                
                // Should only be called once after delay
                setTimeout(() => {
                    expect(callCount).toBe(1);
                    done();
                }, 100);
            });
        });

        describe('throttle', () => {
            test('should throttle function calls', (done) => {
                let callCount = 0;
                const throttledFn = TimeUtils.throttle(() => {
                    callCount++;
                }, 50);
                
                // Call multiple times quickly
                throttledFn(); // Should execute immediately
                throttledFn(); // Should be throttled
                throttledFn(); // Should be throttled
                
                setTimeout(() => {
                    expect(callCount).toBe(1);
                    done();
                }, 25);
            });
        });

        describe('formatDuration', () => {
            test('should format milliseconds correctly', () => {
                expect(TimeUtils.formatDuration(500)).toBe('500ms');
                expect(TimeUtils.formatDuration(1500)).toBe('1.5s');
                expect(TimeUtils.formatDuration(65000)).toBe('1m 5s');
            });
        });
    });

    describe('StorageUtils', () => {
        beforeEach(() => {
            localStorageMock.clear();
            jest.clearAllMocks();
        });

        describe('save and load', () => {
            test('should save and load data correctly', () => {
                const data = { score: 1000, level: 5 };
                
                const saveResult = StorageUtils.save('test-key', data);
                expect(saveResult).toBe(true);
                
                const loadResult = StorageUtils.load('test-key');
                expect(loadResult).toEqual(data);
            });

            test('should return default value for missing key', () => {
                const result = StorageUtils.load('missing-key', 'default');
                expect(result).toBe('default');
            });

            test('should handle JSON parse errors gracefully', () => {
                localStorageMock.store['corrupt-key'] = 'invalid json';
                
                const result = StorageUtils.load('corrupt-key', 'default');
                expect(result).toBe('default');
            });
        });

        describe('remove', () => {
            test('should remove data correctly', () => {
                StorageUtils.save('test-key', 'test-value');
                
                const removeResult = StorageUtils.remove('test-key');
                expect(removeResult).toBe(true);
                
                const loadResult = StorageUtils.load('test-key');
                expect(loadResult).toBe(null);
            });
        });

        describe('clear', () => {
            test('should clear all data', () => {
                StorageUtils.save('key1', 'value1');
                StorageUtils.save('key2', 'value2');
                
                const clearResult = StorageUtils.clear();
                expect(clearResult).toBe(true);
                
                expect(StorageUtils.load('key1')).toBe(null);
                expect(StorageUtils.load('key2')).toBe(null);
            });
        });

        describe('isAvailable', () => {
            test('should check localStorage availability', () => {
                expect(StorageUtils.isAvailable()).toBe(true);
            });
        });
    });

    describe('DOMUtils', () => {
        beforeEach(() => {
            document.body.innerHTML = '';
        });

        describe('getElementById', () => {
            test('should get element by ID', () => {
                const div = document.createElement('div');
                div.id = 'test-element';
                document.body.appendChild(div);

                const result = DOMUtils.getElementById('test-element');
                expect(result).toBe(div);
            });

            test('should throw error for non-existent element', () => {
                expect(() => DOMUtils.getElementById('non-existent')).toThrow("Element with ID 'non-existent' not found");
            });
        });

        describe('createElement', () => {
            test('should create element with attributes', () => {
                const element = DOMUtils.createElement('div', {
                    id: 'test',
                    className: 'test-class'
                }, 'Test content');

                expect(element.tagName).toBe('DIV');
                expect(element.id).toBe('test');
                expect(element.className).toBe('test-class');
                expect(element.textContent).toBe('Test content');
            });

            test('should handle style object', () => {
                const element = DOMUtils.createElement('div', {
                    style: { color: 'red', fontSize: '16px' }
                });

                expect(element.style.color).toBe('red');
                expect(element.style.fontSize).toBe('16px');
            });

            test('should create element without attributes', () => {
                const element = DOMUtils.createElement('span');
                expect(element.tagName).toBe('SPAN');
            });
        });

        describe('getElementPosition', () => {
            test('should get element position', () => {
                const div = document.createElement('div');
                document.body.appendChild(div);

                // Mock getBoundingClientRect
                div.getBoundingClientRect = jest.fn(() => ({
                    left: 10,
                    top: 20,
                    width: 100,
                    height: 50
                }));

                const position = DOMUtils.getElementPosition(div);
                expect(position).toEqual({
                    x: 10,
                    y: 20,
                    width: 100,
                    height: 50
                });
            });
        });

        describe('isElementVisible', () => {
            test('should check if element is visible in viewport', () => {
                const div = document.createElement('div');
                document.body.appendChild(div);

                // Mock getBoundingClientRect for visible element
                div.getBoundingClientRect = jest.fn(() => ({
                    top: 10,
                    left: 10,
                    bottom: 100,
                    right: 100
                }));

                // Mock window dimensions
                Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
                Object.defineProperty(window, 'innerWidth', { value: 1200, writable: true });

                const isVisible = DOMUtils.isElementVisible(div);
                expect(isVisible).toBe(true);
            });

            test('should detect element outside viewport', () => {
                const div = document.createElement('div');
                document.body.appendChild(div);

                // Mock getBoundingClientRect for element outside viewport
                div.getBoundingClientRect = jest.fn(() => ({
                    top: -100,
                    left: -100,
                    bottom: -50,
                    right: -50
                }));

                Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
                Object.defineProperty(window, 'innerWidth', { value: 1200, writable: true });

                const isVisible = DOMUtils.isElementVisible(div);
                expect(isVisible).toBe(false);
            });
        });

        describe('addClassWithAnimation', () => {
            test('should add class and resolve after duration', async () => {
                const div = document.createElement('div');
                document.body.appendChild(div);

                const start = Date.now();
                await DOMUtils.addClassWithAnimation(div, 'test-class', 50);
                const elapsed = Date.now() - start;

                expect(div.classList.contains('test-class')).toBe(true);
                expect(elapsed).toBeGreaterThanOrEqual(45);
            });
        });

        describe('removeClassWithAnimation', () => {
            test('should remove class and resolve after duration', async () => {
                const div = document.createElement('div');
                div.classList.add('test-class');
                document.body.appendChild(div);

                const start = Date.now();
                await DOMUtils.removeClassWithAnimation(div, 'test-class', 50);
                const elapsed = Date.now() - start;

                expect(div.classList.contains('test-class')).toBe(false);
                expect(elapsed).toBeGreaterThanOrEqual(45);
            });
        });
    });

    describe('EventUtils', () => {
        describe('createEvent', () => {
            test('should create custom event with data', () => {
                const event = EventUtils.createEvent('test-event', { data: 'test' });
                expect(event.type).toBe('test-event');
                expect(event.detail).toEqual({ data: 'test' });
            });

            test('should create event with empty data by default', () => {
                const event = EventUtils.createEvent('test-event');
                expect(event.detail).toEqual({});
            });
        });

        describe('addListener', () => {
            test('should add event listener and return cleanup function', () => {
                const element = document.createElement('div');
                const handler = jest.fn();
                
                const cleanup = EventUtils.addListener(element, 'click', handler);
                
                element.click();
                expect(handler).toHaveBeenCalled();
                
                cleanup();
                handler.mockClear();
                element.click();
                expect(handler).not.toHaveBeenCalled();
            });

            test('should handle event listener options', () => {
                const element = document.createElement('div');
                const handler = jest.fn();
                
                const cleanup = EventUtils.addListener(element, 'click', handler, { once: true });
                
                element.click();
                element.click();
                
                expect(handler).toHaveBeenCalledTimes(1);
                cleanup();
            });
        });

        describe('addListeners', () => {
            test('should add multiple listeners and return cleanup function', () => {
                const element = document.createElement('div');
                const handler1 = jest.fn();
                const handler2 = jest.fn();
                
                const cleanup = EventUtils.addListeners(element, [
                    ['click', handler1],
                    ['mousedown', handler2]
                ]);
                
                element.click();
                element.dispatchEvent(new Event('mousedown'));
                
                expect(handler1).toHaveBeenCalled();
                expect(handler2).toHaveBeenCalled();
                
                cleanup();
                handler1.mockClear();
                handler2.mockClear();
                
                element.click();
                element.dispatchEvent(new Event('mousedown'));
                
                expect(handler1).not.toHaveBeenCalled();
                expect(handler2).not.toHaveBeenCalled();
            });

            test('should handle listeners with options', () => {
                const element = document.createElement('div');
                const handler = jest.fn();
                
                const cleanup = EventUtils.addListeners(element, [
                    ['click', handler, { once: true }]
                ]);
                
                element.click();
                element.click();
                
                expect(handler).toHaveBeenCalledTimes(1);
                cleanup();
            });
        });

        describe('dispatch', () => {
            test('should dispatch event on element', () => {
                const element = document.createElement('div');
                const handler = jest.fn();
                element.addEventListener('custom-event', handler);
                
                const event = new CustomEvent('custom-event', { detail: { test: 'data' } });
                EventUtils.dispatch(element, event);
                
                expect(handler).toHaveBeenCalled();
                expect(handler.mock.calls[0][0].detail).toEqual({ test: 'data' });
            });
        });
    });

    // Additional tests for missing coverage
    describe('Additional Coverage', () => {
        describe('RandomUtils edge cases', () => {
            test('should handle wouldCreateMatch edge cases', () => {
                const grid = [];
                expect(RandomUtils.wouldCreateMatch(grid, 0, 0, 'tennis-ball')).toBe(false);
                
                const smallGrid = [['tennis-ball']];
                expect(RandomUtils.wouldCreateMatch(smallGrid, 0, 0, 'tennis-ball')).toBe(false);
            });

            test('should handle measureTime with sync function', async () => {
                const syncFn = () => 'sync result';
                const { result, duration } = await TimeUtils.measureTime(syncFn);
                
                expect(result).toBe('sync result');
                expect(duration).toBeGreaterThanOrEqual(0);
            });
        });

        describe('ArrayUtils edge cases', () => {
            test('should handle flatten2D with empty arrays', () => {
                expect(ArrayUtils.flatten2D([])).toEqual([]);
                expect(ArrayUtils.flatten2D([[], []])).toEqual([]);
            });

            test('should handle findAllIndices with no matches', () => {
                const result = ArrayUtils.findAllIndices([1, 2, 3], x => x > 10);
                expect(result).toEqual([]);
            });
        });

        describe('MathUtils edge cases', () => {
            test('should handle map with zero range', () => {
                const result = MathUtils.map(5, 5, 5, 0, 10);
                expect(isNaN(result) || result === 0 || result === 10).toBe(true);
            });
        });

        describe('Position usage in RandomUtils', () => {
            test('should use Position class correctly', () => {
                const pos = RandomUtils.randomPosition();
                expect(pos).toBeInstanceOf(Position);
                expect(pos.isValid()).toBe(true);
            });
        });
    });
});