import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MicrophoneIcon, KeyIcon, PhoneIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useLoginMutation, useVoiceLoginMutation } from '../services/authApi';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';
import { useVoiceBiometrics } from '../hooks/useVoiceBiometrics';
import { useAppDispatch } from '../store/store';
import { setCredentials } from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import VoiceVisualizer from '../components/voice/VoiceVisualizer';

const loginSchema = z.object({
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [loginMethod, setLoginMethod] = useState<'password' | 'voice'>('password');
    const [phone, setPhone] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [wakeWordDetected, setWakeWordDetected] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const [login, { isLoading: passwordLoading }] = useLoginMutation();
    const [voiceLogin, { isLoading: voiceLoading }] = useVoiceLoginMutation();

    const { extractVoiceFeatures, startRecording, stopRecording } = useVoiceBiometrics();

    const {
        startListening,
        stopListening,
        isListening,
        transcript,
        error: voiceError,
        resetWakeWord
    } = useVoiceRecognition({
        continuous: false,
        wakeWord: 'hey anvi',
        onWakeWordDetected: () => {
            console.log('Wake word detected!');
            setWakeWordDetected(true);
            // Stop listening for wake word and start recording
            stopListening();
            startVoiceRecording();
        },
        onCommand: (command) => {
            console.log('Command received:', command);
            // This will be called with any speech after wake word
        },
    });

    const startVoiceRecording = async () => {
        if (!phone) {
            dispatch(showToast({
                type: 'error',
                message: 'Please enter your phone number first',
            }));
            setWakeWordDetected(false);
            return;
        }

        try {
            // Start recording actual voice
            const recorder = await startRecording();
            mediaRecorderRef.current = recorder;
            setIsRecording(true);

            dispatch(showToast({
                type: 'info',
                message: 'Recording your voice for verification... Speak clearly',
            }));

            // Record for 3 seconds
            setTimeout(async () => {
                await stopVoiceRecording();
            }, 3000);
        } catch (error) {
            console.error('Failed to start recording:', error);
            dispatch(showToast({
                type: 'error',
                message: 'Failed to start recording',
            }));
            setWakeWordDetected(false);
        }
    };

    const stopVoiceRecording = async () => {
        try {
            if (!mediaRecorderRef.current) {
                throw new Error('No recorder found');
            }

            setIsRecording(false);

            // Get the audio buffer
            const audioBuffer = await stopRecording(mediaRecorderRef.current);
            mediaRecorderRef.current = null;

            if (audioBuffer.byteLength === 0) {
                throw new Error('No audio data recorded');
            }

            // Extract voice features from the actual recording
            const voiceFeatures = await extractVoiceFeatures(audioBuffer);

            // Perform voice login
            await handleVoiceLogin(voiceFeatures);

        } catch (error) {
            console.error('Failed to process recording:', error);
            dispatch(showToast({
                type: 'error',
                message: 'Failed to process voice recording',
            }));
        } finally {
            setWakeWordDetected(false);
        }
    };

    const handlePasswordLogin = async (data: LoginFormData) => {
        try {
            const response = await login(data).unwrap();
            dispatch(setCredentials(response));
            dispatch(showToast({
                type: 'success',
                message: 'Login successful! Welcome back.',
            }));
            navigate('/mode-selection');
        } catch (error: any) {
            dispatch(showToast({
                type: 'error',
                message: error.data?.message || 'Login failed. Please try again.',
            }));
        }
    };

    const handleVoiceLogin = async (voiceFeatures: any) => {
        if (!phone) {
            dispatch(showToast({
                type: 'error',
                message: 'Phone number is required',
            }));
            return;
        }

        try {
            console.log('Sending voice login request for phone:', phone);

            const response = await voiceLogin({
                phone,
                voiceFeatures
            }).unwrap();

            console.log('Voice login response:', response);

            dispatch(setCredentials(response));
            dispatch(showToast({
                type: 'success',
                message: 'Voice login successful!',
            }));
            navigate('/mode-selection');
        } catch (error: any) {
            console.error('Voice login error:', error);

            let errorMessage = 'Voice authentication failed';
            if (error.data?.message) {
                errorMessage = error.data.message;
            } else if (error.status === 401) {
                errorMessage = 'Voice not recognized. Please try again.';
            } else if (error.status === 404) {
                errorMessage = 'User not found. Please register first.';
            }

            dispatch(showToast({
                type: 'error',
                message: errorMessage,
            }));

            // Reset states on error
            setWakeWordDetected(false);
        }
    };

    const handleStartVoiceLogin = () => {
        if (!phone) {
            dispatch(showToast({
                type: 'error',
                message: 'Please enter your phone number first',
            }));
            return;
        }

        // Reset states
        setWakeWordDetected(false);

        // Start listening for wake word
        startListening();
        dispatch(showToast({
            type: 'info',
            message: 'Say "Hey ANVI" to begin voice login',
        }));
    };

    const handleStopVoiceLogin = () => {
        stopListening();
        if (mediaRecorderRef.current && isRecording) {
            // Stop recording if in progress
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current = null;
        }
        setIsRecording(false);
        setWakeWordDetected(false);
        resetWakeWord();
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <Card className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-[#00d4ff] to-blue-500 bg-clip-text text-transparent">
                        ANVI
                    </h1>
                    <p className="text-gray-400 mt-2">Your Neural Voice Interface</p>
                </div>

                {/* Login Method Toggle */}
                <div className="flex gap-4 mb-8">
                    <Button
                        variant={loginMethod === 'password' ? 'primary' : 'secondary'}
                        onClick={() => setLoginMethod('password')}
                        leftIcon={<KeyIcon className="w-5 h-5" />}
                        className="flex-1"
                    >
                        Password
                    </Button>
                    <Button
                        variant={loginMethod === 'voice' ? 'primary' : 'secondary'}
                        onClick={() => setLoginMethod('voice')}
                        leftIcon={<MicrophoneIcon className="w-5 h-5" />}
                        className="flex-1"
                    >
                        Voice
                    </Button>
                </div>

                {loginMethod === 'password' ? (
                    <form onSubmit={handleSubmit(handlePasswordLogin)} className="space-y-4">
                        <Input
                            label="Phone Number"
                            type="tel"
                            placeholder="Enter your phone number"
                            leftIcon={<PhoneIcon className="w-5 h-5" />}
                            error={errors.phone?.message}
                            {...register('phone')}
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="Enter your password"
                            leftIcon={<LockClosedIcon className="w-5 h-5" />}
                            error={errors.password?.message}
                            {...register('password')}
                        />

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            isLoading={passwordLoading}
                            className="w-full"
                        >
                            Login
                        </Button>
                    </form>
                ) : (
                    <div className="space-y-6">
                        <Input
                            label="Phone Number"
                            type="tel"
                            placeholder="Enter your phone number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            leftIcon={<PhoneIcon className="w-5 h-5" />}
                            disabled={isListening || isRecording}
                        />

                        <div className="text-center">
                            {!isListening && !isRecording && !wakeWordDetected ? (
                                <Button
                                    onClick={handleStartVoiceLogin}
                                    variant="primary"
                                    size="lg"
                                    leftIcon={<MicrophoneIcon className="w-5 h-5" />}
                                    disabled={voiceLoading || !phone}
                                    className="relative"
                                >
                                    Start Voice Login
                                </Button>
                            ) : (
                                <Button
                                    onClick={handleStopVoiceLogin}
                                    variant="danger"
                                    size="lg"
                                    leftIcon={<MicrophoneIcon className="w-5 h-5" />}
                                    className="relative"
                                    disabled={voiceLoading}
                                >
                                    {voiceLoading ? 'Verifying...' : isRecording ? 'Recording...' : 'Stop'}
                                </Button>
                            )}

                            {/* Voice Visualizer */}
                            {(isListening || isRecording) && (
                                <div className="mt-6">
                                    <VoiceVisualizer
                                        isListening={isListening || isRecording}
                                    />
                                </div>
                            )}

                            {/* Status Messages */}
                            <p className="mt-4 text-sm text-gray-400">
                                {voiceLoading && 'Verifying your voice...'}
                                {!voiceLoading && isListening && !wakeWordDetected && 'Listening for "Hey ANVI"...'}
                                {!voiceLoading && wakeWordDetected && isRecording && 'Recording your voice for verification...'}
                                {!voiceLoading && !isListening && !isRecording && !wakeWordDetected && 'Click the button and speak to login with your voice'}
                            </p>
                        </div>

                        {/* Wake Word Status */}
                        {wakeWordDetected && !isRecording && !voiceLoading && (
                            <div className="p-3 bg-green-500/10 rounded-lg">
                                <p className="text-sm text-green-400 text-center">
                                    ✓ "Hey ANVI" detected! Recording...
                                </p>
                            </div>
                        )}

                        {/* Transcript Display */}
                        {transcript && (
                            <div className="p-3 bg-white/5 rounded-lg">
                                <p className="text-sm text-gray-300">
                                    <span className="text-[#00d4ff]">Heard: </span>
                                    "{transcript}"
                                </p>
                            </div>
                        )}

                        {/* Error Display */}
                        {voiceError && (
                            <div className="p-3 bg-red-500/10 rounded-lg">
                                <p className="text-sm text-red-400">{voiceError}</p>
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-6 text-center">
                    <Link
                        to="/register"
                        className="text-[#00d4ff] hover:underline text-sm"
                    >
                        New user? Register here
                    </Link>
                </div>
            </Card>
        </div>
    );
};

export default LoginPage;