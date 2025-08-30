// Tennis Match Puzzle - Audio and Feedback Integration Tests

import { GameModel } from '../../js/models/GameModel.js';
import { GameView } from '../../js/views/GameView.js';
import { GameController } from '../../js/controllers/GameController.js';

describe('Audio and Feedback Integration', () => {
    let gameModel;
    let gameView;
    let gameController;
    let mockContainer;

    beforeEach(() => {
        // Mock DOM environment
        global.document = {
            getElementById: jest.fn((id) => {
                const mockElement = {
                    textContent: '0',
                    classList: {
                        add: jest.fn(),
                        remove: jest.fn(),
                        contains: jest.fn(() => false)
                    },
                    style: {
                        setProperty: jest.fn(),
                        cssText: '',
                        animation: ''
                    },
                    appendChild: jest.fn(),
                    removeChild: jest.fn(),
                    querySelectorAll: jest.fn(() => []),
                    querySelector: jest.fn(() => null),
                    parentNode: {
                        appendChild: jest.fn(),
                        removeChild: jest.fn()
                    },
                    addEventListener: jest.fn(),
                    removeEventListener: jest.fn(),
                    dataset: {},
                    innerHTML: ''
                };
                return mockElement;
            }),
            createElement: jest.fn(() => ({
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
                classList: {
                    add: jest.fn(),
                    remove: jest.fn()
                },
                addEventListener: jest.fn(),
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
            },
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn()
        };

        global.window = {
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            AudioContext: jest.fn(() => ({
                state: 'running',
                currentTime: 0,
                destination: {},
                createBufferSource: jest.fn(() => ({
                    buffer: null,
                    playbackRate: { setValueAtTime: jest.fn() },
                    connect: jest.fn(),
                    disconnect: jest.fn(),
                    start: jest.fn(),
                    onended: null
                })),
                createGain: jest.fn(() => ({
                    gain: { setValueAtTime: jest.fn() },
                    connect: jest.fn(),
                    disconnect: jest.fn()
                })),
                createOscillator: jest.fn(() => ({
                    type: 'sine',
                    frequency: { setValueAtTime: jest.fn() },
                    connect: jest.fn(),
                    disconnect: jest.fn(),
                    start: jest.fn(),
                    stop: jest.fn()
                })),
                createBiquadFilter: jest.fn(() => ({
                    type: 'lowpass',
                    frequency: { setValueAtTime: jest.fn() },
                    connect: jest.fn(),
                    disconnect: jest.fn()
                })),
                decodeAudioData: jest.fn(() => Promise.resolve({})),
                resume: jest.fn(() => Promise.resolve()),
                close: jest.fn(() => Promise.resolve())
            })),
            innerWidth: 800,
            innerHeight: 600
        };

        global.fetch = jest.fn(() => Promise.resolve({
            arrayBuffer: () => Promise.resolve(new ArrayBuffer(8))
        }));

        global.URL = {
            createObjectURL: jest.fn(() => 'blob:mock-url'),
            revokeObjectURL: jest.fn()
        };

        global.localStorage = {
            getItem: jest.fn(),
            setItem: jest.fn(),
            removeItem: jest.fn(),
            clear: jest.fn()
        };

        global.requestAnimationFrame = jest.fn(cb => setTimeout(cb, 16));
        global.CustomEvent = jest.fn();

        // Mock container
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
                appendChild: jest.fn()
            })),
            clientWidth: 800,
            clientHeight: 600,
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn()
        };

        // Initialize game components
        gameModel = new GameModel();
        gameView = new GameView(mockContainer);
        gameController = new GameController(gameModel, gameView);
    });

    afterEach(() => {
        jest.clearAllMocks();
        if (gameView) {
            gameView.cleanup();
        }
    });

    describe('Audio System Integration', () => {
        test('should initialize audio manager in game view', () => {
            expect(gameView.getAudioManager()).toBeDefined();
            expect(gameView.getAudioManager().isEnabled).toBe(true);
        });

        test('should initialize feedback manager in game view', () => {
            expect(gameView.getFeedbackManager()).toBeDefined();
            expect(gameView.getFeedbackManager().isEnabled).toBe(true);
        });

        test('should have audio controls setup method', () => {
            expect(typeof gameView.setupAudioControls).toBe('function');
        });

        test('should have enhanced feedback methods', () => {
            expect(typeof gameView.animateSwapWithFeedback).toBe('function');
            expect(typeof gameView.showEnhancedMatchFeedback).toBe('function');
            expect(typeof gameView.showEnhancedInvalidMoveFeedback).toBe('function');
            expect(typeof gameView.renderScoreWithFeedback).toBe('function');
        });
    });

    describe('Game Flow with Audio and Feedback', () => {
        test('should play sounds during game actions', async () => {
            const audioManager = gameView.getAudioManager();
            jest.spyOn(audioManager, 'playSwapSound');
            jest.spyOn(audioManager, 'playMatchSound');

            // Mock a valid move
            jest.spyOn(gameModel, 'isValidMove').mockReturnValue(true);
            jest.spyOn(gameView, 'animateSwap').mockResolvedValue();

            // Simulate tile swap
            await gameView.animateSwapWithFeedback({ row: 0, col: 0 }, { row: 0, col: 1 });

            expect(audioManager.playSwapSound).toHaveBeenCalled();
        });

        test('should create visual effects during matches', () => {
            const feedbackManager = gameView.getFeedbackManager();
            jest.spyOn(feedbackManager, 'createSparkleEffect');
            jest.spyOn(feedbackManager, 'createTennisBallParticles');

            const matchedPositions = [
                { row: 0, col: 0 },
                { row: 0, col: 1 },
                { row: 0, col: 2 }
            ];

            gameView.showEnhancedMatchFeedback(matchedPositions, 3, 1);

            expect(feedbackManager.createSparkleEffect).toHaveBeenCalled();
        });

        test('should handle invalid moves with audio and visual feedback', () => {
            const audioManager = gameView.getAudioManager();
            const feedbackManager = gameView.getFeedbackManager();
            
            jest.spyOn(audioManager, 'playInvalidSound');
            jest.spyOn(feedbackManager, 'createRippleEffect');
            jest.spyOn(feedbackManager, 'createScreenShake');

            gameView.showEnhancedInvalidMoveFeedback({ row: 0, col: 0 });

            expect(audioManager.playInvalidSound).toHaveBeenCalled();
            expect(feedbackManager.createRippleEffect).toHaveBeenCalled();
            expect(feedbackManager.createScreenShake).toHaveBeenCalled();
        });

        test('should start background music when game starts', () => {
            const audioManager = gameView.getAudioManager();
            jest.spyOn(audioManager, 'startBackgroundMusic');

            gameView.startBackgroundMusic();

            expect(audioManager.startBackgroundMusic).toHaveBeenCalled();
        });

        test('should stop background music on game over', () => {
            const audioManager = gameView.getAudioManager();
            jest.spyOn(audioManager, 'stopBackgroundMusic');
            jest.spyOn(audioManager, 'playGameOverSound');

            gameView.showGameOverWithFeedback(1000);

            expect(audioManager.playGameOverSound).toHaveBeenCalled();
            expect(audioManager.stopBackgroundMusic).toHaveBeenCalled();
        });
    });

    describe('Settings Integration', () => {
        test('should toggle audio settings', () => {
            const audioManager = gameView.getAudioManager();
            const initialState = audioManager.isEnabled;

            const result = audioManager.toggleSound();

            expect(result).toBe(!initialState);
            expect(audioManager.isEnabled).toBe(!initialState);
        });

        test('should toggle visual effects settings', () => {
            const feedbackManager = gameView.getFeedbackManager();
            const initialState = feedbackManager.isEnabled;

            const result = feedbackManager.toggleEffects();

            expect(result).toBe(!initialState);
            expect(feedbackManager.isEnabled).toBe(!initialState);
        });

        test('should save and load audio settings', () => {
            const audioManager = gameView.getAudioManager();
            
            audioManager.setVolume(0.5);
            audioManager.setMusicVolume(0.2);
            audioManager.saveSettings();

            expect(global.localStorage.setItem).toHaveBeenCalledWith(
                'tennis-puzzle-audio-settings',
                expect.stringContaining('"volume":0.5')
            );
        });
    });

    describe('Performance and Cleanup', () => {
        test('should cleanup audio resources', () => {
            const audioManager = gameView.getAudioManager();
            jest.spyOn(audioManager, 'cleanup');

            gameView.cleanup();

            expect(audioManager.cleanup).toHaveBeenCalled();
        });

        test('should cleanup feedback resources', () => {
            const feedbackManager = gameView.getFeedbackManager();
            jest.spyOn(feedbackManager, 'cleanup');

            gameView.cleanup();

            expect(feedbackManager.cleanup).toHaveBeenCalled();
        });

        test('should handle disabled audio gracefully', () => {
            const audioManager = gameView.getAudioManager();
            audioManager.isEnabled = false;

            // Should not throw errors when audio is disabled
            expect(() => {
                audioManager.playSwapSound();
                audioManager.playMatchSound(3, 1);
                audioManager.playInvalidSound();
            }).not.toThrow();
        });

        test('should handle disabled visual effects gracefully', () => {
            const feedbackManager = gameView.getFeedbackManager();
            feedbackManager.isEnabled = false;

            // Should not throw errors when effects are disabled
            expect(() => {
                feedbackManager.createSparkleEffect(mockContainer);
                feedbackManager.createRippleEffect(mockContainer);
                feedbackManager.createScreenShake(1, 300);
            }).not.toThrow();
        });
    });
});