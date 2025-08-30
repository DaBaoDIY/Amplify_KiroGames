// Tennis Match Puzzle - Feedback Manager Tests

import { FeedbackManager } from '../../js/utils/FeedbackManager.js';

describe('FeedbackManager', () => {
    let feedbackManager;
    let mockContainer;
    let mockElement;

    beforeEach(() => {
        // Mock DOM elements
        mockElement = {
            getBoundingClientRect: jest.fn(() => ({
                left: 100,
                top: 100,
                width: 50,
                height: 50
            })),
            querySelector: jest.fn(),
            appendChild: jest.fn(),
            removeChild: jest.fn(),
            parentNode: null
        };

        mockContainer = {
            getBoundingClientRect: jest.fn(() => ({
                left: 0,
                top: 0,
                width: 800,
                height: 600
            })),
            appendChild: jest.fn(),
            removeChild: jest.fn(),
            querySelector: jest.fn(() => ({
                style: {
                    animation: '',
                    setProperty: jest.fn()
                }
            }))
        };

        // Mock document methods
        global.document = {
            createElement: jest.fn((tag) => ({
                className: '',
                innerHTML: '',
                style: {
                    cssText: '',
                    animation: '',
                    setProperty: jest.fn()
                },
                appendChild: jest.fn(),
                removeChild: jest.fn(),
                parentNode: null,
                getBoundingClientRect: jest.fn(() => ({
                    left: 100,
                    top: 100,
                    width: 50,
                    height: 50
                }))
            })),
            querySelector: jest.fn(() => null),
            head: {
                appendChild: jest.fn()
            }
        };

        // Mock requestAnimationFrame
        global.requestAnimationFrame = jest.fn(cb => setTimeout(cb, 16));

        // Mock localStorage
        global.localStorage = {
            getItem: jest.fn(),
            setItem: jest.fn(),
            removeItem: jest.fn(),
            clear: jest.fn()
        };

        feedbackManager = new FeedbackManager(mockContainer);
    });

    afterEach(() => {
        jest.clearAllMocks();
        if (feedbackManager) {
            feedbackManager.cleanup();
        }
    });

    describe('Initialization', () => {
        test('should create FeedbackManager instance', () => {
            expect(feedbackManager).toBeDefined();
            expect(feedbackManager.container).toBe(mockContainer);
            expect(feedbackManager.isEnabled).toBe(true);
            expect(feedbackManager.activeEffects).toBeDefined();
        });

        test('should initialize particle container', () => {
            expect(document.createElement).toHaveBeenCalledWith('div');
            expect(mockContainer.appendChild).toHaveBeenCalled();
        });
    });

    describe('Tennis Ball Particles', () => {
        test('should create tennis ball particles', () => {
            feedbackManager.createTennisBallParticles(200, 200, 4);
            
            expect(document.createElement).toHaveBeenCalledTimes(5); // 1 container + 4 particles
        });

        test('should not create particles when disabled', () => {
            feedbackManager.isEnabled = false;
            feedbackManager.createTennisBallParticles(200, 200, 4);
            
            // Only the initial container creation should have happened
            expect(document.createElement).toHaveBeenCalledTimes(1);
        });

        test('should use default particle count', () => {
            feedbackManager.createTennisBallParticles(200, 200);
            
            expect(document.createElement).toHaveBeenCalledTimes(9); // 1 container + 8 particles (default)
        });
    });

    describe('Sparkle Effects', () => {
        test('should create sparkle effect for element', () => {
            feedbackManager.createSparkleEffect(mockElement, 2);
            
            expect(document.createElement).toHaveBeenCalled();
            expect(mockElement.getBoundingClientRect).toHaveBeenCalled();
        });

        test('should not create sparkle effect when disabled', () => {
            feedbackManager.isEnabled = false;
            feedbackManager.createSparkleEffect(mockElement);
            
            // Only the initial container creation should have happened
            expect(document.createElement).toHaveBeenCalledTimes(1);
        });

        test('should not create sparkle effect for null element', () => {
            feedbackManager.createSparkleEffect(null);
            
            // Only the initial container creation should have happened
            expect(document.createElement).toHaveBeenCalledTimes(1);
        });

        test('should adjust sparkle count based on intensity', () => {
            const intensity = 3;
            feedbackManager.createSparkleEffect(mockElement, intensity);
            
            // Should create more elements for higher intensity
            expect(document.createElement).toHaveBeenCalled();
        });
    });

    describe('Combo Burst Effects', () => {
        test('should create combo burst for high combo count', () => {
            feedbackManager.createComboBurst(mockElement, 3);
            
            expect(document.createElement).toHaveBeenCalled();
            expect(mockElement.getBoundingClientRect).toHaveBeenCalled();
        });

        test('should not create combo burst for low combo count', () => {
            feedbackManager.createComboBurst(mockElement, 1);
            
            // Only the initial container creation should have happened
            expect(document.createElement).toHaveBeenCalledTimes(1);
        });

        test('should create trophy particles for very high combos', () => {
            jest.spyOn(feedbackManager, 'createTrophyParticles');
            
            feedbackManager.createComboBurst(mockElement, 5);
            
            expect(feedbackManager.createTrophyParticles).toHaveBeenCalled();
        });

        test('should not create combo burst when disabled', () => {
            feedbackManager.isEnabled = false;
            feedbackManager.createComboBurst(mockElement, 3);
            
            // Only the initial container creation should have happened
            expect(document.createElement).toHaveBeenCalledTimes(1);
        });
    });

    describe('Trophy Particles', () => {
        test('should create trophy particles', () => {
            feedbackManager.createTrophyParticles(200, 200, 3);
            
            expect(document.createElement).toHaveBeenCalled();
        });

        test('should use default particle count', () => {
            feedbackManager.createTrophyParticles(200, 200);
            
            expect(document.createElement).toHaveBeenCalled();
        });
    });

    describe('Screen Shake Effect', () => {
        test('should create screen shake effect', () => {
            feedbackManager.createScreenShake(2, 500);
            
            expect(mockContainer.querySelector).toHaveBeenCalledWith('.game-grid');
        });

        test('should not create screen shake when disabled', () => {
            feedbackManager.isEnabled = false;
            feedbackManager.createScreenShake(2, 500);
            
            expect(mockContainer.querySelector).not.toHaveBeenCalled();
        });

        test('should use default parameters', () => {
            feedbackManager.createScreenShake();
            
            expect(mockContainer.querySelector).toHaveBeenCalledWith('.game-grid');
        });

        test('should limit shake intensity', () => {
            feedbackManager.createScreenShake(10, 500); // Very high intensity
            
            expect(mockContainer.querySelector).toHaveBeenCalledWith('.game-grid');
        });
    });

    describe('Ripple Effect', () => {
        test('should create ripple effect', () => {
            feedbackManager.createRippleEffect(mockElement, '#FF0000');
            
            expect(document.createElement).toHaveBeenCalled();
            expect(mockElement.getBoundingClientRect).toHaveBeenCalled();
        });

        test('should use default color', () => {
            feedbackManager.createRippleEffect(mockElement);
            
            expect(document.createElement).toHaveBeenCalled();
        });

        test('should not create ripple for null element', () => {
            feedbackManager.createRippleEffect(null);
            
            // Only the initial container creation should have happened
            expect(document.createElement).toHaveBeenCalledTimes(1);
        });
    });

    describe('Floating Score Text', () => {
        test('should create floating score text', () => {
            feedbackManager.createFloatingScore(mockElement, 100, '#00FF00');
            
            expect(document.createElement).toHaveBeenCalled();
            expect(mockElement.getBoundingClientRect).toHaveBeenCalled();
        });

        test('should use default color', () => {
            feedbackManager.createFloatingScore(mockElement, 100);
            
            expect(document.createElement).toHaveBeenCalled();
        });

        test('should not create floating score for null element', () => {
            feedbackManager.createFloatingScore(null, 100);
            
            // Only the initial container creation should have happened
            expect(document.createElement).toHaveBeenCalledTimes(1);
        });
    });

    describe('Animation Keyframes', () => {
        test('should ensure sparkle animation keyframes exist', () => {
            document.querySelector = jest.fn(() => null); // Simulate keyframes don't exist
            
            feedbackManager.ensureSparkleAnimation();
            
            expect(document.createElement).toHaveBeenCalledWith('style');
            expect(document.head.appendChild).toHaveBeenCalled();
        });

        test('should not add duplicate sparkle animation keyframes', () => {
            document.querySelector = jest.fn(() => ({})); // Simulate keyframes exist
            
            feedbackManager.ensureSparkleAnimation();
            
            expect(document.head.appendChild).not.toHaveBeenCalled();
        });

        test('should ensure combo animation keyframes exist', () => {
            document.querySelector = jest.fn(() => null);
            
            feedbackManager.ensureComboAnimations();
            
            expect(document.createElement).toHaveBeenCalledWith('style');
        });

        test('should ensure trophy animation keyframes exist', () => {
            document.querySelector = jest.fn(() => null);
            
            feedbackManager.ensureTrophyAnimation();
            
            expect(document.createElement).toHaveBeenCalledWith('style');
        });

        test('should ensure shake animation keyframes exist', () => {
            document.querySelector = jest.fn(() => null);
            
            feedbackManager.ensureShakeAnimation();
            
            expect(document.createElement).toHaveBeenCalledWith('style');
        });

        test('should ensure ripple animation keyframes exist', () => {
            document.querySelector = jest.fn(() => null);
            
            feedbackManager.ensureRippleAnimation();
            
            expect(document.createElement).toHaveBeenCalledWith('style');
        });

        test('should ensure floating score animation keyframes exist', () => {
            document.querySelector = jest.fn(() => null);
            
            feedbackManager.ensureFloatingScoreAnimation();
            
            expect(document.createElement).toHaveBeenCalledWith('style');
        });
    });

    describe('Settings Management', () => {
        test('should toggle effects on/off', () => {
            const initialState = feedbackManager.isEnabled;
            const result = feedbackManager.toggleEffects();
            
            expect(feedbackManager.isEnabled).toBe(!initialState);
            expect(result).toBe(!initialState);
            expect(localStorage.setItem).toHaveBeenCalled();
        });

        test('should load settings from localStorage', () => {
            const mockSettings = { effectsEnabled: false };
            global.localStorage.getItem.mockReturnValue(JSON.stringify(mockSettings));
            
            const newFeedbackManager = new FeedbackManager(mockContainer);
            
            expect(newFeedbackManager.isEnabled).toBe(false);
        });

        test('should handle invalid localStorage data gracefully', () => {
            global.localStorage.getItem.mockReturnValue('invalid-json');
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            const newFeedbackManager = new FeedbackManager(mockContainer);
            
            expect(newFeedbackManager.isEnabled).toBe(true); // Default value
            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });

        test('should save settings to localStorage', () => {
            feedbackManager.saveSettings();
            
            expect(localStorage.setItem).toHaveBeenCalledWith(
                'tennis-puzzle-feedback-settings',
                JSON.stringify({ effectsEnabled: feedbackManager.isEnabled })
            );
        });
    });

    describe('Status and Cleanup', () => {
        test('should return current status', () => {
            const status = feedbackManager.getStatus();
            
            expect(status).toEqual({
                isEnabled: feedbackManager.isEnabled,
                activeEffectsCount: feedbackManager.activeEffects.size
            });
        });

        test('should clear all effects', () => {
            feedbackManager.particleContainer = {
                innerHTML: 'some content'
            };
            
            feedbackManager.clearEffects();
            
            expect(feedbackManager.particleContainer.innerHTML).toBe('');
            expect(feedbackManager.activeEffects.size).toBe(0);
        });

        test('should cleanup resources properly', () => {
            feedbackManager.particleContainer = {
                parentNode: {
                    removeChild: jest.fn()
                }
            };
            
            feedbackManager.cleanup();
            
            expect(feedbackManager.particleContainer.parentNode.removeChild).toHaveBeenCalled();
            expect(feedbackManager.particleContainer).toBeNull();
            expect(feedbackManager.activeEffects.size).toBe(0);
        });

        test('should handle cleanup when particle container has no parent', () => {
            feedbackManager.particleContainer = {
                parentNode: null
            };
            
            expect(() => feedbackManager.cleanup()).not.toThrow();
        });
    });
});