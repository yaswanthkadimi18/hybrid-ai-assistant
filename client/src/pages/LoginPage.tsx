import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MicrophoneIcon, KeyIcon, PhoneIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useLoginMutation, useVoiceLoginMutation } from '../services/authApi';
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

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const [login, { isLoading: passwordLoading }] = useLoginMutation();
    const [voiceLogin, { isLoading: voiceLoading }] = useVoiceLoginMutation();

    const { extractVoiceFeatures, startRecording, stopRecording } = useVoiceBiometrics();

    const startVoiceRecording = async () => {
        if (!phone) {
            dispatch(showToast({
                type: 'error',
                message: 'Please enter your phone number first',
            }));
            return;
        }

        try {
            const recorder = await startRecording();
            mediaRecorderRef.current = recorder;
            setIsRecording(true);

            dispatch(showToast({
                type: 'info',
                message: 'Recording your voice... Speak clearly',
            }));

            setTimeout(async () => {
                await stopVoiceRecording(recorder);
            }, 3000);
        } catch (error) {
            console.error('Failed to start recording:', error);
            dispatch(showToast({
                type: 'error',
                message: 'Failed to start recording',
            }));
        }
    };

    const stopVoiceRecording = async (recorder: MediaRecorder) => {
        try {
            setIsRecording(false);

            const audioBuffer = await stopRecording(recorder);

            if (audioBuffer.byteLength === 0) {
                throw new Error('No audio data recorded');
            }

            const voiceFeatures = await extractVoiceFeatures(audioBuffer);
            await handleVoiceLogin(voiceFeatures);

        } catch (error) {
            console.error('Failed to process recording:', error);
            dispatch(showToast({
                type: 'error',
                message: 'Failed to process voice recording',
            }));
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
        if (!phone) return;

        try {
            const response = await voiceLogin({
                phone,
                voiceFeatures
            }).unwrap();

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
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <Card variant="glass" className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-[#6b2dff] to-[#8b5cf6] bg-clip-text text-transparent">
                        ANVI
                    </h1>
                    <p className="text-gray-400 mt-2">Artificial Neural Voice Interface</p>
                </div>

                <div className="flex gap-4 mb-8">
                    <Button
                        variant={loginMethod === 'password' ? 'primary' : 'outline'}
                        onClick={() => setLoginMethod('password')}
                        leftIcon={<KeyIcon className="w-5 h-5" />}
                        className="flex-1"
                    >
                        Password
                    </Button>
                    <Button
                        variant={loginMethod === 'voice' ? 'primary' : 'outline'}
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
                        />

                        <div className="text-center">
                            <Button
                                onClick={startVoiceRecording}
                                variant="primary"
                                size="lg"
                                leftIcon={<MicrophoneIcon className="w-5 h-5" />}
                                disabled={voiceLoading || isRecording || !phone}
                                className="relative"
                            >
                                {isRecording ? 'Recording...' : voiceLoading ? 'Verifying...' : 'Start Voice Login'}
                            </Button>

                            {isRecording && (
                                <div className="mt-6">
                                    <VoiceVisualizer isListening={true} />
                                </div>
                            )}

                            <p className="mt-4 text-sm text-gray-400">
                                {isRecording ? 'Recording... Speak clearly' : 'Click the button and speak to login'}
                            </p>
                        </div>
                    </div>
                )}

                <div className="mt-6 text-center">
                    <Link
                        to="/register"
                        className="text-[#6b2dff] hover:text-[#8b5cf6] transition-colors text-sm"
                    >
                        New user? Register here
                    </Link>
                </div>
            </Card>
        </div>
    );
};

export default LoginPage;