// Tennis Match Puzzle - Browser Compatibility Tests

import { GameModel } from '../../js/models/GameModel.js';
import { GameView } from '../../js/views/GameView.js';
import { GameController } from '../../js/controllers/GameController.js';
import { setupTestDOM, cleanupTestDOM } from '../setup.js';

describe('Browser Compatibility Tests', () => {
    let container;

    beforeEach(() => {
        setupTestDOM();
        container = document.getElementById('game-container');
    });

    afterEach(() => {
        cleanupTestDOM();
    });

    describe('ES6+ Features Compatibility', () => {
        test('should support ES6 classes', () => {
            expect(() => {
                const model = new GameModel();
                expect(model).toBeInstanceOf(GameModel);
            }).not.toThrow();
        });

        test('should support arrow functions', () => {
            const arrowFunction = () => 'test';
            expect(arrowFunction()).toBe('test');
        });

        test('should support const and let declarations', () => {
            const constValue = 'constant';
            let letValue = 'variable';
            
            expect(constValue).toBe('constant');
            expect(letValue).toBe('variable');
            
            letValue = 'changed';
            expect(letValue).toBe('changed');
        });

        test('should support template literals', () => {
            const name = 'Tennis';
            const message = `Welcome to ${name} Match Puzzle`;
            expect(message).toBe('Welcome to Tennis Match Puzzle');
        });

        test('should support destructuring assignment', () => {
            const position = { row: 1, col: 2 };
            const { row, col } = position;
            
            expect(row).toBe(1);
            expect(col).toBe(2);
        });

        test('should support spread operator', () => {
            const array1 = [1, 2, 3];
            const array2 = [...array1, 4, 5];
            
            expect(array2).toEqual([1, 2, 3, 4, 5]);
        });

        test('should support default parameters', () => {
            function testFunction(param = 'default') {
                return param;
            }
            
            expect(testFunction()).toBe('default');
            expect(testFunction('custom')).toBe('custom');
        });

        test('should support Map and Set', () => {
            const map = new Map();
            map.set('key', 'value');
            expect(map.get('key')).toBe('value');
            
            const set = new Set([1, 2, 3]);
            expect(set.has(2)).toBe(true);
            expect(set.size).toBe(3);
        });

        test('should support Promises', async () => {
            const promise = new Promise(resolve => {
                setTimeout(() => resolve('resolved'), 10);
            });
            
            const result = await promise;
            expect(result).toBe('resolved');
        });
    });

    describe('DOM API Compatibility', () => {
        test('should support querySelector and querySelectorAll', () => {
            container.innerHTML = '<div class="test">Test</div>';
            
            const element = container.querySelector('.test');
            expect(element).toBeTruthy();
            expect(element.textContent).toBe('Test');
            
            const elements = container.querySelectorAll('.test');
            expect(elements.length).toBe(1);
        });

        test('should support classList API', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            div.classList.add('test-class');
            expect(div.classList.contains('test-class')).toBe(true);
            
            div.classList.remove('test-class');
            expect(div.classList.contains('test-class')).toBe(false);
            
            div.classList.toggle('toggle-class');
            expect(div.classList.contains('toggle-class')).toBe(true);
        });

        test('should support addEventListener and removeEventListener', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            let callCount = 0;
            const handler = () => callCount++;
            
            div.addEventListener('click', handler);
            div.click();
            expect(callCount).toBe(1);
            
            div.removeEventListener('click', handler);
            div.click();
            expect(callCount).toBe(1); // Should not increment
        });

        test('should support custom events', () => {
            let eventData = null;
            
            container.addEventListener('custom-event', (event) => {
                eventData = event.detail;
            });
            
            const customEvent = new CustomEvent('custom-event', {
                detail: { message: 'test' }
            });
            
            container.dispatchEvent(customEvent);
            expect(eventData).toEqual({ message: 'test' });
        });

        test('should support dataset API', () => {
            const div = document.createElement('div');
            div.dataset.testValue = 'test';
            
            expect(div.dataset.testValue).toBe('test');
            expect(div.getAttribute('data-test-value')).toBe('test');
        });
    });

    describe('CSS3 Features Compatibility', () => {
        test('should support CSS transforms', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            div.style.transform = 'translateX(100px)';
            expect(div.style.transform).toBe('translateX(100px)');
        });

        test('should support CSS transitions', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            div.style.transition = 'all 0.3s ease';
            expect(div.style.transition).toBe('all 0.3s ease');
        });

        test('should support CSS animations', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            div.style.animation = 'fadeIn 1s ease-in-out';
            expect(div.style.animation).toContain('fadeIn');
        });

        test('should support flexbox', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            div.style.display = 'flex';
            div.style.justifyContent = 'center';
            div.style.alignItems = 'center';
            
            expect(div.style.display).toBe('flex');
            expect(div.style.justifyContent).toBe('center');
            expect(div.style.alignItems).toBe('center');
        });

        test('should support CSS Grid', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            div.style.display = 'grid';
            div.style.gridTemplateColumns = 'repeat(3, 1fr)';
            
            expect(div.style.display).toBe('grid');
            expect(div.style.gridTemplateColumns).toBe('repeat(3, 1fr)');
        });
    });

    describe('Performance API Compatibility', () => {
        test('should support performance.now()', () => {
            expect(typeof performance.now).toBe('function');
            
            const time1 = performance.now();
            const time2 = performance.now();
            
            expect(time2).toBeGreaterThanOrEqual(time1);
        });

        test('should support requestAnimationFrame', () => {
            expect(typeof requestAnimationFrame).toBe('function');
            
            return new Promise(resolve => {
                requestAnimationFrame(() => {
                    resolve();
                });
            });
        });

        test('should handle performance.memory gracefully', () => {
            // performance.memory is not available in all browsers
            if (performance.memory) {
                expect(typeof performance.memory.usedJSHeapSize).toBe('number');
                expect(typeof performance.memory.totalJSHeapSize).toBe('number');
                expect(typeof performance.memory.jsHeapSizeLimit).toBe('number');
            } else {
                // Should handle absence gracefully
                expect(performance.memory).toBeUndefined();
            }
        });
    });

    describe('Touch Events Compatibility', () => {
        test('should support touch events if available', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            let touchStartCalled = false;
            let touchEndCalled = false;
            
            div.addEventListener('touchstart', () => {
                touchStartCalled = true;
            });
            
            div.addEventListener('touchend', () => {
                touchEndCalled = true;
            });
            
            // Simulate touch events if supported
            if ('ontouchstart' in window) {
                const touchStart = new TouchEvent('touchstart', {
                    touches: [{ clientX: 100, clientY: 100 }]
                });
                const touchEnd = new TouchEvent('touchend', {
                    touches: []
                });
                
                div.dispatchEvent(touchStart);
                div.dispatchEvent(touchEnd);
                
                expect(touchStartCalled).toBe(true);
                expect(touchEndCalled).toBe(true);
            } else {
                // Touch events not supported, should handle gracefully
                expect('ontouchstart' in window).toBe(false);
            }
        });

        test('should handle pointer events if available', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            if ('onpointerdown' in window) {
                let pointerDownCalled = false;
                
                div.addEventListener('pointerdown', () => {
                    pointerDownCalled = true;
                });
                
                const pointerEvent = new PointerEvent('pointerdown', {
                    pointerId: 1,
                    clientX: 100,
                    clientY: 100
                });
                
                div.dispatchEvent(pointerEvent);
                expect(pointerDownCalled).toBe(true);
            }
        });
    });

    describe('Local Storage Compatibility', () => {
        test('should support localStorage if available', () => {
            if (typeof Storage !== 'undefined') {
                localStorage.setItem('test-key', 'test-value');
                expect(localStorage.getItem('test-key')).toBe('test-value');
                localStorage.removeItem('test-key');
                expect(localStorage.getItem('test-key')).toBeNull();
            } else {
                // Should handle absence gracefully
                expect(typeof Storage).toBe('undefined');
            }
        });

        test('should handle localStorage quota exceeded', () => {
            if (typeof Storage !== 'undefined') {
                try {
                    // Try to fill localStorage
                    const largeString = 'x'.repeat(1024 * 1024); // 1MB string
                    for (let i = 0; i < 10; i++) {
                        localStorage.setItem(`large-item-${i}`, largeString);
                    }
                } catch (error) {
                    // Should handle quota exceeded gracefully
                    expect(error.name).toBe('QuotaExceededError');
                }
                
                // Clean up
                for (let i = 0; i < 10; i++) {
                    localStorage.removeItem(`large-item-${i}`);
                }
            }
        });
    });

    describe('Web Audio API Compatibility', () => {
        test('should handle AudioContext if available', () => {
            if (typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined') {
                const AudioContextClass = AudioContext || webkitAudioContext;
                
                expect(() => {
                    const audioContext = new AudioContextClass();
                    expect(audioContext).toBeTruthy();
                    
                    // Clean up
                    if (audioContext.close) {
                        audioContext.close();
                    }
                }).not.toThrow();
            } else {
                // Web Audio API not supported
                expect(typeof AudioContext).toBe('undefined');
                expect(typeof webkitAudioContext).toBe('undefined');
            }
        });

        test('should handle audio element fallback', () => {
            const audio = document.createElement('audio');
            expect(audio).toBeInstanceOf(HTMLAudioElement);
            
            // Test basic audio properties
            expect(typeof audio.play).toBe('function');
            expect(typeof audio.pause).toBe('function');
            expect(typeof audio.volume).toBe('number');
        });
    });

    describe('Game Component Compatibility', () => {
        test('should initialize GameModel in all supported browsers', () => {
            expect(() => {
                const model = new GameModel();
                expect(model.grid).toHaveLength(8);
                expect(model.grid[0]).toHaveLength(8);
                expect(model.score).toBe(0);
            }).not.toThrow();
        });

        test('should initialize GameView in all supported browsers', () => {
            expect(() => {
                const view = new GameView(container);
                expect(view.container).toBe(container);
            }).not.toThrow();
        });

        test('should initialize GameController in all supported browsers', () => {
            expect(() => {
                const model = new GameModel();
                const view = new GameView(container);
                const controller = new GameController(model, view);
                expect(controller.model).toBe(model);
                expect(controller.view).toBe(view);
            }).not.toThrow();
        });

        test('should handle game operations in all supported browsers', () => {
            const model = new GameModel();
            const view = new GameView(container);
            const controller = new GameController(model, view);
            
            expect(() => {
                controller.startGame();
                view.renderGrid(model.grid);
                controller.handleTileClick({ row: 0, col: 0 });
            }).not.toThrow();
        });
    });

    describe('Feature Detection and Graceful Degradation', () => {
        test('should detect and handle missing features gracefully', () => {
            // Test feature detection patterns used in the game
            const features = {
                localStorage: typeof Storage !== 'undefined',
                audioContext: typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined',
                touchEvents: 'ontouchstart' in window,
                performanceMemory: !!(performance && performance.memory),
                requestAnimationFrame: typeof requestAnimationFrame === 'function',
                customElements: typeof customElements !== 'undefined'
            };
            
            // All features should be detected without errors
            Object.entries(features).forEach(([feature, supported]) => {
                console.log(`${feature}: ${supported ? 'supported' : 'not supported'}`);
                expect(typeof supported).toBe('boolean');
            });
        });

        test('should provide fallbacks for unsupported features', () => {
            // Test that the game can handle missing features
            const originalRAF = window.requestAnimationFrame;
            const originalLocalStorage = window.localStorage;
            
            try {
                // Temporarily remove features
                delete window.requestAnimationFrame;
                delete window.localStorage;
                
                // Game should still initialize
                expect(() => {
                    const model = new GameModel();
                    const view = new GameView(container);
                    const controller = new GameController(model, view);
                    
                    // Basic operations should work
                    controller.startGame();
                    view.renderGrid(model.grid);
                }).not.toThrow();
                
            } finally {
                // Restore features
                if (originalRAF) {
                    window.requestAnimationFrame = originalRAF;
                }
                if (originalLocalStorage) {
                    window.localStorage = originalLocalStorage;
                }
            }
        });
    });

    describe('Cross-Browser Event Handling', () => {
        test('should handle events consistently across browsers', () => {
            const div = document.createElement('div');
            container.appendChild(div);
            
            let eventCount = 0;
            const handler = (event) => {
                eventCount++;
                expect(event.target).toBe(div);
                expect(typeof event.preventDefault).toBe('function');
                expect(typeof event.stopPropagation).toBe('function');
            };
            
            div.addEventListener('click', handler);
            
            // Test different event creation methods
            const clickEvent1 = new MouseEvent('click', { bubbles: true });
            const clickEvent2 = document.createEvent('MouseEvents');
            clickEvent2.initMouseEvent('click', true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
            
            div.dispatchEvent(clickEvent1);
            div.dispatchEvent(clickEvent2);
            
            expect(eventCount).toBe(2);
        });
    });
});