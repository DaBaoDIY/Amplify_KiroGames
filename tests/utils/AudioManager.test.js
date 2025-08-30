// Tennis Match Puzzle - Audio Manager Tests

import { AudioManager } from '../../js/utils/AudioManager.js';

describe('AudioManager', () => {
    let audioManager;
    let mockAudioContext;
    let mockGainNode;
    let mockBufferSource;

    beforeEach(() => {
        // Mock Web Audio API
        mockGainNode = {
            gain: {
                setValueAtTime: jest.fn()
            },
            connect: jest.fn(),
            disconnect: jest.fn()
        };

        mockBufferSource = {
            buffer: null,
            playbackRate: {
                setValueAtTime: jest.fn()
            },
            connect: jest.fn(),
            disconnect: jest.fn(),
            start: jest.fn(),
            onended: null
        };

        mockAudioContext = {
            state: 'running',
            currentTime: 0,
            destination: {},
            createBufferSource: jest.fn(() => mockBufferSource),
            createGain: jest.fn(() => mockGainNode),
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
        };

        // Mock global AudioContext
        global.AudioContext = jest.fn(() => mockAudioContext);
        global.webkitAudioContext = jest.fn(() => mockAudioContext);

        // Mock fetch for audio loading
        global.fetch = jest.fn(() => Promise.resolve({
            arrayBuffer: () => Promise.resolve(new ArrayBuffer(8))
        }));

        // Mock URL.createObjectURL
        global.URL = {
            createObjectURL: jest.fn(() => 'blob:mock-url'),
            revokeObjectURL: jest.fn()
        };

        // Mock localStorage with proper jest functions
        global.localStorage = {
            getItem: jest.fn(() => null),
            setItem: jest.fn(),
            removeItem: jest.fn(),
            clear: jest.fn()
        };

        audioManager = new AudioManager();
    });

    afterEach(() => {
        jest.clearAllMocks();
        if (audioManager) {
            audioManager.cleanup();
        }
    });

    describe('Initialization', () => {
        test('should create AudioManager instance with default settings', () => {
            expect(audioManager).toBeDefined();
            expect(audioManager.isEnabled).toBe(true);
            expect(audioManager.musicEnabled).toBe(true);
            expect(audioManager.volume).toBe(0.7);
            expect(audioManager.musicVolume).toBe(0.3);
            expect(audioManager.isInitialized).toBe(false);
        });

        test('should initialize audio context successfully', async () => {
            await audioManager.initialize();
            
            expect(global.AudioContext).toHaveBeenCalled();
            expect(audioManager.isInitialized).toBe(true);
            expect(audioManager.audioContext).toBe(mockAudioContext);
        });

        test('should handle audio context initialization failure gracefully', async () => {
            global.AudioContext = undefined;
            global.webkitAudioContext = undefined;
            
            await audioManager.initialize();
            
            expect(audioManager.isEnabled).toBe(false);
            expect(audioManager.isInitialized).toBe(false);
        });

        test('should resume suspended audio context', async () => {
            mockAudioContext.state = 'suspended';
            
            await audioManager.initialize();
            
            expect(mockAudioContext.resume).toHaveBeenCalled();
        });
    });

    describe('Sound Generation', () => {
        test('should generate tone data URL with correct parameters', () => {
            const dataUrl = audioManager.generateToneDataURL(440, 0.1, 'sine');
            
            expect(dataUrl).toMatch(/^blob:/);
            expect(global.URL.createObjectURL).toHaveBeenCalled();
        });

        test('should generate different waveforms', () => {
            const waveforms = ['sine', 'triangle', 'sawtooth', 'square'];
            
            waveforms.forEach(waveform => {
                const dataUrl = audioManager.generateToneDataURL(440, 0.1, waveform);
                expect(dataUrl).toMatch(/^blob:/);
            });
        });
    });

    describe('Sound Loading', () => {
        beforeEach(async () => {
            await audioManager.initialize();
        });

        test('should load all sound effects', async () => {
            // Reset fetch mock call count
            global.fetch.mockClear();
            mockAudioContext.decodeAudioData.mockClear();
            
            await audioManager.loadSounds();
            
            expect(global.fetch).toHaveBeenCalledTimes(8); // 8 different sounds
            expect(mockAudioContext.decodeAudioData).toHaveBeenCalledTimes(8);
        });

        test('should handle sound loading failure gracefully', async () => {
            global.fetch.mockRejectedValueOnce(new Error('Network error'));
            
            await audioManager.loadSound('test', 'invalid-url');
            
            expect(audioManager.sounds.has('test')).toBe(false);
        });
    });

    describe('Sound Playback', () => {
        beforeEach(async () => {
            await audioManager.initialize();
            audioManager.sounds.set('test', {}); // Mock audio buffer
        });

        test('should play sound with default options', () => {
            audioManager.playSound('test');
            
            expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
            expect(mockAudioContext.createGain).toHaveBeenCalled();
            expect(mockBufferSource.connect).toHaveBeenCalledWith(mockGainNode);
            expect(mockGainNode.connect).toHaveBeenCalledWith(mockAudioContext.destination);
            expect(mockBufferSource.start).toHaveBeenCalledWith(0);
        });

        test('should play sound with custom volume', () => {
            audioManager.playSound('test', { volume: 0.5 });
            
            expect(mockGainNode.gain.setValueAtTime).toHaveBeenCalledWith(
                0.5 * audioManager.volume,
                mockAudioContext.currentTime
            );
        });

        test('should play sound with custom pitch', () => {
            audioManager.playSound('test', { pitch: 1.5 });
            
            expect(mockBufferSource.playbackRate.setValueAtTime).toHaveBeenCalledWith(
                1.5,
                mockAudioContext.currentTime
            );
        });

        test('should not play sound when disabled', () => {
            audioManager.isEnabled = false;
            audioManager.playSound('test');
            
            expect(mockAudioContext.createBufferSource).not.toHaveBeenCalled();
        });

        test('should not play sound when not initialized', () => {
            audioManager.isInitialized = false;
            audioManager.playSound('test');
            
            expect(mockAudioContext.createBufferSource).not.toHaveBeenCalled();
        });

        test('should handle missing sound gracefully', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            audioManager.playSound('nonexistent');
            
            expect(consoleSpy).toHaveBeenCalledWith('Sound not found: nonexistent');
            consoleSpy.mockRestore();
        });
    });

    describe('Game Sound Effects', () => {
        beforeEach(async () => {
            await audioManager.initialize();
            // Mock all required sounds
            ['swap', 'match', 'combo', 'drop', 'invalid', 'gameOver', 'levelUp', 'select'].forEach(sound => {
                audioManager.sounds.set(sound, {});
            });
            jest.spyOn(audioManager, 'playSound');
        });

        test('should play swap sound', () => {
            audioManager.playSwapSound();
            expect(audioManager.playSound).toHaveBeenCalledWith('swap', { volume: 0.8 });
        });

        test('should play match sound with variations', () => {
            audioManager.playMatchSound(4, 2);
            expect(audioManager.playSound).toHaveBeenCalledWith('combo', {
                volume: 0.9 * 1.2, // base volume * combo boost
                pitch: 1.1 // 1 + (4-3) * 0.1
            });
        });

        test('should play simple match sound for single matches', () => {
            audioManager.playMatchSound(3, 1);
            expect(audioManager.playSound).toHaveBeenCalledWith('match', {
                volume: 0.9,
                pitch: 1.0
            });
        });

        test('should play drop sound with pitch variation', () => {
            audioManager.playDropSound(5);
            expect(audioManager.playSound).toHaveBeenCalledWith('drop', {
                volume: 0.6,
                pitch: 1.2 // 1 + (5-1) * 0.05
            });
        });

        test('should play invalid move sound', () => {
            audioManager.playInvalidSound();
            expect(audioManager.playSound).toHaveBeenCalledWith('invalid', { volume: 0.7 });
        });

        test('should play game over sound', () => {
            audioManager.playGameOverSound();
            expect(audioManager.playSound).toHaveBeenCalledWith('gameOver', { volume: 1.0 });
        });

        test('should play level up sound', () => {
            audioManager.playLevelUpSound();
            expect(audioManager.playSound).toHaveBeenCalledWith('levelUp', { volume: 1.0 });
        });

        test('should play selection sound', () => {
            audioManager.playSelectSound();
            expect(audioManager.playSound).toHaveBeenCalledWith('select', { volume: 0.5 });
        });
    });

    describe('Background Music', () => {
        beforeEach(async () => {
            await audioManager.initialize();
        });

        test('should start background music', () => {
            audioManager.startBackgroundMusic();
            
            expect(mockAudioContext.createOscillator).toHaveBeenCalled();
            expect(mockAudioContext.createGain).toHaveBeenCalled();
            expect(mockAudioContext.createBiquadFilter).toHaveBeenCalled();
        });

        test('should not start music when disabled', () => {
            audioManager.musicEnabled = false;
            audioManager.startBackgroundMusic();
            
            expect(mockAudioContext.createOscillator).not.toHaveBeenCalled();
        });

        test('should stop background music', () => {
            audioManager.startBackgroundMusic();
            const mockOscillator = mockAudioContext.createOscillator();
            audioManager.musicTrack = {
                oscillator: mockOscillator,
                gainNode: mockGainNode,
                filterNode: mockAudioContext.createBiquadFilter()
            };
            
            audioManager.stopBackgroundMusic();
            
            expect(mockOscillator.stop).toHaveBeenCalled();
        });
    });

    describe('Settings Management', () => {
        test('should toggle sound effects', () => {
            const initialState = audioManager.isEnabled;
            const result = audioManager.toggleSound();
            
            expect(audioManager.isEnabled).toBe(!initialState);
            expect(result).toBe(!initialState);
        });

        test('should toggle background music', () => {
            const initialState = audioManager.musicEnabled;
            const result = audioManager.toggleMusic();
            
            expect(audioManager.musicEnabled).toBe(!initialState);
            expect(result).toBe(!initialState);
        });

        test('should set volume within valid range', () => {
            audioManager.setVolume(0.5);
            expect(audioManager.volume).toBe(0.5);
            
            audioManager.setVolume(-0.1);
            expect(audioManager.volume).toBe(0);
            
            audioManager.setVolume(1.5);
            expect(audioManager.volume).toBe(1);
        });

        test('should set music volume within valid range', () => {
            audioManager.setMusicVolume(0.8);
            expect(audioManager.musicVolume).toBe(0.8);
            
            audioManager.setMusicVolume(-0.1);
            expect(audioManager.musicVolume).toBe(0);
            
            audioManager.setMusicVolume(1.5);
            expect(audioManager.musicVolume).toBe(1);
        });

        test('should load settings from localStorage with valid data', () => {
            // Test the loadSettings method directly
            const originalGetItem = global.localStorage.getItem;
            global.localStorage.getItem = jest.fn(() => JSON.stringify({
                soundEnabled: false,
                musicEnabled: false,
                volume: 0.5,
                musicVolume: 0.2
            }));
            
            const newAudioManager = new AudioManager();
            
            expect(newAudioManager.isEnabled).toBe(false);
            expect(newAudioManager.musicEnabled).toBe(false);
            expect(newAudioManager.volume).toBe(0.5);
            expect(newAudioManager.musicVolume).toBe(0.2);
            
            global.localStorage.getItem = originalGetItem;
        });

        test('should handle invalid localStorage data gracefully', () => {
            const originalGetItem = global.localStorage.getItem;
            global.localStorage.getItem = jest.fn(() => 'invalid-json');
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            const newAudioManager = new AudioManager();
            
            expect(newAudioManager.isEnabled).toBe(true); // Default values
            expect(consoleSpy).toHaveBeenCalled();
            
            consoleSpy.mockRestore();
            global.localStorage.getItem = originalGetItem;
        });
    });

    describe('Status and Cleanup', () => {
        test('should return current status', () => {
            const status = audioManager.getStatus();
            
            expect(status).toEqual({
                isEnabled: audioManager.isEnabled,
                musicEnabled: audioManager.musicEnabled,
                volume: audioManager.volume,
                musicVolume: audioManager.musicVolume,
                isInitialized: audioManager.isInitialized
            });
        });

        test('should cleanup resources properly', () => {
            audioManager.audioContext = mockAudioContext;
            audioManager.isInitialized = true;
            
            audioManager.cleanup();
            
            expect(mockAudioContext.close).toHaveBeenCalled();
            expect(audioManager.audioContext).toBeNull();
            expect(audioManager.isInitialized).toBe(false);
        });

        test('should revoke blob URLs on cleanup', () => {
            audioManager.cleanup();
            
            // Should revoke all blob URLs created for sounds
            expect(global.URL.revokeObjectURL).toHaveBeenCalledTimes(8);
        });

        test('should handle cleanup when no audio context exists', () => {
            audioManager.audioContext = null;
            
            expect(() => {
                audioManager.cleanup();
            }).not.toThrow();
        });

        test('should handle cleanup when music track exists', () => {
            const mockOscillator = {
                stop: jest.fn(),
                disconnect: jest.fn()
            };
            const mockGain = {
                disconnect: jest.fn()
            };
            const mockFilter = {
                disconnect: jest.fn()
            };
            
            audioManager.musicTrack = {
                oscillator: mockOscillator,
                gainNode: mockGain,
                filterNode: mockFilter
            };
            
            audioManager.cleanup();
            
            expect(mockOscillator.stop).toHaveBeenCalled();
            expect(mockOscillator.disconnect).toHaveBeenCalled();
            expect(mockGain.disconnect).toHaveBeenCalled();
            expect(mockFilter.disconnect).toHaveBeenCalled();
        });
    });

    describe('Error Handling', () => {
        beforeEach(async () => {
            await audioManager.initialize();
        });

        test('should handle playSound errors gracefully', () => {
            // Mock createBufferSource to throw error
            mockAudioContext.createBufferSource.mockImplementation(() => {
                throw new Error('Audio context error');
            });
            
            audioManager.sounds.set('test', {});
            
            expect(() => {
                audioManager.playSound('test');
            }).not.toThrow();
        });

        test('should handle startBackgroundMusic errors gracefully', () => {
            // Mock createOscillator to throw error
            mockAudioContext.createOscillator.mockImplementation(() => {
                throw new Error('Oscillator error');
            });
            
            expect(() => {
                audioManager.startBackgroundMusic();
            }).not.toThrow();
        });

        test('should handle stopBackgroundMusic errors gracefully', () => {
            const mockOscillator = {
                stop: jest.fn(() => {
                    throw new Error('Stop error');
                }),
                disconnect: jest.fn()
            };
            
            audioManager.musicTrack = {
                oscillator: mockOscillator,
                gainNode: mockGainNode,
                filterNode: mockAudioContext.createBiquadFilter()
            };
            
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            audioManager.stopBackgroundMusic();
            
            expect(consoleSpy).toHaveBeenCalledWith('Error stopping background music:', expect.any(Error));
            consoleSpy.mockRestore();
        });

        test('should handle saveSettings errors gracefully', () => {
            const originalSetItem = global.localStorage.setItem;
            global.localStorage.setItem = jest.fn(() => {
                throw new Error('Storage error');
            });
            
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            audioManager.saveSettings();
            
            expect(consoleSpy).toHaveBeenCalledWith('Could not save audio settings:', expect.any(Error));
            consoleSpy.mockRestore();
            global.localStorage.setItem = originalSetItem;
        });

        test('should handle loadSettings errors gracefully', () => {
            const originalGetItem = global.localStorage.getItem;
            global.localStorage.getItem = jest.fn(() => {
                throw new Error('Storage error');
            });
            
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            const newAudioManager = new AudioManager();
            
            expect(consoleSpy).toHaveBeenCalledWith('Could not load audio settings:', expect.any(Error));
            expect(newAudioManager.isEnabled).toBe(true); // Should use defaults
            consoleSpy.mockRestore();
            global.localStorage.getItem = originalGetItem;
        });
    });

    describe('Music Volume Control', () => {
        beforeEach(async () => {
            await audioManager.initialize();
        });

        test('should update music volume when track is playing', () => {
            // Start background music first
            audioManager.startBackgroundMusic();
            
            // Mock the music track
            const mockGainNode = {
                gain: {
                    setValueAtTime: jest.fn()
                }
            };
            audioManager.musicTrack = {
                oscillator: mockAudioContext.createOscillator(),
                gainNode: mockGainNode,
                filterNode: mockAudioContext.createBiquadFilter()
            };
            
            audioManager.setMusicVolume(0.8);
            
            expect(mockGainNode.gain.setValueAtTime).toHaveBeenCalledWith(
                0.8 * 0.1, // musicVolume * 0.1
                mockAudioContext.currentTime
            );
        });

        test('should not update music volume when no track is playing', () => {
            audioManager.musicTrack = null;
            
            expect(() => {
                audioManager.setMusicVolume(0.8);
            }).not.toThrow();
            
            expect(audioManager.musicVolume).toBe(0.8);
        });
    });

    describe('WAV Generation Edge Cases', () => {
        test('should handle different waveform types correctly', () => {
            const waveforms = ['sine', 'triangle', 'sawtooth', 'square', 'unknown'];
            
            waveforms.forEach(waveform => {
                expect(() => {
                    audioManager.generateToneDataURL(440, 0.1, waveform);
                }).not.toThrow();
            });
        });

        test('should handle extreme frequency values', () => {
            expect(() => {
                audioManager.generateToneDataURL(0, 0.1, 'sine');
            }).not.toThrow();
            
            expect(() => {
                audioManager.generateToneDataURL(20000, 0.1, 'sine');
            }).not.toThrow();
        });

        test('should handle extreme duration values', () => {
            expect(() => {
                audioManager.generateToneDataURL(440, 0, 'sine');
            }).not.toThrow();
            
            expect(() => {
                audioManager.generateToneDataURL(440, 10, 'sine');
            }).not.toThrow();
        });
    });
});