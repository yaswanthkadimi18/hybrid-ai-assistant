import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MicrophoneIcon,
    ArrowLeftIcon,
    WifiIcon,
    SignalSlashIcon,
    PowerIcon,
} from '@heroicons/react/24/outline';
import { useSendMessageMutation } from '../services/aiApi';
import { useVerifyVoiceMutation } from '../services/authApi';
import { useAppSelector, useAppDispatch } from '../store/store';
import { showToast } from '../store/slices/uiSlice';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import FrequencyWave from '../components/voice/FrequencyWave';

declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

const VoiceAssistantPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.auth.user);

    const [isAwake, setIsAwake] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [voiceConfidence, setVoiceConfidence] = useState<number | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [waveMode, setWaveMode] = useState<'idle' | 'listening' | 'speaking' | 'processing'>('idle');
    const [audioLevel, setAudioLevel] = useState(0);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationRef = useRef<number>();

    const [sendMessage] = useSendMessageMutation();
    const [verifyVoice] = useVerifyVoiceMutation();

    // Monitor online status
    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Initialize speech recognition
    useEffect(() => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            dispatch(showToast({
                type: 'error',
                message: 'Speech recognition not supported. Please use Chrome.',
            }));
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            console.log('Speech recognition started');
        };

        recognition.onresult = (event: any) => {
            const last = event.results.length - 1;
            const text = event.results[last][0].transcript.toLowerCase();

            // Check for wake word when not awake
            if (!isAwake && !isVerifying && !isRecording) {
                if (text.includes('hey anvi')) {
                    console.log('🔥 WAKE WORD DETECTED');
                    startVoiceRecording();
                }
            }
        };

        recognition.start();

        return () => {
            recognition.stop();
        };
    }, [isAwake, isVerifying, isRecording]);

    const startVoiceRecording = async () => {
        if (!user?.phone) {
            dispatch(showToast({
                type: 'error',
                message: 'User not found. Please login again.',
            }));
            return;
        }

        try {
            setWaveMode('listening');
            setIsVerifying(true);

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Set up audio analysis for wave visualization
            const audioContext = new AudioContext();
            const analyser = audioContext.createAnalyser();
            const source = audioContext.createMediaStreamSource(stream);
            source.connect(analyser);
            analyser.fftSize = 256;

            audioContextRef.current = audioContext;
            analyserRef.current = analyser;

            // Monitor audio levels
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            const updateLevel = () => {
                if (analyserRef.current && isRecording) {
                    analyserRef.current.getByteFrequencyData(dataArray);
                    const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
                    setAudioLevel(average / 255);
                    animationRef.current = requestAnimationFrame(updateLevel);
                }
            };

            // Create recorder
            const recorder = new MediaRecorder(stream);
            const chunks: BlobPart[] = [];

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunks.push(event.data);
                }
            };

            recorder.onstop = async () => {
                const audioBlob = new Blob(chunks, { type: 'audio/webm' });
                const arrayBuffer = await audioBlob.arrayBuffer();

                stream.getTracks().forEach(track => track.stop());
                audioContext.close();

                if (arrayBuffer.byteLength > 0) {
                    // Simulate voice features (in production, extract real features)
                    const voiceFeatures = {
                        mfcc: Array(13).fill(0).map(() => Math.random()),
                        pitch: Math.random() * 200 + 50,
                        energy: Math.random(),
                        timestamp: Date.now(),
                    };
                    await verifyUserVoice(voiceFeatures);
                }
            };

            recorder.start();
            mediaRecorderRef.current = recorder;
            setIsRecording(true);
            updateLevel();

            setTimeout(() => {
                if (recorder.state === 'recording') {
                    recorder.stop();
                    setIsRecording(false);
                    if (animationRef.current) {
                        cancelAnimationFrame(animationRef.current);
                    }
                }
            }, 3000);

        } catch (error) {
            console.error('Failed to start recording:', error);
            setWaveMode('idle');
            dispatch(showToast({
                type: 'error',
                message: 'Failed to access microphone.',
            }));
            setIsVerifying(false);
        }
    };

    const verifyUserVoice = async (voiceFeatures: any) => {
        if (!user?.phone) return;

        try {
            setWaveMode('processing');

            const verification = await verifyVoice({
                phone: user.phone,
                voiceFeatures,
            }).unwrap();

            if (verification.success) {
                setIsAwake(true);
                setVoiceConfidence(verification.confidence);
                setWaveMode('listening');

                const welcomeMessage = `I'm listening, ${user.name}. How can I help you?`;

                const utterance = new SpeechSynthesisUtterance(welcomeMessage);
                utterance.rate = user?.preferences?.voiceSpeed || 1;
                utterance.pitch = user?.preferences?.voicePitch || 1;
                utterance.onstart = () => setWaveMode('speaking');
                utterance.onend = () => setWaveMode('listening');
                window.speechSynthesis.speak(utterance);
            } else {
                setWaveMode('idle');
                const errorMessage = `Voice verification failed.`;
                const utterance = new SpeechSynthesisUtterance(errorMessage);
                window.speechSynthesis.speak(utterance);
            }
        } catch (error) {
            console.error('Voice verification failed:', error);
            setWaveMode('idle');
        } finally {
            setIsVerifying(false);
        }
    };

    const handleCommand = async (command: string) => {
        if (!isAwake || isProcessing) return;

        setIsProcessing(true);
        setWaveMode('processing');

        try {
            const response = await sendMessage({
                message: command,
                mode: 'voice',
            }).unwrap();

            if (response.success) {
                setWaveMode('speaking');

                const utterance = new SpeechSynthesisUtterance(response.response);
                utterance.rate = user?.preferences?.voiceSpeed || 1;
                utterance.pitch = user?.preferences?.voicePitch || 1;
                utterance.onstart = () => setWaveMode('speaking');
                utterance.onend = () => {
                    setWaveMode('listening');
                    setIsProcessing(false);
                };
                window.speechSynthesis.speak(utterance);
            }
        } catch (error) {
            console.error('Command failed:', error);
            setWaveMode('listening');
            setIsProcessing(false);
        }
    };

    const goToSleep = () => {
        setIsAwake(false);
        setVoiceConfidence(null);
        setWaveMode('idle');
        setAudioLevel(0);

        const sleepMessage = "Going to sleep. Say 'Hey ANVI' to wake me up.";
        const utterance = new SpeechSynthesisUtterance(sleepMessage);
        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="h-screen flex flex-col bg-gradient-to-br from-[#000000] via-[#0a0a0a] to-[#121212]">
            {/* Fixed Header */}
            <header className="glass-card m-4 p-4 rounded-lg border border-[#2d2d2d] flex-shrink-0">
                <div className="flex justify-between items-center">
                    <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<ArrowLeftIcon className="w-5 h-5" />}
                        onClick={() => navigate('/mode-selection')}
                    >
                        Back
                    </Button>

                    <div className="flex items-center gap-3">
                        {/* Online Status */}
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${isOnline ? 'badge-success' : 'badge-warning'
                            }`}>
                            {isOnline ? <WifiIcon className="w-4 h-4" /> : <SignalSlashIcon className="w-4 h-4" />}
                            <span className="text-sm">{isOnline ? 'Online' : 'Offline'}</span>
                        </div>

                        {/* Awake Status */}
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${isAwake ? 'badge-info' : 'badge-error'
                            }`}>
                            <div className={`w-2 h-2 rounded-full ${isAwake ? 'bg-[#6b2dff] animate-pulse' : 'bg-red-400'
                                }`} />
                            <span className="text-sm">{isAwake ? 'Awake' : 'Sleeping'}</span>
                        </div>

                        {/* Sleep Button */}
                        {isAwake && (
                            <Button
                                variant="danger"
                                size="sm"
                                leftIcon={<PowerIcon className="w-4 h-4" />}
                                onClick={goToSleep}
                            >
                                Sleep
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            {/* Scrollable Main Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="min-h-full flex flex-col items-center justify-center p-4">
                    <div className="w-full max-w-5xl">
                        {/* Frequency Wave Visualization */}
                        <FrequencyWave
                            isActive={isAwake || isVerifying || isRecording}
                            isListening={waveMode === 'listening' || isRecording}
                            isSpeaking={waveMode === 'speaking'}
                            audioLevel={audioLevel}
                            confidence={voiceConfidence}
                            mode={waveMode}
                        />

                        {/* Status Message */}
                        <div className="text-center mt-8">
                            <p className="text-gray-400">
                                {!isAwake && !isVerifying && (
                                    <span className="text-lg">
                                        Say "<span className="text-[#6b2dff] font-semibold">Hey ANVI</span>" to wake me up
                                    </span>
                                )}
                                {isVerifying && (
                                    <span className="text-[#6b2dff] animate-pulse text-lg">
                                        Verifying your voice...
                                    </span>
                                )}
                                {isAwake && !isProcessing && (
                                    <span className="text-[#6b2dff] text-lg">
                                        I'm listening to your command
                                    </span>
                                )}
                                {isProcessing && (
                                    <span className="text-[#fbbf24] text-lg">
                                        Processing...
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Offline Mode Indicator */}
            {!isOnline && (
                <div className="fixed bottom-4 left-4 right-4">
                    <Card variant="dark" className="p-3">
                        <p className="text-yellow-400 text-sm text-center">
                            ⚡ You're offline. ANVI will use offline capabilities.
                        </p>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default VoiceAssistantPage;